// 포트폴리오 내용 — 여기만 고치면 화면 전체에 반영됩니다.
// 프로젝트를 추가할 때는 name·tags가 필수이고, period는 "YYYY.MM – YYYY.MM" 형식이면 순서를 검사합니다.
window.PORTFOLIO = {
  about: {
    name: "심재서",
    nameEn: "Shim Jaeseo",
    school: "한국외국어대학교 컴퓨터공학부",
    role: "Security · Backend · Network",
    intro: [
      "보안, 백엔드, 네트워크를 공부하는 개발자입니다.",
      "서비스가 어떻게 동작하는지 이해한 뒤, 그 구조에서 어떤 취약점이 생기는지 살펴보는 일을 좋아합니다.",
      "안정적으로 동작하면서도 안전한 시스템을 만드는 것을 목표로 하고 있습니다."
    ],
    interests: ["웹 해킹", "취약점 분석", "백엔드 설계", "네트워크"]
  },

  skills: [
    { group: "Security (Learning)", items: ["Kali Linux", "Burp Suite", "Nmap"] },
    { group: "Backend", items: ["Python", "FastAPI", "PostgreSQL", "Docker", "Linux", "Git"] },
    { group: "AI / Data", items: ["Python", "Pandas", "NumPy", "Jupyter"] },
    { group: "Frontend", items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js"] }
  ],

  activities: [
    { year: "2026", items: [
      { title: "PnP (컴퓨터공학부 학회)", role: "보안팀" },
      { title: "Google Developer Groups on HUFS", role: "Member" },
      { title: "한국외국어대학교 오픈소스 SW 프로젝트 · OOPS", role: "Backend, 기획", period: "2026.03 – 2026.06" }
    ]},
    { year: "2025", items: [
      { title: "한국외국어대학교 멋쟁이사자처럼 13기", role: "FE track", period: "2025.01 – 2025.12" },
      { title: "해커톤 · unibiz / 팀 프로젝트 · Prome, 16P!ay", role: "Frontend" }
    ]}
  ],

  projects: [
    {
      name: "TeamUp",
      tags: ["Backend", "Security"],
      tagline: "거리와 실력 기반 팀 스포츠 매칭 플랫폼 (농구·풋살·배드민턴)",
      period: "2026 · 진행 중", role: "PnP 학회 · Backend 코어 · 보안 설계",
      stack: ["FastAPI (async)", "MariaDB 공간 쿼리", "SQLAlchemy 2.0", "Alembic", "React · TypeScript", "Docker", "GitHub Actions", "Prometheus · Grafana"],
      points: [
        "인증·구장·매치·신청·추천·팀 분배·평가까지 백엔드 코어 API 구현",
        "거리·실력·시간·주최자 신뢰도를 가중합한 추천 스코어링 — 추천 이유(breakdown)를 함께 응답",
        "상호 평가 기반 Glicko-2 변형 레이팅과 어뷰징 방지 규칙, 스네이크 드래프트 + 2-opt 팀 밸런서",
        "MariaDB 바운딩 박스 선필터 후 정밀 거리 계산으로 공간 검색 풀스캔 방지",
        "보안 이벤트를 Prometheus 지표로 수집하고, 챗봇 입·출력 가드를 직접 공격·방어하는 Red/Blue 과정 설계"
      ],
      link: "https://github.com/jaeseo813/sports-matching"
    },
    {
      name: "OOPS",
      tags: ["Backend"],
      tagline: "교내 일정과 정보를 한 번에",
      period: "2026.03 – 2026.06", role: "Backend 전체 구현 · 기획",
      stack: ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "BeautifulSoup4"],
      points: [
        "컴퓨터공학부 공지사항 크롤링 후 게시판 자동 업로드 (제목 기준 중복 제거)",
        "회원·인증, 마이페이지, 게시글·댓글·좋아요·검색 API 구현"
      ],
      link: "https://github.com/jaeseo813/OOPS-back"
    },
    {
      name: "Prome",
      tags: ["Frontend"],
      tagline: "흩어져 있는 프롬프트를 한 곳에서",
      period: "2025.09 – 2025.11", role: "Frontend",
      stack: ["React", "JavaScript"],
      points: ["프롬프트 공유·평가 커뮤니티, 모델별 프롬프트 탭과 티켓·구독 모델 화면 구현"],
      link: "https://github.com/jaeseo813/Prome-Frontend"
    },
    {
      name: "unibiz",
      tags: ["Frontend"],
      tagline: "소상공인과 대학생을 이어주는 매칭 서비스",
      period: "2025.07 – 2025.08", role: "Frontend · 해커톤",
      stack: ["React", "JavaScript"],
      points: ["소상공인의 기획 의뢰와 대학생의 포트폴리오 기반 지원을 연결"],
      link: "https://github.com/jaeseo813/unibiz-Frontend"
    }
  ],

  contact: [
    { label: "Email", value: "jaeseo0944@hufs.ac.kr", href: "mailto:jaeseo0944@hufs.ac.kr" },
    { label: "GitHub", value: "github.com/jaeseo813", href: "https://github.com/jaeseo813" },
    { label: "Velog", value: "velog.io/@ja813", href: "https://velog.io/@ja813" }
  ]
};
