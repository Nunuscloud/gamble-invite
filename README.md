<div align="center">

# gamble-invite

**생긴 건 불법 도박사이트, 실제로는 친구 몇 명끼리 쓰는 모임 초대장**

장소는 룰렛으로 정하고, 지각할 사람에게 가짜 머니를 걸고, 선물 주인은 가챠로 뽑는다.

![License](https://img.shields.io/badge/license-MIT-ffd200?style=for-the-badge)
![React](https://img.shields.io/badge/React_19-Vite-e8102e?style=for-the-badge)
![Vercel](https://img.shields.io/badge/deploy-Vercel_+_Upstash-7a00c8?style=for-the-badge)

<img src="docs/preview-hero.jpg" width="260" alt="초대장 첫 화면: 금색 제목 포스터와 일시 카운트다운">
<img src="docs/preview-money.jpg" width="260" alt="머니 랭킹과 토토사이트풍 배너 벽">

**[데모 열어 보기](https://gamble-invite.vercel.app)** (폰으로 열면 제일 잘 보인다)

</div>

> [!NOTE]
> 진짜 도박사이트가 아니다. 돈은 오가지 않고, 머니는 가짜다.

## 들어 있는 것

| 칸 | 하는 일 |
|---|---|
| VIP 전용 정보 | 일시(카운트다운), 장소, 준비물, 지도·구글 캘린더 버튼 |
| VIP 본인인증 | 내 이름 고르기. 이걸 골라야 투표·베팅·뽑기가 된다 |
| 약속장소 룰렛 | 누구나 후보를 넣고, 처음 돌린 결과가 내 1표가 된다 |
| 머니 | 출석·투표·채팅 등으로 쌓이는 가짜 머니와 실시간 랭킹 |
| 베팅판 | "누가 제일 늦게 올까" 같은 질문에 머니를 건다. 모임 날 결과를 넣으면 배당이 나간다 |
| 선물 뽑기 / 컨셉 슬롯 | 선물 주인 가챠(자기 선물은 안 나옴) 또는 오늘의 컨셉 뽑기 |
| 채팅방, 성공후기 | 말 그대로 |

배너는 전부 장식이다. 눌러도 아무 일 안 생긴다. 화면은 4초마다 서버 데이터를 다시 불러와서, 다른 사람이 한 일이 바로 보인다.

## 빠르게 띄워 보기

Node.js 20.19 이상(22 이상 권장)이 필요하다.

```bash
git clone https://github.com/Nunuscloud/gamble-invite.git
cd gamble-invite
npm install
npm run dev
```

http://localhost:5173 을 열면 예시 초대장이 뜬다. DB 없이 메모리 Redis로 돌아서 서버를 끄면 데이터가 사라진다. 실제 Redis로 돌려 보려면 `vercel env pull .env.local`로 주소를 받아 두면 된다. 주소가 있으면 그쪽을 쓴다.

## 내 초대장으로 바꾸기

1. **설정**: `event.config.js` 하나만 고친다. 이름, 날짜, 장소 후보, 베팅 질문, 머니 적립 금액, 화면 문구가 다 거기 있다. 화면과 API가 같은 파일을 읽어서 두 군데 고칠 일이 없다.
2. **그림**: 포스터와 배너에는 제목과 날짜가 박혀 있어서 새로 만들어야 한다. 프롬프트와 자르는 코드는 [`prompts/images.md`](prompts/images.md)에 있다. 모임 사람들을 캐릭터로 넣는 프롬프트도 같이 있다.
3. **확인**: `npm run dev`로 폰 크기(390px)에서 끝까지 스크롤해 본다.

> [!TIP]
> Claude Code나 Codex 같은 에이전트에게 맡기려면 "AGENTS.md 보고 우리 모임 초대장으로 바꿔 줘"라고 하면 된다. [`AGENTS.md`](AGENTS.md)에 순서와 지킬 것(촌스러움 유지, 실제 사진 안 올리기 등)을 적어 뒀다.

> [!IMPORTANT]
> 실제 사람 사진으로 캐릭터를 만들 거면 본인들 동의를 먼저 받는다. 사진은 `faces/`에 두면 git에 안 올라간다.

## 배포 (Vercel + Upstash, 둘 다 무료 플랜으로 충분)

1. 이 레포를 포크하고 Vercel에서 Import 한다. 프레임워크는 Vite로 잡힌다.
2. Vercel 프로젝트의 Storage(Marketplace)에서 Upstash Redis를 추가한다. `KV_REST_API_URL`, `KV_REST_API_TOKEN`이 자동으로 들어간다.
3. 다시 배포한다.

- 카카오톡 미리보기(og) 주소는 `event.config.js`의 `og.url`을 비워 두면 Vercel 프로덕션 주소를 쓴다. 미리보기가 옛 그림으로 보이면 카카오 공유 디버거에서 캐시를 지운다.
- Redis 하나에 초대장 여러 개를 올리려면 초대장마다 `dbPrefix`를 다르게 준다.

## 구조

```text
event.config.js      초대장 설정 (여기만 고치면 된다)
api/board.js         Vercel Function. 투표·채팅·머니·베팅을 Upstash Redis에 저장
src/                 화면 (React + Vite + Tailwind)
scripts/fake-redis.js  npm run dev 때 쓰는 메모리 Redis
public/img/          생성한 그림 (hero, 배너, 패널 배경, og)
prompts/images.md    그림 생성 프롬프트와 확인 체크리스트
AGENTS.md            에이전트용 작업 지침과 API 계약
```

## 어뷰징 대비

몇 명끼리 쓰는 장난이라 본인 확인은 이름 고르기뿐이다. 남의 이름으로 들어갈 수는 있다. 대신 이렇게 막아 뒀다.

- 머니는 서버에서만 계산한다
- 투표·뽑기·베팅은 1인 1회
- 채팅 적립은 하루 횟수 제한
- IP당 1분 호출 수 제한(조회 90, 쓰기 20)
- 쓰기 요청은 Redis 잠금으로 한 번에 하나씩 처리한다. 동시에 눌러도 머니가 두 번 들어가거나 마이너스가 되지 않는다

## 만든 방법

### 쓴 모델과 도구

| 용도 | 모델·도구 |
|---|---|
| 코드 작성, 리팩터링, 문서 | [Claude Code](https://claude.com/claude-code) (Claude Opus 5.5) |
| 그림 생성 | [Codex CLI](https://github.com/openai/codex) 내장 이미지 생성 (Codex 모델 `gpt-6.1-sol`) |
| 그림·디자인 독립 검토 | Codex (`gpt-6.1-sol`)에게 체크리스트로 PASS/FAIL을 매기게 했다 |
| 화면 확인 | Aside 브라우저(390x844 폰 화면), gstack `/design-review`, `gstack-design-lint` |
| 한국어 문장 다듬기 | `humanize-korean` 스킬 |
| 화면 라이브러리 | React 19, Vite, Tailwind CSS 4, shadcn/ui, motion, sonner |
| 글꼴 | [여기어때 잘난체](https://noonnu.cc/font_page/366), [Pretendard](https://github.com/orioncactus/pretendard) |

디자인 방향은 [mamehi/SSSRVVIPUltimate](https://github.com/mamehi/SSSRVVIPUltimate)의 프롬프트와 실제 토토사이트 배너 사진에서 얻었다. 그 저장소는 CC BY-NC-ND라서 원문은 옮기지 않았다.

### 어떻게 검증했나

레포에 자동 테스트는 없다. 아래는 만들면서 직접 돌려 본 것이다.

| 대상 | 방법 | 결과 |
|---|---|---|
| 빌드 | `npm run build`(타입 검사 + Vite 빌드), `npm run lint` | 통과. 린트 경고 8개는 카운트다운·마감 판정의 `Date.now` 같은 의도한 동작 |
| API | `npm run dev`에 curl로 시나리오를 보냈다 | 처음 열 때 후보 채우기, 1인 1표, 적립 금액, 가챠에서 자기 선물 제외, 두 번 뽑기 거부, 선택지 밖 베팅 거부, 당일 전 결과 입력 거부, 후보 빼면 그 표 무효, 모르는 요청 타입·메서드 거부 |
| 호출 제한 | 같은 IP로 1분 안에 쓰기 21번 | 21번째에 `429` |
| 동시 요청 | 메모리 Redis에 동시 출석·가챠·베팅·후보 추가를 30번 반복 | 중복 지급, 선물 중복, 마이너스 잔액, 후보 12개 초과 모두 0건. Codex 리뷰가 찾은 경합 문제를 고친 뒤 다시 돌렸다 |
| 배포본 | Vercel에 배포해 실제 Upstash로 동시 뽑기·동시 올인 베팅을 보냈다 | 선물 중복 0건, 베팅은 1건만 받고 나머지는 "머니 부족"으로 거절 |
| 화면 | Aside 브라우저 390x844에서 칸마다 스크롤하며 캡처 | 가로 넘침 없음, 콘솔 에러 없음 |
| 그림 의도 | [`prompts/images.md`](prompts/images.md) 체크리스트로 생성할 때마다 확인하고, 다른 모델에게 따로 판정을 받았다 | 첫 캐릭터 시트는 노출 의상과 그림체 불일치로 FAIL을 받아 다시 생성했다 |
| 공개 전 검사 | 실명·회사명·옛 주소 문자열 검색, `package-lock.json` 레지스트리 주소 확인 | 실명 0건. 사내 npm 주소가 박힌 lock 파일은 공개 레지스트리로 다시 만들었다 |

> [!WARNING]
> 실제 iPhone Safari와 카카오톡 인앱 브라우저에서는 이 레포 버전으로 확인하지 않았다. 친구들에게 보내기 전에 본인 폰으로 한 번 열어 보자.

## 라이선스

[MIT](LICENSE). 그림(`public/img/`)도 같이 가져다 써도 된다.
