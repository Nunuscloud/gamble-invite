// 초대장 데이터(장소 후보·투표·후기·채팅·머니·베팅·뽑기) API. Vercel Function 하나로 GET/POST를 받는다.
// 저장소는 Upstash Redis REST를 fetch로 직접 부른다(의존성 없음).
import EVENT from '../event.config.js';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmds) {
  if (!cmds.length) return [];
  const r = await fetch(`${URL_}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds.map(([c, k, ...a]) => [c, EVENT.dbPrefix + k, ...a])),
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  const out = await r.json();
  const bad = out.find(x => x.error);   // pipeline은 명령마다 성공·실패가 따로 온다
  if (bad) throw new Error(`redis ${bad.error}`);
  return out.map(x => x.result);
}

const { people: PEOPLE, bets: BETS, money: MONEY, roles: ROLES } = EVENT;
const SETTLE_FROM = Date.parse(EVENT.start.slice(0, 10) + 'T00:00:00+09:00');   // 베팅 결과는 모임 당일부터 입력
const MAX_PLACES = 12;
const KEY_MAX = 40;   // 이름·선택지·후보처럼 설정 목록과 비교하는 값의 최대 길이
const LIMIT = { GET: 90, POST: 20 };   // IP당 1분 호출 수. 4초 폴링이면 탭 하나에 분당 15회

const json = (body, status = 200) => Response.json(body, { status });
// fromEntries라서 키가 __proto__여도 프로토타입이 바뀌지 않는다
const toObj = flat => Object.fromEntries(Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]));
const clean = (v, max) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').replace(/\s+/g, ' ').trim().slice(0, max);
const today = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);   // KST 날짜
const optsOf = bet => bet.opts || PEOPLE;
const voteClosed = () => EVENT.voteUntil && Date.now() > Date.parse(EVENT.voteUntil);

// 남은 사람끼리 자기 선물을 안 받게 나눌 수 있는지 (몇 명뿐이라 전수 탐색)
const feasible = (pickers, givers) => !pickers.length ||
  givers.some(g => g !== pickers[0] && feasible(pickers.slice(1), givers.filter(x => x !== g)));

async function limited(request) {
  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const key = `rl:${request.method}:${ip}:${Math.floor(Date.now() / 60000)}`;
  const [n] = await redis([['INCR', key], ['EXPIRE', key, 70]]);
  return n > LIMIT[request.method] ? json({ error: '너무 빨라요. 잠깐 쉬었다가' }, 429) : null;
}

export async function GET(request) {
  return (await limited(request)) || state();
}

async function state() {
  const [first] = await redis([['SETNX', 'seeded', 1]]);
  if (first && EVENT.seedPlaces?.length) await redis([['RPUSH', 'places', ...EVENT.seedPlaces]]);
  const [places, voters, reviews, chat, picks, money, results, ...bets] = await redis([
    ['LRANGE', 'places', 0, -1],
    ['HGETALL', 'voters'],
    ['LRANGE', 'reviews', 0, 49],
    ['LRANGE', 'chat', -100, -1],
    ['HGETALL', 'picks'],
    ['HGETALL', 'money'],
    ['HGETALL', 'results'],
    ...BETS.map(x => ['HGETALL', `bets:${x.id}`]),
  ]);
  const m = toObj(money);
  for (const k in m) m[k] = Number(m[k]);
  const res = toObj(results);
  const board = BETS.map((x, i) => {
    const b = toObj(bets[i]);
    for (const k in b) b[k] = JSON.parse(b[k]);
    return { ...x, opts: optsOf(x), bets: b, result: res[x.id] || null };
  });
  // 후보마다 0표로 키를 먼저 만들어 둔다. 없는 키를 읽으면 화면에서 Object.prototype 값이 나오기 때문
  const who = toObj(voters), votes = Object.fromEntries(places.map(p => [p, 0]));
  for (const p of Object.values(who)) if (Object.hasOwn(votes, p)) votes[p]++;
  return json({
    places, votes, voters: who, reviews: reviews.map(JSON.parse), chat: chat.map(JSON.parse),
    picks: toObj(picks), money: m, board, settleFrom: SETTLE_FROM,
  });
}

// type 별 처리. 성공하면 undefined, 실패하면 Response를 돌려준다
const ACTIONS = {
  async hello({ nick, me, earn }) {   // 인증·접속 시: 첫 지급 + 하루 1번 출석
    if (!me) return json({ error: '본인 인증 먼저' }, 400);
    const [, prev] = await redis([['HSETNX', 'money', nick, MONEY.start], ['HGETALL', 'attend']]);
    if (toObj(prev)[nick] !== today()) await redis([['HSET', 'attend', nick, today()], ...earn(MONEY.hello)]);
  },

  async place({ b, earn }) {
    if (voteClosed()) return json({ error: '투표 마감' }, 400);
    const name = clean(b.name, 20);
    if (!name) return json({ error: '장소를 입력' }, 400);
    const [places] = await redis([['LRANGE', 'places', 0, -1]]);
    if (places.includes(name)) return json({ error: '이미 있는 후보' }, 409);
    if (places.length >= MAX_PLACES) return json({ error: `후보는 ${MAX_PLACES}개까지` }, 409);
    await redis([['RPUSH', 'places', name], ...earn(MONEY.place)]);
  },

  async unplace({ b, me }) {   // 후보 빼기. 그 후보에 던진 표는 무효로 돌려 다시 투표하게 한다
    if (!EVENT.canRemovePlace) return json({ error: '후보는 뺄 수 없음' }, 400);
    if (voteClosed()) return json({ error: '투표 마감' }, 400);
    if (!me) return json({ error: '본인 인증 먼저' }, 400);
    const name = clean(b.name, KEY_MAX);
    const [n, flat] = await redis([['LREM', 'places', 0, name], ['HGETALL', 'voters']]);
    if (!n) return json({ error: '없는 후보' }, 400);
    const gone = Object.entries(toObj(flat)).filter(([, v]) => v === name).map(([k]) => k);
    if (gone.length) await redis([['HDEL', 'voters', ...gone]]);
  },

  async vote({ b, nick, me, earn }) {   // 1인 1표
    if (!me) return json({ error: '본인 인증 먼저' }, 400);
    if (voteClosed()) return json({ error: '투표 마감' }, 400);
    const name = clean(b.name, KEY_MAX);
    const [places] = await redis([['LRANGE', 'places', 0, -1]]);
    if (!places.includes(name)) return json({ error: '없는 후보' }, 400);
    const [ok] = await redis([['HSETNX', 'voters', nick, name]]);
    if (!ok) return json({ error: '이미 투표함' }, 409);
    await redis(earn(MONEY.vote));
  },

  async review({ b, nick, at, earn }) {
    const text = clean(b.text, 200);
    const stars = Math.min(5, Math.max(1, Number(b.stars) || 5));
    if (!text) return json({ error: '내용을 입력' }, 400);
    await redis([['LPUSH', 'reviews', JSON.stringify({ nick, stars, text, at })], ['LTRIM', 'reviews', 0, 99], ...earn(MONEY.review)]);
  },

  async chat({ b, nick, at, earn }) {
    const text = clean(b.text, 120);
    if (!text) return json({ error: '내용을 입력' }, 400);
    const [, n] = await redis([['RPUSH', 'chat', JSON.stringify({ nick, text, at })], ['HINCRBY', `chatearn:${today()}`, nick, 1], ['LTRIM', 'chat', -200, -1]]);
    if (n <= MONEY.chatPerDay) await redis(earn(MONEY.chat));
  },

  // 뽑기 1인 1회. gacha: 누구 선물을 가져갈지(자기 선물 제외, 끝까지 짝이 맞게) / role: 오늘의 컨셉(안 겹침)
  async pick({ nick, me, earn }) {
    if (!me) return json({ error: '본인 인증 먼저' }, 400);
    const d = toObj((await redis([['HGETALL', 'picks']]))[0]), taken = Object.values(d);
    if (d[nick]) return json({ error: '이미 뽑음' }, 409);
    let pick;
    if (EVENT.slot === 'gacha') {
      const pickers = PEOPLE.filter(x => !d[x] && x !== nick);
      pick = PEOPLE.filter(g => g !== nick && !taken.includes(g)).sort(() => Math.random() - 0.5)
        .find(g => feasible(pickers, PEOPLE.filter(x => !taken.includes(x) && x !== g)));
    } else {
      const left = ROLES.filter(x => !taken.includes(x));
      pick = left[Math.floor(Math.random() * left.length)];
    }
    if (!pick) return json({ error: '남은 게 없음' }, 409);
    await redis([['HSET', 'picks', nick, pick], ...earn(MONEY.slot)]);
  },

  async bet({ b, nick, me }) {   // 질문마다 1번, 바꿀 수 없음
    if (!me) return json({ error: '본인 인증 먼저' }, 400);
    const bet = BETS.find(x => x.id === b.q), pick = clean(b.pick, KEY_MAX), amount = Number(b.amount);
    if (!bet || !optsOf(bet).includes(pick) || !Number.isSafeInteger(amount) || amount < 100) return json({ error: '잘못된 베팅' }, 400);
    const [money, mine, done] = await redis([['HGET', 'money', nick], ['HEXISTS', `bets:${bet.id}`, nick], ['HEXISTS', 'results', bet.id]]);
    if (done) return json({ error: '이미 정산됨' }, 409);
    if (mine) return json({ error: '이미 베팅함' }, 409);
    if ((Number(money) || 0) < amount) return json({ error: '머니 부족' }, 400);
    await redis([['HINCRBY', 'money', nick, -amount], ['HSET', `bets:${bet.id}`, nick, JSON.stringify({ pick, amount })]]);
  },

  async settle({ b, me }) {   // 맞힌 사람끼리 판돈을 건 금액 비율로 나눔. 아무도 못 맞히면 환불
    if (!me) return json({ error: '본인 인증 먼저' }, 400);
    const bet = BETS.find(x => x.id === b.q), winner = clean(b.winner, KEY_MAX);
    if (!bet || !optsOf(bet).includes(winner)) return json({ error: '잘못된 결과' }, 400);
    if (Date.now() < SETTLE_FROM) return json({ error: '모임 당일부터 입력 가능' }, 400);
    const [done, flat] = await redis([['HEXISTS', 'results', bet.id], ['HGETALL', `bets:${bet.id}`]]);
    if (done) return json({ error: '이미 정산됨' }, 409);
    const all = Object.entries(toObj(flat)).map(([n, v]) => [n, JSON.parse(v)]);
    const pot = all.reduce((a, [, v]) => a + v.amount, 0);
    const wins = all.filter(([, v]) => v.pick === winner), winStake = wins.reduce((a, [, v]) => a + v.amount, 0);
    const pay = wins.length ? wins.map(([n, v]) => [n, Math.floor(pot * v.amount / winStake)]) : all.map(([n, v]) => [n, v.amount]);
    // 결과는 지급과 같은 요청 맨 끝에 적는다. 지급 전에 실패하면 결과가 안 남아서 다시 정산할 수 있다
    await redis([...pay.map(([n, amt]) => ['HINCRBY', 'money', n, amt]), ['HSET', 'results', bet.id, winner]]);
  },
};

export async function POST(request) {
  const stop = await limited(request); if (stop) return stop;
  const b = await request.json().catch(() => null);
  const action = b && typeof b === 'object' && typeof b.type === 'string' && Object.hasOwn(ACTIONS, b.type) && ACTIONS[b.type];
  if (!action) return json({ error: 'unknown type' }, 400);
  const nick = clean(b.nick, KEY_MAX) || '익명', me = PEOPLE.includes(nick);
  const earn = amt => me ? [['HINCRBY', 'money', nick, amt]] : [];
  // 쓰기는 잠금 하나로 한 번에 하나씩 처리한다. 확인하고 쓰는 사이에 다른 요청이 끼면 머니·뽑기·투표가 꼬인다
  // ponytail: 초대장 전체에 잠금 하나. 몇 명이 쓰는 앱이라 충분하고, 사람이 많아지면 키별 잠금이나 Lua로 바꾼다
  const lock = String(Math.random());
  for (let i = 0; ; i++) {
    const [got] = await redis([['SET', 'lock', lock, 'NX', 'PX', 5000]]);
    if (got) break;
    if (i >= 30) return json({ error: '사람 몰림. 잠깐 뒤에 다시' }, 503);
    await new Promise(r => setTimeout(r, 100));
  }
  try {
    return (await action({ b, nick, me, at: Date.now(), earn })) || await state();
  } finally {
    const [held] = await redis([['GET', 'lock']]);   // 5초가 지나 남의 잠금이 됐으면 지우지 않는다
    if (held === lock) await redis([['DEL', 'lock']]);
  }
}
