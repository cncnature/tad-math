// 학교 평가계획 레지스트리 — 학교알리미 '교과별(학년별) 교수·학습 및 평가계획에 관한 사항'(매년 4월·9월 공시)을 학교·학기·과목별로 적는다.
// 쓰는 곳: js/examloop.js (#/exam-loop?t=school, 선생님 뇌구조 ②단계), scripts/school-watch.js (공시 시기·학교 홈페이지 감시 → BACKLOG·텔레그램 알림).
// 규칙: 원문에서 확인한 값만 status:"확인" 으로 적고 src(공시 학기·파일명)를 남긴다. 확인 전 값은 null(사이트는 표준 기본값을 쓴다).
// 갱신: ① #/exam-loop?t=school 에서 평가계획 파일(PDF·HWPX·붙여넣기)을 올리면 이 기기에 자동 반영 → '레지스트리용 내보내기'로 받은 블록을 여기 붙여 커밋
//       ② 주간 자동 조사(scripts/weekly-advisor.md 4-0'')가 공시 시기에 확인해 채운다. 고등학교가 정해지면 daily-config.highSchool 에 이름을 적고 아래 schools 에 항목을 추가한다.
// 과목 값: {mid:중간 정기시험 %, final:기말 정기시험 %, perf:수행평가 %, essay:정기시험 중 서술·논술형 %, nq:문항 수, min:시험 시간(분), perfItems:[수행평가 영역], note, status}
window.DATA = window.DATA || {};
window.DATA.schoolPlans = {
 "updated": "2026-12-05",
 "how": {
  "steps": [
   "학교알리미(www.schoolinfo.go.kr) 접속 → 학교명 검색",
   "공시정보 → 학업성취사항 → '교과별(학년별) 교수·학습 및 평가계획에 관한 사항'",
   "해당 학년·학기 파일(HWP·PDF) 내려받기 — HWP 는 한글에서 'PDF로 저장' 또는 내용 복사",
   "#/exam-loop?t=school 에서 파일을 올리거나 글을 붙여 넣기 → 과목별 비율 자동 추출 → 확인 후 저장"
  ],
  "read": [
   "정기시험·수행평가 반영 비율(과목별)",
   "정기시험 중 서술·논술형 비율과 문항 수·시간",
   "수행평가 영역·시기·채점 기준(성취기준·평가기준) — 수행 대비의 핵심",
   "성취평가제(A~E) 분할 기준과 동점·결시 처리"
  ],
  "src": [
   [
    "교육부·KEDI '데이터로 읽는 우리 교육' 2026 Vol.04 — 학교알리미를 활용한 학교 내신 평가 대비",
    "https://www.kcue.or.kr/_upload/high/2026/05/13/application_cbb528bf08235e08f7b0f81bc50365c9.pdf"
   ],
   [
    "한국교육신문 — 학교알리미 통해 내신평가·고교학점제 대비",
    "https://www.hangyo.com/news/article.html?no=107580"
   ]
  ],
  "disclose": [
   "04",
   "09"
  ]
 },
 "schools": {
  "인천초은중학교": {
   "level": "middle",
   "region": "인천광역시교육청",
   "type": "공립 남녀공학",
   "address": "인천 서구 청라라임로 10",
   "tel": "032-569-5791",
   "info_src": [
    [
     "오늘학교 아카데미 — 인천초은중학교 기본정보",
     "https://academy.prompie.com/schools/middle-school/detail/tknd2nt/"
    ]
   ],
   "home": "",
   "watchKeywords": [
    "평가계획",
    "시험범위",
    "시험 범위",
    "정기시험",
    "지필",
    "수행평가",
    "학업성적"
   ],
   "textbooks": {
    "m2": {
     "수학": "동아출판",
     "국어": "천재교육(노미숙)",
     "영어": "천재교육",
     "과학": "미래엔",
     "사회": "비상교육(사회②)",
     "역사": "비상교육(역사①)"
    },
    "m3": {
     "수학": "동아출판(예상)",
     "국어": "천재교육(예상)",
     "영어": "천재교육(예상)",
     "과학": "미래엔(예상)",
     "사회": "비상교육(예상·과목 유무 확인)",
     "역사": "비상교육(예상)"
    }
   },
   "terms": {
    "2026-2": {
     "grade": "g22",
     "label": "2026 중2 2학기",
     "exams": [
      {
       "name": "2학기 기말고사",
       "date": "2026-12-16",
       "note": "날짜 추정 — 학교 공지로 확인"
      }
     ],
     "range": {
      "사회": "사회② Ⅶ~Ⅻ(지리) — Ⅶ~Ⅻ 전체인지 Ⅹ~Ⅻ인지 확인 필요",
      "역사": "역사① Ⅴ~Ⅶ(세계사)",
      "과학": "Ⅴ~Ⅷ",
      "국어": "천재 2-2 1~4단원",
      "영어": "천재 L5~L8"
     },
     "subjects": {
      "math": {
       "mid": 30,
       "final": 30,
       "perf": 40,
       "essay": 30,
       "nq": 20,
       "min": 45,
       "perfItems": [
        "수학일기",
        "문제만들기"
       ],
       "status": "자동 추출",
       "src": "학교알리미 평가계획 파일(수학.txt)",
       "at": "2026-12-05"
      },
      "kor": {
       "mid": 35,
       "final": 35,
       "perf": 30,
       "essay": 30,
       "perfItems": [
        "독서",
        "보고서"
       ],
       "status": "자동 추출",
       "src": "학교알리미 평가계획 파일(2026-2 2학년 평가계획.pdf)",
       "at": "2026-12-05"
      },
      "eng": {
       "mid": 30,
       "final": 30,
       "perf": 40,
       "perfItems": [
        "듣기",
        "쓰기"
       ],
       "status": "자동 추출",
       "src": "학교알리미 평가계획 파일(2026-2 2학년 평가계획.pdf)",
       "at": "2026-12-05"
      },
      "sci": {
       "mid": 35,
       "final": 35,
       "perf": 30,
       "essay": 20,
       "perfItems": [
        "실험",
        "보고서"
       ],
       "status": "자동 추출",
       "src": "학교알리미 평가계획 파일(과학역사.hwpx)",
       "at": "2026-12-05"
      },
      "soc": null,
      "his": {
       "mid": 30,
       "final": 30,
       "perf": 40,
       "essay": 25,
       "nq": 25,
       "min": 45,
       "status": "자동 추출",
       "src": "학교알리미 평가계획 파일(과학역사.hwpx)",
       "at": "2026-12-05"
      }
     },
     "status": "자동 추출(사람 확인 전)",
     "updated": "2026-12-05"
    },
    "2027-1": {
     "grade": "g31",
     "label": "2027 중3 1학기",
     "subjects": {
      "math": null,
      "kor": null,
      "eng": null,
      "sci": null,
      "soc": null,
      "his": null
     },
     "status": "공시 전(2027-04 예정)"
    },
    "2027-2": {
     "grade": "g32",
     "label": "2027 중3 2학기",
     "subjects": {
      "math": null,
      "kor": null,
      "eng": null,
      "sci": null,
      "soc": null,
      "his": null
     },
     "status": "공시 전(2027-09 예정)"
    }
   }
  }
 },
 "template": {
  "level": "high",
  "region": "",
  "type": "",
  "address": "",
  "tel": "",
  "home": "",
  "watchKeywords": [
   "평가계획",
   "시험범위",
   "정기시험",
   "수행평가",
   "학업성적관리규정"
  ],
  "terms": {
   "2028-1": {
    "grade": "h1",
    "label": "2028 고1 1학기",
    "subjects": {},
    "status": "공시 전(2028-04 예정)"
   }
  }
 }
};
