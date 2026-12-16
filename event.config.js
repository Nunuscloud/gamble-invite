// @ts-check
// 초대장마다 다른 건 전부 이 파일에 있다. 화면(src/)과 API(api/board.js)가 같이 읽는다.

/** @type {import('./src/types.ts').EventConfig} */
export default {
  title: '우리끼리 연말 잭팟',
  navLogo: '우리끼리벳',             // 상단 네온 메뉴 로고
  people: ['올인', '따블', '잭팟', '꽁머니'],   // 이 이름 중 하나를 골라야 투표·베팅·뽑기를 할 수 있다

  start: '2026-12-31T19:00:00+09:00',
  end: '2026-12-31T22:00:00+09:00',
  timeNote: '',                     // 일시 아래 둘째 줄. 예: '시간 미정 · 19시 가정'
  venue: '',                        // 비우면 룰렛 투표 1위가 장소
  address: '',
  mapUrl: '',                       // 비우면 장소 이름으로 네이버 지도 검색
  voteUntil: '2026-12-29T23:59:00+09:00',
  seedPlaces: ['우리집', '회사 앞', '강남역'],   // 처음 열 때 룰렛에 넣어 둘 후보
  canRemovePlace: true,
  gift: '연말 선물 1개 · 2만원대 · 주인은 가챠로 결정',

  // 'gacha': 선물 상자를 까서 누구 선물을 가져갈지 뽑는다(자기 선물은 안 나옴)
  // 'role':  레버를 당겨 오늘의 컨셉을 뽑는다(안 겹침)
  slot: 'gacha',
  roles: ['오늘의 주인공', '텐션 담당', '리액션 장인', '집 가고 싶은 사람', '사진 담당', 'DJ', '갓생러', '흑화 모드'],

  // 결과는 모임 당일 0시부터 입력할 수 있다. opts가 없으면 people 중에서 고른다. extra는 베팅판 아래 '번외' 버튼으로 뺀다
  bets: [
    { id: 'late', q: '누가 제일 늦게 올까' },
    { id: 'drunk', q: '누가 제일 먼저 취할까' },
    { id: 'cake', q: '케이크 다 먹을 수 있을까?', opts: ['가능', '불가능'] },
    { id: 'gift', q: '누구 선물이 제일 웃길까', extra: true },
  ],
  money: { start: 10000, hello: 1000, place: 500, vote: 3000, review: 1000, chat: 100, chatPerDay: 30, slot: 2000 },

  dbPrefix: '',                     // Redis 하나에 초대장 여러 개를 올릴 때 키를 나눈다. 예: 'party2:'

  heroAlt: '우리끼리 연말 잭팟 12.31 목 저녁 7시',
  // 히어로 그림(900x1125 px 기준) 위 777 릴 창 위치. 그림을 바꾸면 다시 잰다. 없애려면 이 줄을 지운다
  heroFx: { reels: [[298, 388], [404, 494], [512, 605]], reelY: [582, 664] },
  og: { desc: '12.31(목) 저녁 7시 · 장소는 룰렛으로 · 4인 전원 당첨', url: '' },   // url을 비우면 Vercel 프로덕션 주소를 쓴다
  // bgm: { id: '<Suno 곡 id>', title: '카지노 EDM' },   // suno.com/embed/<id> 로 재생
  footer: '© 진짜 도박사이트 아님. 그냥 초대장임. 문구는 전부 장난임.',

  t: {
    infoChip: '4인 전원 당첨',
    whoChip: '4인 전용',
    whoNote: '내 이름을 누르면 채팅·후기·뽑기에 이 이름으로 들어감',
    whoToast: n => `${n}님 인증 완료`,
    placePh: '장소 후보 넣기',
    needTwo: '후보가 2개 이상 있어야 돌릴 수 있음',
    noNickVote: 'VIP 인증하고 돌리면 1표',
    rankEmpty: '아직 후보 없음',
    spinning: '두근두근...',
    spinNoNick: 'VIP 인증하면 1표 적립',
    spinVoted: '1표 적립 완료',
    moneyTitle: '우리끼리 머니',
    betTitle: '지각 베팅판',
    betNote: '질문마다 1번 · 걸면 못 바꿈 · 맞힌 사람끼리 판돈 나눠 먹기 · 아무도 못 맞히면 환불',
    betPickFirst: '누구한테 걸지 먼저 골라',
    betNoMoney: '머니 부족',
    betDone: '베팅 완료',
    betOpt: n => n,
    betResult: r => `결과: ${r} · 배당 지급 완료`,
    betMine: (p, a) => `내 베팅: ${p}에 ${a}`,
    settleConfirm: (q, v) => `${q} → ${v} 확정? 되돌릴 수 없음`,
    settleDone: '정산 완료',
    chatEmpty: 'VIP 채팅방 오픈 · 첫 메시지를 남겨보세요',
    chatPh: '메시지',
    reviewsEmpty: '첫 후기의 주인공이 되어보세요',
    apiFail: '실패',
  },
}
