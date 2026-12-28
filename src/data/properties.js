// image is null while there is no photo: a drawing of the floors takes its place.
// ko and en hold what the visitor reads; localize() picks one of them.
export const properties = [
  {
    id: 1, type: "living", filterTag: "officetel",
    image: "/img/portfolio/living-1.webp",
    status: "completed", completionYear: "2023",
    ko: { title: "부평역 대림 e-시티", location: "인천 부평구 부평동", scale: "1,208실", floors: "지하 6층 · 지상 20층" },
    en: { title: "Daelim e-City Bupyeong Station", location: "Bupyeong-dong, Bupyeong-gu, Incheon", scale: "1,208 units", floors: "B6–20F" },
    lat: 37.490, lng: 126.719,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=1873580302&urlLevel=1&urlX=437894&urlY=1108633",
  },
  {
    id: 2, type: "living",
    image: "/img/portfolio/living-2.webp",
    status: "completed", completionYear: "2024",
    ko: { title: "천안행정타운 센트럴 두산위브", location: "충남 천안시 동남구 청당동", scale: "655세대", floors: "지하 2층 · 지상 33층" },
    en: { title: "Cheonan Administrative Town Central Doosan We've", location: "Cheongdang-dong, Dongnam-gu, Cheonan, Chungcheongnam-do", scale: "655 units", floors: "B2–33F" },
    lat: 36.779, lng: 127.153,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=412129454&urlLevel=5&urlX=535215&urlY=912090",
  },
  {
    id: 3, type: "living",
    image: "/img/portfolio/living-3.webp",
    status: "completed", completionYear: "2009",
    ko: { title: "용화마을 신도브래뉴", location: "충남 아산시 용화동", scale: "940세대", floors: "지하 1층 · 지상 31층" },
    en: { title: "Yonghwa Maeul Shindo Branew", location: "Yonghwa-dong, Asan, Chungcheongnam-do", scale: "940 units", floors: "B1–31F" },
    lat: 36.7726, lng: 127.01252,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=11113991&urlLevel=3&urlX=502831&urlY=909448",
  },
  {
    id: 4, type: "living",
    image: "/img/portfolio/living-4.webp",
    status: "completed", completionYear: "2007",
    ko: { title: "청당 벽산 블루밍", location: "충남 천안시 동남구 청당동", scale: "1,647세대", floors: "지하 2층 · 지상 15층" },
    en: { title: "Cheongdang Byucksan Blooming", location: "Cheongdang-dong, Dongnam-gu, Cheonan, Chungcheongnam-do", scale: "1,647 units", floors: "B2–15F" },
    lat: 36.779, lng: 127.156,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=11231379&urlLevel=4&urlX=535002&urlY=911647",
  },
  {
    id: 5, type: "living",
    image: "/img/portfolio/living-5.webp",
    status: "completed", completionYear: "2005",
    ko: { title: "일산 가좌 벽산 블루밍", location: "경기 고양시 일산서구 가좌동", scale: "1,086세대", floors: "지하 2층 · 지상 20층" },
    en: { title: "Ilsan Gajwa Byucksan Blooming", location: "Gajwa-dong, Ilsanseo-gu, Goyang, Gyeonggi-do", scale: "1,086 units", floors: "B2–20F" },
    lat: 37.6896, lng: 126.72289,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=11072400&urlLevel=2&urlX=438856&urlY=1163951",
  },
  {
    id: 6, type: "living",
    image: "/img/portfolio/living-6.webp",
    status: "completed", completionYear: "2002",
    ko: { title: "일산 대화 GS자이", location: "경기 고양시 일산서구 대화동", scale: "329세대", floors: "지하 2층 · 지상 16층" },
    en: { title: "Ilsan Daehwa GS Xi", location: "Daehwa-dong, Ilsanseo-gu, Goyang, Gyeonggi-do", scale: "329 units", floors: "B2–16F" },
    lat: 37.670, lng: 126.7287,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=11540449&urlLevel=1&urlX=440226&urlY=1158466",
  },
  {
    id: 7, type: "living",
    image: "/img/portfolio/living-7.webp",
    status: "completed", completionYear: "1998",
    ko: { title: "신반포 청구 아파트", location: "서울 서초구 잠원동", scale: "347세대", floors: "지하 1층 · 지상 18층" },
    en: { title: "Sinbanpo Cheonggu Apartments", location: "Jamwon-dong, Seocho-gu, Seoul", scale: "347 units", floors: "B1–18F" },
    lat: 37.5142, lng: 127.00845,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=11159136&urlLevel=2&urlX=501866&urlY=1115183",
  },
  {
    id: 8, type: "living",
    image: "/img/portfolio/living-8.webp",
    status: "completed", completionYear: "1999",
    ko: { title: "염창 금호 타운 아파트", location: "서울 강서구 염창동", scale: "125세대", floors: "지하 1층 · 지상 19층" },
    en: { title: "Yeomchang Kumho Town Apartments", location: "Yeomchang-dong, Gangseo-gu, Seoul", scale: "125 units", floors: "B1–19F" },
    lat: 37.5514, lng: 126.8742,
    url: "https://kko.to/Jllj2PQNor",
  },
  {
    id: 9, type: "commercial", filterTag: "officetel",
    image: "/img/portfolio/commercial-1.webp",
    status: "completed", completionYear: "2012",
    ko: { title: "광교 상현역 킴앤코 시티하임 I", location: "경기 용인시 수지구 상현동", scale: "오피스텔 41실", floors: "지하 3층 · 지상 9층" },
    en: { title: "Kim & Co Cityheim I, Gwanggyo Sanghyeon Station", location: "Sanghyeon-dong, Suji-gu, Yongin, Gyeonggi-do", scale: "41 officetel units", floors: "B3–9F" },
    lat: 37.2981441104908, lng: 127.069888507164,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=18995819&urlLevel=1&urlX=515491&urlY=1055256",
  },
  {
    id: 10, type: "commercial", filterTag: "officetel",
    image: "/img/portfolio/commercial-2.webp",
    status: "completed", completionYear: "2015",
    ko: { title: "광교 경기대역 킴앤코 시티하임 II", location: "경기 수원시 영통구 이의동", scale: "오피스텔 100실", floors: "지하 5층 · 지상 9층" },
    en: { title: "Kim & Co Cityheim II, Gwanggyo Kyonggi Univ. Station", location: "Iui-dong, Yeongtong-gu, Suwon, Gyeonggi-do", scale: "100 officetel units", floors: "B5–9F" },
    lat: 37.2999363591715, lng: 127.044308069371,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&itemId=26589235&urlLevel=1&urlX=509863&urlY=1055760",
  },
  {
    id: 11, type: "commercial",
    image: "/img/portfolio/commercial-3.webp",
    status: "completed", completionYear: "2017",
    ko: { title: "광교 K-tower", location: "경기 수원시 영통구 이의동", scale: "근린생활시설 29호실", floors: "지하 1층 · 지상 5층" },
    en: { title: "Gwanggyo K-Tower", location: "Iui-dong, Yeongtong-gu, Suwon, Gyeonggi-do", scale: "29 retail units", floors: "B1–5F" },
    lat: 37.2992306061982, lng: 127.042759297239,
    url: "https://map.kakao.com/?map_type=TYPE_MAP&map_attribute=ROADVIEW&q=%EA%B2%BD%EA%B8%B0+%EC%88%98%EC%9B%90%EC%8B%9C+%EC%98%81%ED%86%B5%EA%B5%AC+%EB%8C%80%ED%95%993%EB%A1%9C+1&urlLevel=2&urlX=509564&urlY=1055558",
  },
  {
    id: 12, type: "commercial",
    image: null,
    status: "inProgress",
    ko: { title: "검단 The K-tower", location: "인천 검단구 당하동", scale: "212호실", floors: "지하 4층 · 지상 11층", usage: "업무시설·근린생활시설" },
    en: { title: "The K-Tower Geomdan", location: "Dangha-dong, Geomdan-gu, Incheon", scale: "212 units", floors: "B4–11F", usage: "Office and retail" },
    lat: 37.591567, lng: 126.711108,
    url: "https://map.kakao.com/?q=%EC%9D%B8%EC%B2%9C+%EC%84%9C%EA%B5%AC+%EB%8B%B9%ED%95%98%EB%8F%99+1237&urlLevel=3",
  },
  {
    id: 13, type: "commercial",
    image: "/img/portfolio/commercial-5.webp",
    status: "inProgress",
    ko: { title: "검단 The K-tower 주차", location: "인천 검단구 당하동", scale: "주차 136면, 상가 19호실", floors: "지하 1층 · 지상 5층", usage: "주차장·근린생활시설" },
    en: { title: "The K-Tower Geomdan Parking", location: "Dangha-dong, Geomdan-gu, Incheon", scale: "136 parking spaces and 19 retail units", floors: "B1–5F", usage: "Parking and retail" },
    lat: 37.589438, lng: 126.708078,
    url: "https://map.kakao.com/?q=%EC%9D%B8%EC%B2%9C+%EC%84%9C%EA%B5%AC+%EB%8B%B9%ED%95%98%EB%8F%99+1250&urlLevel=3",
  },
];

export const localize = (property, lang) => ({
  ...property,
  ...(lang === "en" ? property.en : property.ko),
});

// Map pins: dark for finished projects, gold for the ones in progress.
const createPin = (color, dot) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40"><path d="M16 1C7.7 1 1 7.7 1 16c0 10.5 15 23 15 23s15-12.5 15-23C31 7.7 24.3 1 16 1Z" fill="${color}" stroke="#fff" stroke-width="1.5"/><circle cx="16" cy="16" r="5" fill="${dot}"/></svg>`
  )}`;

export const pins = {
  completed: createPin("#0a0a0a", "#e5c158"),
  inProgress: createPin("#d4af37", "#0a0a0a"),
};
