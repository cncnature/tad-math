// 학교 출제 경향(문항 본문 없음, 배점 비율만) — #/exam-loop '내보내기'에서 생성한 파일로 이 파일을 바꿔 커밋한다.
// 형식: schools[학교명].subjects[과목 id] = {n:시험 수, nq:평균 문항 수, kind:{mc,essay}, src:{tb,print,book,ext,etc}, lvl:{rem,und,app,hard}, lost:{원인 id: 잃은 점수 비율%}} (모두 배점 기준 %)
// 쓰는 곳: js/examloop.js — 그 기기에 시험 기록이 없을 때 '학교 공유 경향'으로 다음 시험 전략에 반영. 주간 자동 조사(scripts/weekly-advisor.md)는 서술형·자료 해석 비중이 큰 과목의 문제부터 보강.
window.DATA = window.DATA || {};
window.DATA.examInsights = {schema:1, updated:"", schools:{}};
