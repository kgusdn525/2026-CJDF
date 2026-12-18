/**
 * CJDF 2026 사이트의 모든 정보는 이 파일 한곳에서 관리합니다.
 * 여기 값만 바꾸면 모든 섹션에 반영됩니다.
 * 확정되지 않은 정보는 SOON(공개 예정)으로 둡니다.
 */

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const SOON = "공개 예정";
export const isPending = (value: string) => value === SOON || value === "TBA";

/* ---------------- 기본 정보 ---------------- */

export const festival = {
  name: "CHOJI DREAM FESTIVAL",
  year: "2026",
  short: "CJDF",
  title: "CREDIT",
  concept: "한 학년을 마무리하는 학생들의 영화 같은 축제",
  /** 하루를 이루는 두 파트 */
  parts: "동아리 발표회 & 초지드림페스티벌",
  date: "2026.12.23",
  dateKo: "2026년 12월 23일 (수)",
  school: "CHOJI HIGH SCHOOL",
  schoolKo: "초지고등학교",
  parking: "정문으로 들어오면 바로 주차 가능",
};

/** 두 파트의 시간과 장소 (MAIN · ABOUT · PROGRAM · CLUBS · TIMELINE · LOCATION · 푸터 공통) */
export const schedule = {
  club: {
    time: "10:00",
    name: "동아리 발표회",
    nameEn: "CLUB SHOWCASE",
    place: "초지고등학교 각 교실",
    /** 부스 운영 시간 */
    sessions: [
      { time: "10:00 ~ 10:50", label: "부스 운영 1부" },
      { time: "11:00 ~ 11:50", label: "부스 운영 2부" },
    ],
  },
  festival: {
    time: "13:30",
    name: "초지드림페스티벌",
    nameEn: "DREAM FESTIVAL",
    place: "초지고등학교 청훈관",
    placeDetail: "입지관 4층 체육관",
  },
  part1: { start: "13:30", end: "14:56" },
  intermission: { start: "14:56", end: "15:05" },
  part2: { start: "15:05", end: "16:30" },
  /** 일정 안내 공통 문구 */
  note: "현장 사정에 따라 시간이 변경될 수 있습니다.",
};

/* ---------------- 이미지 · 영상 · 링크 ---------------- */

export const media = {
  /** 01 MAIN 배경 (스파클라 포스터) */
  mainBackground: asset("images/posters/poster-sparkler.jpg"),
  /** 02 ABOUT 메인 포스터 2장 */
  posters: [
    {
      id: "tree",
      label: "POSTER 01",
      src: asset("images/posters/poster-tree.jpg"),
      alt: "밤 운동장 한가운데 크리스마스 장식과 트리가 놓인 CREDIT 포스터",
    },
    {
      id: "run",
      label: "POSTER 02",
      src: asset("images/posters/poster-run.jpg"),
      alt: "밤 운동장에서 학생들이 불빛을 들고 달려가는 CREDIT 포스터",
    },
  ],
  /** 04 CLUBS 부스 배치도 */
  boothMap: asset("images/clubs/booth-map.png"),
  /** 엔딩 영상 유튜브 링크. 비워 두면 COMING SOON 카드가 보입니다. */
  youtubeUrl: "",
};

export const links = {
  /** 우수 동아리 투표 링크. 비워 두면 '공개 예정'만 표시됩니다. */
  vote: "",
  naverMap: "https://naver.me/FSvTikse",
  kakaoMap: "https://kko.to/EnLNt-b5-h",
};

/* ---------------- 네비게이션 ---------------- */

export const navItems = [
  { id: "about", label: "ABOUT" },
  { id: "program", label: "PROGRAM" },
  { id: "clubs", label: "CLUBS" },
  { id: "timeline", label: "TIMELINE" },
  { id: "cast", label: "CAST" },
  { id: "video", label: "VIDEO" },
  { id: "location", label: "LOCATION" },
];

/* ---------------- 01 MAIN ---------------- */

export const main = {
  nowShowing: "NOW SHOWING",
  /** 카운트다운 기준 (한국 시간). 시작 전: 남은 시간 / 당일: NOW SHOWING / 종료 후: ended 문구 */
  showStartsAt: "2026-12-23T00:00:00+09:00",
  showEndsAt: "2026-12-24T00:00:00+09:00",
  countdownLabel: "D-DAY",
  ended: "THE END? · THANK YOU FOR WATCHING",
};

/* ---------------- 02 ABOUT ---------------- */

export const about = {
  no: "02",
  label: "ABOUT",
  title: ["A FILM", "BY ALL OF US"],
  kicker: "올해의 마지막 장면을 함께 만들어요",
  statement: { before: "한 학년을 마무리하는\n학생들의 ", circled: "영화", after: " 같은 축제" },
  why: {
    label: "WHY “CREDIT”?",
    text: [
      "영화가 끝나면 함께 만든 사람들의 이름이 천천히 올라갑니다.",
      "올해 초지고라는 영화의 엔딩 크레딧에 오를 이름은, 이 한 해를 함께 지나온 우리 모두입니다.",
    ],
  },
  phoneFree: {
    title: "PHONE-FREE SCHOOL",
    subtitle: "SCREEN OFF, STAGE ON",
    text: [
      "스마트폰은 축제 정보를 확인하는 작은 티켓일 뿐, 진짜 상영은 지금 당신의 눈앞에서 시작됩니다.",
      "잠시 화면에서 눈을 떼고, 부스의 열기와 무대의 환호를 직접 부딪히며 온몸으로 즐겨보세요.",
    ],
  },
  flowLabel: "ONE DAY, TWO ACTS",
  flow: "동아리 발표회로 시작해서\n축제로 끝나는 하루",
  acts: [
    {
      act: "ACT 1",
      time: schedule.club.time,
      title: schedule.club.name,
      text: "오전, 학교 곳곳의 교실에서 동아리들이 준비한 부스가 열려요.",
    },
    {
      act: "ACT 2",
      time: schedule.festival.time,
      title: schedule.festival.name,
      text: "오후, 청훈관에서 공연과 참여형 코너, 경품 추첨이 이어져요.",
    },
  ],
  postersLabel: "MAIN POSTERS",
  postersHint: "포스터를 탭하면 크게 볼 수 있어요",
};

/* ---------------- 03 PROGRAM ---------------- */

export type Scene = {
  scene: string;
  when: string;
  titleEn: string;
  title: string;
  time: string;
  place: string;
};

export const program = {
  no: "03",
  label: "PROGRAM",
  title: ["NOW SHOWING"],
  kicker: "하루를 영화처럼, 세 개의 장면으로",
  scenes: [
    {
      scene: "01",
      when: "MORNING",
      titleEn: schedule.club.nameEn,
      title: schedule.club.name,
      time: schedule.club.time,
      place: schedule.club.place,
    },
    {
      scene: "02",
      when: "AFTERNOON",
      titleEn: "FESTIVAL PART 1",
      title: `${schedule.festival.name} 1부`,
      time: `${schedule.part1.start} ~ ${schedule.part1.end}`,
      place: schedule.festival.place,
    },
    {
      scene: "03",
      when: "AFTERNOON",
      titleEn: "FESTIVAL PART 2",
      title: `${schedule.festival.name} 2부`,
      time: `${schedule.part2.start} ~ ${schedule.part2.end}`,
      place: schedule.festival.place,
    },
  ] satisfies Scene[],
  /** 이 SCENE 카드 다음에 INTERMISSION 구분선이 들어갑니다. */
  intermissionAfter: "02",
  intermission: `INTERMISSION ${schedule.intermission.start} ~ ${schedule.intermission.end}`,
};

/* ---------------- 04 CLUBS ---------------- */

export const boothCategories = [
  "학술(자연)",
  "학술(인문)",
  "스포츠활동",
  "문화예술",
  "또래조력",
  "특별부스",
] as const;
export type BoothCategory = (typeof boothCategories)[number];

export type Booth = {
  no: number;
  category: BoothCategory;
  club: string;
  topic: string;
  place: string;
};

/** 동아리 발표회 부스 목록: 항목을 추가·삭제하면 카드와 개수가 자동 반영됩니다. */
export const booths: Booth[] = [
  {
    no: 1,
    category: "학술(자연)",
    club: "하이테크러너",
    topic: "AI 게임랩: 키캡 공방 및 직접 제작한 게임, 심리테스트 체험",
    place: "1-10",
  },
  { no: 2, category: "학술(자연)", club: "더셀", topic: "업사이클링 체험", place: "화학실" },
  { no: 3, category: "학술(자연)", club: "수학 보드게임", topic: "보드게임 카페", place: "2-2" },
  {
    no: 4,
    category: "학술(자연)",
    club: "과학심화반1,2",
    topic: "메리크리스마스 Science! / LIGHT UP! 겨울공작소",
    place: "생물실",
  },
  { no: 5, category: "학술(자연)", club: "수학홀릭", topic: "수학 문제 방탈출", place: "1-3" },
  {
    no: 6,
    category: "학술(자연)",
    club: "바이오랩",
    topic: "과학수사대: 범인을 찾아라!",
    place: "2-7",
  },
  {
    no: 7,
    category: "학술(자연)",
    club: "뉴턴이랑, 아보가드로랑",
    topic: "실험체험부스(탱탱볼 / LED 크리스마스 카드 만들기), 과학 주제 탐구 퀴즈",
    place: "물리지학실",
  },
  {
    no: 8,
    category: "학술(인문)",
    club: "교집합 교육동아리",
    topic: "선생님은 다 보고 있다!: 비밀 수업 미션 체험과 올바른 수업 문화 만들기",
    place: "2-3",
  },
  {
    no: 9,
    category: "학술(인문)",
    club: "영어동아리 글로브",
    topic: "영미권 문화 체험 (퀴즈, 미션 수행 등)",
    place: "1-2",
  },
  {
    no: 10,
    category: "학술(인문)",
    club: "생활환경탐구반",
    topic: "행운을 담은 워리스톤 제작소",
    place: "2-4",
  },
  {
    no: 11,
    category: "학술(인문)",
    club: "법과정치",
    topic: "법과 정치의 역사 퀴즈",
    place: "1-6",
  },
  {
    no: 12,
    category: "학술(인문)",
    club: "인문심화반1,2",
    topic: "사라진 축제 예산의 비밀: 인문·사회·경제 속 단서를 찾아 진실을 밝혀라!",
    place: "동아리활동실",
  },
  {
    no: 13,
    category: "학술(인문)",
    club: "경제경영동아리",
    topic: "희소성 마케팅을 활용한 자신의 마음 전달하기",
    place: "2-1",
  },
  { no: 14, category: "학술(인문)", club: "에듀코어", topic: "초지고 쌤잘알 테스트", place: "1-5" },
  {
    no: 15,
    category: "학술(인문)",
    club: "영화토론동아리",
    topic: "영화 명장면 폴라로이드 포토 부스",
    place: "2-6",
  },
  {
    no: 16,
    category: "학술(인문)",
    club: "도서부",
    topic: "책 향수 만들기",
    place: "서향관 도서관",
  },
  {
    no: 17,
    category: "학술(인문)",
    club: "모의주식투자1,2",
    topic: "주식 관련 보드게임 체험",
    place: "1-8",
  },
  {
    no: 18,
    category: "스포츠활동",
    club: "전문축구반2",
    topic: "축구 상식 퀴즈 맞추기 게임",
    place: "1-9",
  },
  {
    no: 19,
    category: "스포츠활동",
    club: "학업병행스포츠진로반1,2",
    topic: "체력 측정하고 실시간 랭킹으로 체력왕 도전",
    place: "IT 체육교실",
  },
  {
    no: 20,
    category: "스포츠활동",
    club: "배드민턴활동부",
    topic: "배드민턴 서브 명중 챌린지 & 퀴즈",
    place: "1-4",
  },
  {
    no: 21,
    category: "스포츠활동",
    club: "스튜디오뷰티1,2",
    topic: "초지매직컬: 뷰티(퍼스널 컬러, 헤어 스타일) 컨설팅, 뷰티 관련 퀴즈 & 미션 체험",
    place: "1-1",
  },
  {
    no: 22,
    category: "문화예술",
    club: "힐링아트반, 여가활용반",
    topic: "장애인식 MBTI 키캡 키링 만들기",
    place: "학습도움실2",
  },
  {
    no: 23,
    category: "문화예술",
    club: "아뜰리에",
    topic: "비즈 공예 및 페이스 페인팅 체험",
    place: "1-7",
  },
  {
    no: 24,
    category: "문화예술",
    club: "미디어콘텐츠반",
    topic: "플롯 머신 (카드뉴스 활동지 작성 및 인간 슬롯 머신 체험)",
    place: "이동수업실",
  },
  {
    no: 25,
    category: "문화예술",
    club: "올어바웃재팬",
    topic: "일본 문화 퀴즈 / 포토부스 운영(오늘, 우리 네컷)",
    place: "2-5",
  },
  {
    no: 26,
    category: "문화예술",
    club: "버스킹 댄싱퀸",
    topic: "비트에 몸을 맡겨!",
    place: "초지문화예술쉼터",
  },
  {
    no: 27,
    category: "또래조력",
    club: "또래상담",
    topic: "동아리 간이 심리테스트, 보드게임",
    place: "다목적실",
  },
  {
    no: 28,
    category: "특별부스",
    club: "학부모회",
    topic: "가죽 공예로 만드는 지갑, 필통 체험",
    place: "스터디카페",
  },
  {
    no: 29,
    category: "특별부스",
    club: "신안산대학교 뷰티디자인과 (학과 체험)",
    topic: "아로마테라피 목걸이 만들기",
    place: "토의토론학습실",
  },
  {
    no: 30,
    category: "특별부스",
    club: "신안산대학교 뉴케이팝학과 (학과 체험)",
    topic: "디제잉 체험하기",
    place: "음악실",
  },
  {
    no: 31,
    category: "특별부스",
    club: "신안산대학교 경호경찰행정학과 (학과 체험)",
    topic: "사격 체험하기",
    place: "외국어전용실",
  },
  {
    no: 32,
    category: "특별부스",
    club: "안산청소년문화의집 창의수학탐구반",
    topic: "AI 오목 로봇 체험: 인간 VS AI 오목 최후의 승자",
    place: "3-8",
  },
  {
    no: 33,
    category: "특별부스",
    club: "큐스토리",
    topic: "메리 리스마스, 크리스마스 리스 만들기",
    place: "3-9",
  },
  {
    no: 34,
    category: "특별부스",
    club: "온숨결",
    topic: "한 접시의 예술, 도자기 그릇 만들기",
    place: "3-10",
  },
  {
    no: 35,
    category: "특별부스",
    club: "빌리어드",
    topic: "초록을 빚는 시간, 도우아트 화분 만들기",
    place: "2-9",
  },
  {
    no: 36,
    category: "특별부스",
    club: "차이나는 즐거움",
    topic: "달콤한 연구소, 크리스마스 컵설기 만들기",
    place: "2-8",
  },
];

export const clubs = {
  no: "04",
  label: "CLUBS",
  title: ["CLUB SHOWCASE"],
  kicker: "오전의 1막, 동아리 발표회",
  intro: `12월 23일 오전, 학교 곳곳의 교실에서 ${booths.length}개 부스가 열려요.`,
  introSub: "관심 있는 부스를 골라 자유롭게 체험해 보세요.",
  stamp: {
    label: "STAMP EVENT",
    title: "스탬프 이벤트",
    text: "부스를 체험하고 스탬프를 모아 4층 홈베이스에 제출하면 뽑기 기회가 주어져요. 특별 부스는 1개 이상 필수, 자세한 기준은 리플릿을 확인해주세요.",
  },
  vote: { label: "BEST CLUB VOTE", title: "우수 동아리 투표", button: "투표하러 가기" },
  allLabel: "전체",
  specialCategory: "특별부스" as BoothCategory,
  specialNote: "특별부스 · 스탬프 필수 체험 1개 이상",
  mapButton: "부스 배치도 보기",
};

/* ---------------- 05 TIMELINE (초지드림페스티벌) ---------------- */

export type TimelineItem = {
  time: string;
  title: string;
  /** 공연 팀 이름 등 */
  note?: string;
  /** lottery: 경품 추첨 / join: 참여형 */
  tag?: "lottery" | "join";
};

export const part1Timeline: TimelineItem[] = [
  { time: "13:30", title: "개회식" },
  { time: "13:39", title: "오프닝 영상" },
  { time: "13:45", title: "학생 자치회 공연" },
  { time: "13:51", title: "학생공연 1", note: "이현기" },
  { time: "13:57", title: "1부 추첨 ①", tag: "lottery" },
  { time: "14:02", title: "보이는 라디오", tag: "join" },
  // { time: "14:17", title: "학생공연 2", note: "기영이 바나나" },
  { time: "14:19", title: "학생공연 3", note: "황중사와 박이병" },
  { time: "14:25", title: "1부 추첨 ②", tag: "lottery" },
  { time: "14:32", title: "초지고 밴드부 공연" },
  { time: "14:52", title: "1부 종료" },
];

export const part2Timeline: TimelineItem[] = [
  { time: "15:02", title: "2부 시작" },
    // { time: "15:07", title: "학생공연 4", note: "이혜영" },
  { time: "15:04", title: "초지기네스", tag: "join" },
  { time: "15:20", title: "2부 추첨 ①", tag: "lottery" },
  { time: "15:27", title: "학생공연 5", note: "초일릿" },
  { time: "15:34", title: "신안산대 공연", note: SOON },
  { time: "16:54", title: "2부 추첨 ②", tag: "lottery" },
  { time: "16:02", title: "학생&선생님 공연", note: "불시착 밴드" },
  { time: "16:09", title: "???" },
  { time: "16:25", title: "폐회사" },
  { time: "16:30", title: "종료" },
];

export const timeline = {
  no: "05",
  label: "TIMELINE",
  title: ["RUNNING TIME"],
  kicker: `오후의 2막, ${schedule.festival.name}`,
  tabs: [
    {
      id: "part1",
      label: "축제 1부",
      titleEn: "PART 1",
      time: `${schedule.part1.start} ~ ${schedule.part1.end}`,
      items: part1Timeline,
    },
    {
      id: "part2",
      label: "축제 2부",
      titleEn: "PART 2",
      time: `${schedule.part2.start} ~ ${schedule.part2.end}`,
      items: part2Timeline,
    },
  ],
  tagLabels: { lottery: "경품", join: "참여형" },
};

/* ---------------- 06 CAST ---------------- */

export type Team = {
  /** Mango Grotesque로 크게 쓰는 영문 팀명 (배열 한 칸 = 한 줄) */
  nameEn: string[];
  nameKo: string;
  songs: string[];
  /** 곡 목록 아래 덧붙이는 짧은 설명 (선택) */
  songNote?: string;
  members: string[];
};

/** 공연 팀: 항목을 추가하면 카드가 자동으로 늘어납니다. */
export const teams: Team[] = [
  {
    nameEn: ["STUDENT COUNCIL"],
    nameKo: "학생 자치회",
    songs: ["싸이 - 뉴페이스", "리센느 - 프리티걸"],
    members: ["학생 자치회"],
  },
  {
    nameEn: ["LEE HYEONGI"],
    nameKo: "이현기",
    songs: ["데이식스 - Welcome to the show"],
    members: [SOON],
      // members: ["이현기"],
  },
    // {
      // nameEn: ["GIYEONGI BANANA"],
      //  nameKo: "기영이 바나나",
      // songs: ["워너원 - 에너제틱", "블락비 - 헐"],
      // members: [SOON],
      // members: ["윤상우, 임준재, 안세범, 안재현, 진영웅"],
    // },
  {
    nameEn: ["HWANG JUNGSA &", "PARK IBYEONG"],
    nameKo: "황중사와 박이병",
    songs: ["싸이 - 뜨거운 안녕 (Feat. 성시경)"],
    members: [SOON],
    // members: ["박서준, 황중현"],
  },
  {
    nameEn: ["CHOJI BAND"],
    nameKo: "초지고 밴드부",
    songs: ["터치드 - 하이라이트", "이하이 - 구원자", "유다빈밴드 - 항해", "임문세 - 붉은 노을"],
    members: [SOON],
    // members: ["이아영, 장민하, 한정연, 정하원, 오서연, 이태인, 김린아, 김태은, 김동건"],
  },
  //  { nameEn: ["LEE HYEYOUNG"],
  //  nameKo: "이혜영",
  //  songs: [SOON],
  //  members: [SOON],
    // members: ["이혜영"],
  //  },
  {
    nameEn: ["CHOILLIT"],
    nameKo: "초일릿",
    songs: ["오렌지 캬라멜 - 상하이 로맨스", "아일릿 - 체포하겠어", "싸이 - 강남스타일"],
    songNote: "3곡 매시업",
    members: [SOON],
    // members: ["권용찬, 김범근, 김동건, 엄현우, 김규현"],
  },
  { nameEn: ["SHIN ANSAN UNIV."],
    nameKo: "신안산대학교",
    songs: [SOON],
    members: ["신안산대학교 뉴케이팝학과"] 
  },
  {
    nameEn: ["BULSICHAK BAND"],
    nameKo: "불시착 밴드",
    songs: ["이적 - 하늘을 달리다"],
    members: [SOON],
    // members: ["박준희, 최하은, 김나림, 구예준, 채민수 선생님"],
  },
  {
    nameEn: ["UNKNOWN"],
    nameKo: "???",
    songs: [SOON],
    members: [SOON],
      // members: ["홍지혁, 이건원 선생님"],
  },
];

export type Corner = {
  nameEn: string;
  name: string;
  part: string;
  time: string;
  duration: string;
  when: string;
  desc: string;
  how: string;
  applyPoster?: string;
  applyUrl?: string;
};

export const corners: Corner[] = [
  {
    nameEn: "ON AIR",
    name: "보이는 라디오",
    part: "PART 1",
    time: "14:02",
    duration: "15 MIN",
    when: "1부 14:02 (15분)",
    desc: "라디오 DJ가 진행하는 참여형 코너예요.",
    how: "지금 신청하기",
    applyPoster: asset("images/posters/poster-radio.jpg"),
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfg7tpQ-rm93ZhFRXYTZiEJE6zpkU6AK3Np9zTvTw-fCM9g7w/viewform?usp=header",
  },
  {
    nameEn: "CHOJI GUINNESS",
    name: "초지기네스",
    part: "PART 2",
    time: "15:04",
    duration: "16 MIN",
    when: "2부 15:04 (16분)",
    desc: "참가자가 도전하고 심판이 판정하는 참여형 코너예요.",
    how: "지금 신청하기",
    applyPoster: asset("images/posters/poster-guinness.jpg"),
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLScjqH_gML_fb62J2mo8t8PncV2_7hlTEnwAy_L0uHAp8PQTgw/viewform?usp=header",
  },
];

export const cast = {
  no: "06",
  label: "CAST",
  title: ["STARRING"],
  kicker: "무대에 오르는 팀과 함께하는 코너",
  teamsHeading: "PERFORMERS",
  teamsKo: "공연 팀 · 카드를 탭하면 곡과 팀원을 볼 수 있어요",
  detailLabel: "곡 · 팀원 보기",
  cornersHeading: "JOIN THE SCENE",
  cornersKo: "참여형 콘텐츠",
};

/* ---------------- 07 VIDEO ---------------- */

export const video = {
  no: "07",
  label: "VIDEO",
  title: ["ENDING CREDITS"],
  kicker: "엔딩 영상 다시보기",
  soonTitle: "COMING SOON",
  soonText: "엔딩 영상은 축제가 끝난 뒤 이곳에 공개됩니다.",
};

/* ---------------- 08 LOCATION ---------------- */

export const location = {
  no: "08",
  label: "LOCATION",
  title: ["ON LOCATION"],
  kicker: "축제가 열리는 곳",
  place: festival.schoolKo,
  venues: [
    { label: schedule.club.name, value: schedule.club.place },
    {
      label: schedule.festival.name,
      value: `${schedule.festival.place} (${schedule.festival.placeDetail})`,
    },
  ],
  parking: festival.parking,
  pending: [
    { label: "DIRECTIONS", value: "오시는 길 상세", sub: SOON },
    { label: "ENTRY", value: "입장 방식", sub: SOON },
  ],
  maps: [
    { label: "네이버지도로 보기", href: links.naverMap },
    { label: "카카오맵으로 보기", href: links.kakaoMap },
  ],
  pendingMap: "링크 준비 중",
};

/* ---------------- 푸터 ---------------- */

export const footer = {
  big: "CJDF 2026",
  verticalLeft: "THANK YOU",
  verticalRight: "FOR WATCHING",
  line: "THE END? — SEE YOU IN THE NEXT SCENE",
  copyright: "© 2026 CHOJI DREAM FESTIVAL",
};
