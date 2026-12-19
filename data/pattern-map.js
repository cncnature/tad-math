// 수능 패턴 체계 통합 (B안 4단계, 2026-12-19)
// 두 체계: ① 수능 패턴 도감 D.suneung.patterns(#/patterns) — 2016~2025학년도 기출 10년 빈도·알아맞히기 게임, 2015 개정 과목 구분
//          ② 수능 전략 센터 D.csatPatterns(#/csat) — 2028 통합형(2022 개정) 기준 전 영역 패턴·동형 문제·간격 복습
// 기준 체계는 ②. ①의 각 패턴을 ②의 패턴에 붙이고(csat), 2028 체제 범위 밖(구 미적분·기하 → 2022 미적분Ⅱ·기하)은 out 으로 표시한다.
// 과목 이름은 2022 개정 이름으로 덧씌운다(프로젝트 규칙 1: 2015 개정 과목명 금지). 원본 data/suneung.js 는 그대로 둔다.
window.DATA = window.DATA || {};
window.DATA.patternMap = {
  "p-explog-calc":"m-explog-base", "p-explog-graph":"m-explog-graph", "p-log-count":"m-explog-count",
  "p-trig-graph":"m-trig-graph", "p-sine-cosine":"m-trig-law",
  "p-seq-sum":"m-seq-two", "p-seq-recursive":"m-seq-recur", "p-sigma":"m-seq-sigma",
  "p-limit":"m-lim-ratio", "p-continuity":"m-lim-cont",
  "p-cubic-shape":"m-diff-cubic", "p-tangent":"m-diff-tangent", "p-roots-count":"m-diff-cubic",
  "p-int-func":"m-int-func", "p-area":"m-int-area", "p-velocity":"m-int-velocity",
  "p-perm-same":"m-cnt-hcomb", "p-cond-prob":"m-prob-cond", "p-binomial-trial":"m-prob-trial",
  "p-binom-normal":"m-stat-normal", "p-sample-mean":"m-stat-sample",
  "p-geo-series-fig":null, "p-trig-limit-fig":null, "p-param-implicit":null, "p-composite-extreme":null, "p-sub-parts":null, "p-volume":null,
  "p-conic-focus":null, "p-dot-maxmin":null, "p-projection":null, "p-space-coord":null
};
(function(){ const S=window.DATA.suneung; if(!S) return;
  const NAME={ m1:["대수","지수·로그 / 삼각함수 / 수열 — 2028 체제 공통 (2015 개정 '수학Ⅰ' 자리)"],
               m2:["미적분Ⅰ","극한 / 미분 / 적분 — 2028 체제 공통 (2015 개정 '수학Ⅱ' 자리)"],
               pr:["확률과 통계","경우의 수 / 확률 / 통계 — 2028 체제 공통"],
               ca:["미적분Ⅱ","2028 체제 수능 범위 밖 — 내신·논술용 (2015 개정 선택 '미적분' 자리)"],
               ge:["기하","2028 체제 수능 범위 밖 — 내신·논술용"] };
  (S.subjects||[]).forEach(s=>{ const n=NAME[s.id]; if(n){ s.name=n[0]; s.desc=n[1]; } });
  (S.patterns||[]).forEach(p=>{ const m=window.DATA.patternMap[p.id]; p.csat=m||null; p.scope=m?"2028":"out"; });
})();
