# 이철호 Lee, Chul Ho — 웹포트폴리오

사진가 이철호의 작품 아카이브. Adobe Portfolio(`leechulho.com`)에서 옮겨 만든 정적 사이트입니다.

- 미리보기: <https://tyanc.net/leechulho/>
- 저장소: <https://github.com/tyancco/leechulho>
- 게시 브랜치: `gh-pages` (내용은 `main`과 동일하게 유지)

## 구조

```
index.html                 커버 / 홈
about/index.html           작가 · 작가노트 · 약력(CV) · 글
works/index.html           연작 목록 (7개)
works/pul-ttang/           풀_땅 (2024–2025)
works/gyeol-bak/           결, 박 (2023)
works/nol-i-teo/           놀이_터 (2022–2023)
works/cheowon/             초원 (2020–2021)
works/ga-ga/               가家가 (2017)
works/line/                Line
works/qr/                  초원 QR — 시가 있는 작품 (2021)
contact/index.html         연락
404.html
assets/style.css · assets/main.js · assets/img/*
```

## 원칙

- **상대 경로만 씁니다.** `./`, `../`, `../../` 로 연결되어 있어 `https://tyanc.net/leechulho/`
  미리보기와 나중의 `https://leechulho.com/` 양쪽에서 그대로 동작합니다.
  (`CNAME` 파일은 커스텀 도메인 연결 전까지 두지 않습니다.)
- **작품 이미지는 자르지 않습니다.** 흰 여백과 QR 코드를 포함한 원본 비율 그대로
  게시하며, 목록용 썸네일만 축소합니다(max 820px). 전체 이미지는 max 1600px JPEG.
- 작품 캡션은 원문 표기(`The First Nature_glassland_고감사용, 80(w) x 100(h)cm,
  Print on Fine Art Paper`)를 `제목 / 80 × 100 cm · Print on Fine Art Paper` 형태로 나눠 보여 줍니다.

## 수정 방법

1. 내용은 생성 스크립트에서 고칩니다.
   - `content.json` : 작가노트·약력·연작 목록·작품 캡션 (원본 스크랩에서 생성됨)
   - `build.py` : 페이지 HTML 생성
   - `assets/style.css`, `assets/main.js` : 디자인·동작
2. `python3 build.py` 로 HTML을 다시 만들고, 커밋 후 **`main`과 `gh-pages` 두 브랜치에 모두 push** 합니다.

```bash
git add -A && git commit -m "..." 
git push origin main && git push origin main:gh-pages
```

3. `main.js`/`style.css` 는 파일 해시가 `?v=` 로 붙어 캐시가 자동 갱신됩니다.

## 커스텀 도메인으로 옮길 때

`build.py` 의 `BASE` 값을 `https://leechulho.com/` 로 바꾸고 다시 빌드하면
canonical·OG·sitemap 주소가 모두 새 도메인으로 바뀝니다. 그다음 도메인 DNS를
GitHub Pages 로 돌리고 저장소에 `CNAME`(`leechulho.com`)을 추가합니다.
상대 경로라 페이지 자체는 그 전에 이미 동작합니다.

## 크레딧

작품과 글의 저작권은 작가 이철호에게 있습니다. 이미지 무단 사용을 금합니다.
