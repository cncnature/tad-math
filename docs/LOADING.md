# 파일 등록과 불러오기 (B안 단계적 재구축 5단계·요약 색인, 2026-12-19)

첫 방문 때 받는 양을 줄이려고 데이터를 **공통 묶음**과 **지연 묶음**으로 나눴다. 새 데이터 파일을 만들 때 어디에 등록하는지는 아래 표를 따른다.

| 파일 | 등록 위치 | 언제 불러오나 |
| --- | --- | --- |
| `data/subjects/*.js`, `data/problems/*.js` | **등록 불필요** — `node scripts/build-index.js` 가 폴더를 읽어 `data/subject-index.js`(요약 색인)를 만든다. 배포(pages.yml)는 자동 실행 | 색인은 처음부터, 본문은 과목별 묶음 `subj-<과목>` (차시·단원·시험지·복습 큐·검색 등) |
| `data/unit-notes/*.js` | `js/packs.js` 의 `notes` 목록 | 과목 홈·단원·차시·인쇄 |
| `data/visuals/*.js` | `js/packs.js` 의 `visuals` 목록 | 차시·단원 페이지·시험지 |
| `data/csat/*.js`(system.js 제외), `js/csat.js` | `js/packs.js` 의 `csat` 목록 | 수능 전략·고교 선행·패턴 도감 |
| `data/lectures/*.js`, `data/lesson-motion/*.js`, 판서·모션 js | `js/packs.js` 의 `motion` 목록 | 차시·개념 강의·수능 전략 |
| 그 밖의 data/·js/ 파일 | `index.html` 의 `<script>` | 처음부터(공통) |

- 화면별로 어떤 묶음이 필요한지는 `js/packs.js` 의 `need()` 한 곳에 있다. 새 화면이 과목 본문(차시 개념·전체 퀴즈·단계별 문제)을 쓰면 여기에 추가한다.
- 요약 색인의 차시는 `l._stub=1` 이다: 제목·성취기준·문항 수, '오늘의 5줄' 미리보기용 첫 줄(memo 또는 concept 첫 줄·pitfalls 첫 줄·pattern 또는 points 첫 줄·첫 퀴즈)만 있다. 홈(#/me)은 이것만으로 그린다.
- 검사: `scripts/check-packs.js`(등록 누락·중복, 홈이 지연 묶음을 요구하지 않는지), `scripts/build-index.js --check`(색인이 원본과 같은지). 둘 다 `node scripts/check.js` 에서 실행된다.
- 첫 방문 다운로드(gzip): 2.03MB(재구축 전) → 1.42MB(5단계) → 0.76MB(요약 색인). 첫 화면 뒤 한가할 때 나머지를 미리 받는다(데이터 절약 모드 제외).
- 동작 확인 방법: 바꾸기 전·후 배포본에서 같은 기록으로 16개 화면의 글자를 비교해 모두 같았다(2026-12-19).
