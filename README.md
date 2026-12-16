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

배너는 전부 장식이다. 눌러도 아무 일 안 생긴다.

## 빠르게 띄워 보기

Node.js 20.19 이상(22 이상 권장)이 필요하다.

```bash
git clone https://github.com/Nunuscloud/gamble-invite.git
cd gamble-invite
npm install
npm run dev
```

http://localhost:5173 을 열면 예시 초대장이 뜬다. DB 없이 메모리에서 돌아서 서버를 끄면 데이터가 사라진다.

## 내 초대장으로 바꾸기

1. **설정**: `event.config.js` 하나만 고친다. 이름, 날짜, 장소 후보, 베팅 질문, 머니 적립 금액, 화면 문구가 다 거기 있다.
2. **그림**: 포스터와 배너에는 제목과 날짜가 박혀 있어서 새로 만들어야 한다. 프롬프트와 자르는 코드는 [`prompts/images.md`](prompts/images.md)에 있다.
3. **확인**: `npm run dev`로 폰 크기(390px)에서 끝까지 스크롤해 본다.

> [!TIP]
> Claude Code나 Codex 같은 에이전트에게 맡기려면 "AGENTS.md 보고 우리 모임 초대장으로 바꿔 줘"라고 하면 된다. 순서와 지킬 것은 [`AGENTS.md`](AGENTS.md)에 있다.

> [!IMPORTANT]
> 실제 사람 사진으로 캐릭터를 만들 거면 본인들 동의를 먼저 받는다. 사진은 `faces/`에 두면 git에 안 올라간다.

## 배포 (Vercel + Upstash, 둘 다 무료 플랜으로 충분)

1. 이 레포를 포크하고 Vercel에서 Import 한다. 프레임워크는 Vite로 잡힌다.
2. Vercel 프로젝트의 Storage(Marketplace)에서 Upstash Redis를 추가한다. `KV_REST_API_URL`, `KV_REST_API_TOKEN`이 자동으로 들어간다.
3. 다시 배포한다.

- `event.config.js`의 `og.url`을 비워 두면 카카오톡 미리보기(og) 주소로 Vercel 프로덕션 주소를 쓴다.
- Redis 하나에 초대장 여러 개를 올리려면 초대장마다 `dbPrefix`를 다르게 준다.

## 어뷰징 대비

친구끼리 쓰는 장난이라 본인 확인은 이름 고르기뿐이다. 대신 머니는 서버에서만 계산하고, 투표·뽑기·베팅은 1인 1회로 막고, IP당 호출 수도 제한한다. 동시에 눌러도 머니가 두 번 들어가거나 선물이 겹치지 않는다.

## 만든 방법

### 쓴 모델과 도구

| 용도 | 모델·도구 |
|---|---|
| 코드·문서 | [Claude Code](https://claude.com/claude-code) (Claude Opus 5.5) |
| 그림 생성 | [Codex CLI](https://github.com/openai/codex) 내장 이미지 생성 (`gpt-6.1-sol`) |
| 그림 검토 | Codex에게 체크리스트로 PASS/FAIL 판정 |
| 화면 확인 | Aside 브라우저 (폰 화면 390x844) |
| 글꼴 | [여기어때 잘난체](https://noonnu.cc/font_page/366), [Pretendard](https://github.com/orioncactus/pretendard) |

디자인 방향은 [mamehi/SSSRVVIPUltimate](https://github.com/mamehi/SSSRVVIPUltimate)의 프롬프트와 실제 토토사이트 배너 사진에서 얻었다. 그 저장소는 CC BY-NC-ND라서 원문은 옮기지 않았다.

### 어떻게 검증했나

자동 테스트는 없다. 직접 돌려 본 것만 적었다.

| 대상 | 결과 |
|---|---|
| 빌드 | `npm run build`, `npm run lint` 통과 |
| API | 1인 1표, 자기 선물 제외, 두 번 뽑기·잔액 초과 베팅·당일 전 정산 거부, 호출 제한 `429` |
| 동시 요청 | 로컬과 배포본(실제 Upstash)에서 동시 뽑기·베팅. 선물 중복·마이너스 잔액 0건 |
| 화면 | 폰 화면에서 끝까지 스크롤. 가로 넘침·콘솔 에러 없음 |
| 그림 | 생성할 때마다 체크리스트로 확인. 노출 의상이 나온 캐릭터 시트는 다시 생성 |

> [!WARNING]
> 실제 iPhone Safari와 카카오톡 인앱 브라우저에서는 확인하지 않았다. 보내기 전에 본인 폰으로 한 번 열어 보자.

## 라이선스

[MIT](LICENSE). 그림(`public/img/`)도 같이 가져다 써도 된다.
