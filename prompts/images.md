# 이미지 생성 프롬프트

이 초대장의 그림은 전부 이미지 생성 모델로 만들었다. CSS나 이모지로 도박사이트 배너를 흉내 내면 어설프게 나온다. 그림은 생성하고, 글자와 기능은 HTML로 얹는다.

그림은 Codex CLI의 내장 이미지 생성으로 만들었다(API 키 없이 Codex 로그인만 있으면 된다). 다른 모델을 써도 프롬프트는 그대로 쓸 수 있다. Codex에 시킬 때는 이렇게 감싼다.

```text
Use your built-in image generation tool to create ONE image and save it as PNG to ./img/<이름>.png. No code.
<아래 프롬프트>
Reply only with the saved path and size.
```

## 페이지에 들어가는 파일

| 파일 | 크기 | 만드는 법 |
|---|---|---|
| `public/img/hero.jpg` | 900x1125 | 아래 1번으로 생성 → 줄여서 저장 |
| `public/img/w1.jpg`~`w4.jpg` | 960x320 | 2번으로 배너 벽 2장 생성 → 각각 위아래 반씩 잘라 4장 |
| `public/img/og.jpg` | 1200x630 | hero를 가운데 두고 양옆을 흐린 hero로 채운다(카카오톡·슬랙 미리보기) |
| `public/img/panel-bg.jpg` | 640x960 | 4번으로 생성 |

자르기와 줄이기는 PIL 몇 줄이면 된다.

```python
from PIL import Image, ImageFilter, ImageEnhance
h = Image.open('hero.png').convert('RGB')
h.resize((900, 1125), Image.LANCZOS).save('public/img/hero.jpg', quality=82, optimize=True)

bg = h.resize((1200, int(1200 * h.height / h.width))).crop((0, 300, 1200, 930)).filter(ImageFilter.GaussianBlur(24))
bg = ImageEnhance.Brightness(bg).enhance(.45)
fg = h.resize((int(630 * h.width / h.height), 630), Image.LANCZOS)
bg.paste(fg, ((1200 - fg.width) // 2, 0)); bg.save('public/img/og.jpg', quality=82)

for src, names in [('wall1.png', (1, 2)), ('wall2.png', (3, 4))]:
    im = Image.open(src).convert('RGB'); w, hh = im.size
    for n, box in zip(names, [(0, 0, w, hh // 2), (0, hh // 2, w, hh)]):
        im.crop(box).resize((960, 320), Image.LANCZOS).save(f'public/img/w{n}.jpg', quality=82, optimize=True)
```

## 1. 히어로 포스터

```text
Portrait 1122x1402 poster for a private year-end party invitation, parody of an Asian
illegal casino / pachinko / gacha ad. Maximal, zero empty space.
- Huge glossy gold 3D Korean title in two lines: "<첫 줄>" / "<둘째 줄>", thick dark outline,
  red bevel, sparkles.
- Big jeweled gold crown above the title, gold angel wings on both sides, gold laurels.
- A 777 slot machine reel window under the title, red ribbon banner below it reading
  "<날짜 예: 12.31 목 저녁 7시>".
- Gold trophy, piles of gold coins, gems, fireworks, rainbow beams, purple cosmic nebula
  background with lightning.
- Starburst stickers: "역대급!!", "초특급!!", "<N>인 전원 당첨", "SSR".
- Bottom: <N> cute chibi mascots cheering with glow sticks (glossy, thick outline).
Korean text must be spelled exactly as given.
```

## 2. 배너 벽

진짜 토토사이트 배너 벽을 흉내 낸다. 칸마다 로고, 큰 기울임 % 숫자, 검은 숫자 띠, 파란 알약 버튼이 들어간다. 이 문법을 지켜야 "흉내 낸 티"가 덜 난다.

```text
Landscape 1536x1024 image: a dense wall of 8 Korean toto-site banners, 2 columns x 4 rows,
thin white gaps between banners. Each banner, left to right:
- a chibi mascot (<동물이나 캐릭터>) with casino props,
- a fat 3D logo "<가짜 사이트 이름>" with outline,
- small top line "즐거운 연말 함께하는 특별한 밤",
- huge italic yellow number "첫충 40%" or "페이백 10%" (alternate),
- black strip "3+3 10+5 20+8 30+12",
- black box "가입코드 : 1234",
- blue rounded pill "토스뱅크 가입가능".
Each banner has a different saturated background (red, gold, blue, purple, green, orange).
Logos: <이름 8개>. Korean text must be spelled exactly as given.
```

## 3. 실제 사람으로 캐릭터 만들기

마스코트 대신 모임 사람들을 넣고 싶을 때 쓴다. 사진은 레포에 올리지 말고 `faces/`(gitignore 됨)에 둔다. **본인들 동의를 먼저 받는다.**

```text
Look at the reference photos: ./faces/<a>.png (<이름 A>), ./faces/<b>.png (<이름 B>) ...
Also look at ./img/hero.png for the target ART STYLE. Using them as reference images,
create a landscape 1536x1024 character sheet: SD chibi characters (2.5-head proportion,
same rendering style as the mascots in hero.png) side by side, left to right <이름들>.
Faces must be friendly and flattering, recognizable from the photos:
- <이름 A>: <머리 길이·색·앞머리·안경·귀걸이 같은 특징>
- ...
Outfits: fully covered, modest, no cleavage, no bare midriff, no stockings or garters,
no short skirts; long sleeves and long pants or long coats. Casino VIP theme:
- <이름 A>: <딜러 / VIP 보스 / 잭팟 퀸 / 사회자 ...>, <소품>
Background: purple cosmic nebula, gold sparkles, lightning, coins. Under each character
a gold nameplate with the exact Korean name.
```

의상 줄을 빼면 모델이 노출 의상을 그리는 일이 잦다. 실제 친구 얼굴이라 이 줄은 지우지 않는다.

## 4. 패널 배경

```text
Portrait 640x960 seamless dark purple cosmic texture for UI panels: deep violet nebula,
faint gold dust and tiny stars, very low contrast so white text stays readable.
No objects, no text.
```

## 5. 이미 있는 그림에서 일부만 바꾸기

글자 몇 개나 마스코트만 바꿀 때는 새로 그리지 말고 원본을 레퍼런스로 준다. 안 그러면 구도가 통째로 바뀐다.

```text
Use ./img/<원본>.png as the reference. Keep EVERYTHING identical (composition, style,
colors, mascots, decorations, all other text) and change ONLY:
- "<바꿀 글자>" → "<새 글자>"
Korean text must be spelled exactly as given.
```

마스코트를 캐릭터 시트의 사람으로 바꿀 때도 같은 방식이다. "replace the animal mascots with the characters from ./img/chars.png, same size and position"을 넣는다.

## 생성한 뒤 확인할 것

한 번에 잘 나오는 경우는 드물다. 그림을 열어서 아래를 하나씩 본다.

- [ ] 한글이 한 글자도 틀리지 않았는가(제목, 날짜, 요일, 이름표)
- [ ] 바꾸라고 한 것 말고는 그대로인가(5번 방식일 때)
- [ ] 실제 사람 캐릭터의 의상이 노출 없이 덮여 있는가
- [ ] 캐릭터가 사진 속 사람과 닮았는가(머리 길이·앞머리·색)
- [ ] 캐릭터 그림체가 hero 마스코트와 같은가(반실사 얼굴이면 따로 논다)
- [ ] 빈 공간 없이 꽉 찼는가(이 컨셉은 비면 실패다)
- [ ] 진짜 술집·회사·사람 이름이 배너에 들어가지 않았는가(공개할 그림이면)

혼자 보면 놓친다. 다른 모델에게 "이 체크리스트로 PASS/FAIL을 매겨라"라고 시키면 잘 잡는다.

## 원래 참고한 지침

처음 디자인 방향은 [mamehi/SSSRVVIPUltimate](https://github.com/mamehi/SSSRVVIPUltimate)의 프롬프트에서 얻었다. 그 저장소는 CC BY-NC-ND라서 원문을 옮기지 않았다. 위 프롬프트는 이 프로젝트에서 직접 쓴 것이다.
