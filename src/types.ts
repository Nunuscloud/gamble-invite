// 초대장 설정(event.config.js)의 모양. 화면과 API가 같은 설정을 읽는다
export type BetDef = { id: string; q: string; opts?: string[]; extra?: boolean }

export type EventConfig = {
  title: string
  navLogo: string
  people: string[]
  start: string
  end: string
  timeNote?: string
  venue: string             // 비우면 룰렛 투표 1위가 장소
  address: string
  mapUrl: string            // 비우면 장소 이름으로 네이버 지도 검색
  voteUntil: string
  seedPlaces?: string[]
  canRemovePlace: boolean
  gift: string
  slot: 'role' | 'gacha'
  roles: string[]
  bets: BetDef[]
  money: { start: number; hello: number; place: number; vote: number; review: number; chat: number; chatPerDay: number; slot: number }
  dbPrefix: string
  heroAlt: string
  // 히어로 그림(900x1125 px) 위 효과: l2 = 금색 글자만 오려 낸 PNG와 그 박스, reels = 777 릴 창 가로 범위들, reelY = 세로 범위
  heroFx?: { l2?: { src: string; box: [number, number, number, number] }; reels?: [number, number][]; reelY?: [number, number] }
  og: { desc: string; url: string }
  bgm?: { id: string; title: string }
  footer: string
  t: {
    infoChip: string
    whoChip: string
    whoNote: string
    whoToast: (n: string) => string
    placePh: string
    needTwo: string
    noNickVote: string
    rankEmpty: string
    spinning: string
    spinNoNick: string
    spinVoted: string
    moneyTitle: string
    betTitle: string
    betNote: string
    betPickFirst: string
    betNoMoney: string
    betDone: string
    betEmptySelect?: (me: string) => string
    betOpt: (n: string) => string
    betResult: (r: string) => string
    betMine: (pick: string, amount: string) => string
    settleConfirm: (q: string, v: string) => string
    settleDone: string
    chatEmpty: string
    chatPh: string
    reviewsEmpty: string
    apiFail: string
  }
}
