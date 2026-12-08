// 테스트 전용 샘플 점검 데이터. 화면은 server/repo.ts의 실제 저장소를 읽으며 이 파일을 쓰지 않는다.
// 숫자(준수율 등)는 하드코딩하지 않고 항목 결과(RuleResult)에서 lib/verdict.ts로 계산한다.
import { RULES } from "@/lib/kwcag";
import type {
  AllowedEntry,
  Finding,
  ManualCheck,
  Project,
  RuleResult,
  Scan,
  ScanPage,
  UserAccount,
} from "@/lib/types";

type Edit = { fail?: number; manual?: number; pass?: number };

/** 기본은 모든 페이지 준수. edits로 항목별 결과를 덮어쓴다 */
function buildResults(total: number, edits: Record<string, Edit>): RuleResult[] {
  return RULES.map((r) => {
    const e = edits[r.no];
    const fail = e?.fail ?? 0;
    const manual = e?.manual ?? 0;
    const pass = e?.pass ?? Math.max(total - fail - manual, 0);
    return { ruleNo: r.no, fail, manual, pass };
  });
}

// 도구가 판정하지 못한 항목: 수동확인(사람이 확인) 또는 해당없음(해당 요소 없음). 순수 수동 항목은 절대 "준수"로 두지 않는다.
const NOT_JUDGED: Record<string, Edit> = {
  "5.2.1": { manual: 2, pass: 0 },
  "5.3.3": { manual: 4, pass: 0 },
  "5.4.1": { manual: 5, pass: 0 },
  "5.4.2": { pass: 0 },
  "5.4.4": { manual: 2, pass: 0 },
  "6.1.4": { pass: 0 },
  "6.4.4": { pass: 0 },
  "6.5.1": { manual: 2, pass: 0 },
  "6.5.2": { manual: 1, pass: 0 },
  "6.5.4": { pass: 0 },
  "7.3.1": { manual: 3, pass: 0 },
  "7.3.3": { manual: 1, pass: 0 },
  "7.3.4": { manual: 2, pass: 0 },
};

const LATEST_EDITS: Record<string, Edit> = {
  ...NOT_JUDGED,
  "5.1.1": { fail: 12, manual: 3 },
  "5.3.1": { fail: 4, manual: 1 },
  "5.4.3": { fail: 9, manual: 2 },
  "6.1.1": { fail: 3, manual: 2 },
  "6.1.2": { fail: 6, manual: 1 },
  "6.1.3": { fail: 8 },
  "6.4.3": { fail: 5, manual: 2 },
};

export const SCANS: Scan[] = [
  {
    id: "s-20261208",
    projectId: "p1",
    startedAt: "2026-12-08T14:20:00+09:00",
    status: "완료",
    totalPages: 31,
    donePages: 31,
    results: buildResults(31, LATEST_EDITS),
    uncollected: [
      { target: "https://www.haengbok.example/archive/2021-budget.pdf", reason: "HTML 문서 아님 (PDF 파일)" },
      { target: "https://www.haengbok.example/civil/legacy-popup", reason: "응답 시간 초과 (30초)" },
    ],
  },
  {
    id: "s-20261201",
    projectId: "p1",
    startedAt: "2026-12-01T09:45:00+09:00",
    status: "완료",
    totalPages: 29,
    donePages: 29,
    results: buildResults(29, { ...LATEST_EDITS, "6.4.2": { fail: 3 }, "7.3.2": { fail: 2 } }),
    uncollected: [],
  },
  {
    id: "s-20261124",
    projectId: "p1",
    startedAt: "2026-11-24T17:10:00+09:00",
    status: "완료",
    totalPages: 27,
    donePages: 27,
    results: buildResults(27, { ...LATEST_EDITS, "6.4.2": { fail: 3 }, "7.3.2": { fail: 2 }, "8.1.1": { fail: 4 }, "6.4.1": { fail: 27 } }),
    uncollected: [],
  },
  {
    id: "s-folder-1",
    projectId: "p2",
    startedAt: "2026-12-01T10:30:00+09:00",
    status: "완료",
    totalPages: 18,
    donePages: 18,
    results: buildResults(18, { ...LATEST_EDITS, "5.1.1": { fail: 7, manual: 2 }, "5.4.3": { fail: 5, manual: 1 }, "6.4.2": { fail: 2 }, "7.1.1": { fail: 18 } }),
    uncollected: [{ target: "/application/form.php", reason: "점검 대상 아님 (서버에서 실행해야 하는 파일)" }],
  },
  {
    id: "s-running-1",
    projectId: "p3",
    startedAt: "2026-12-08T15:02:00+09:00",
    status: "분석 중",
    totalPages: 31,
    donePages: 12,
    results: [],
    uncollected: [],
  },
  { id: "s-queued-1", projectId: "p4", status: "대기", totalPages: 0, donePages: 0, results: [], uncollected: [] },
];

export const PROJECTS: Project[] = [
  { id: "p1", name: "행복시청 누리집", targetType: "주소", target: "https://www.haengbok.example", latestScanId: "s-20261208" },
  { id: "p2", name: "한마음복지관 정적 누리집 산출물", targetType: "폴더", target: "복지/소식", latestScanId: "s-folder-1" },
  {
    id: "p3",
    name: "서울북부 도서관 통합 예약 및 자료 검색 누리집 개편안",
    targetType: "주소",
    target: "https://library.seoul-north.example/reserve/main",
    latestScanId: "s-running-1",
  },
  { id: "p4", name: "공공데이터 활용 안내 포털", targetType: "주소", target: "https://data.haengbok.example", latestScanId: "s-queued-1" },
];

export const PAGES: ScanPage[] = [
  {
    id: "pg-1",
    target: "https://www.haengbok.example/notice/view?id=482",
    title: "공지사항 상세",
    httpStatus: 200,
    checkedAt: "2026-12-08T14:31:00+09:00",
    source: [
      { line: 212, text: '<main id="content">' },
      { line: 213, text: '  <section class="banner">' },
      { line: 214, text: '    <img src="/images/event.png" width="320" height="180">' },
      { line: 215, text: "  </section>" },
      { line: 216, text: '  <article class="detail">' },
      { line: 246, text: "    <figure>" },
      { line: 247, text: '      <figcaption class="meta">2026년 12월 5일 · 문화체육과</figcaption>' },
      { line: 248, text: '      <img src="/upload/festival_2026_poster_final.jpg" alt="포스터" width="680" height="960">' },
      { line: 249, text: "    </figure>" },
    ],
  },
  { id: "pg-2", target: "https://www.haengbok.example/media/mayor-2026", title: "시장 신년 인사", httpStatus: 200, checkedAt: "2026-12-08T14:33:00+09:00", source: [] },
  { id: "pg-3", target: "https://www.haengbok.example/guide/safety", title: "생활 안전 안내", httpStatus: 200, checkedAt: "2026-12-08T14:34:00+09:00", source: [] },
  { id: "pg-4", target: "https://www.haengbok.example/", title: "행복시청 누리집 첫 화면", httpStatus: 200, checkedAt: "2026-12-08T14:21:00+09:00", source: [] },
  { id: "pg-5", target: "https://www.haengbok.example/civil/apply", title: "민원 신청", httpStatus: 200, checkedAt: "2026-12-08T14:36:00+09:00", source: [] },
];

export const FINDINGS: Finding[] = [
  { id: "f1", ruleNo: "5.1.1", pageId: "pg-1", verdict: "위반", line: 214, selector: "main > section.banner img:nth-child(2)", snippet: '<img src="/images/event.png" width="320" height="180">', message: "alt 속성이 없습니다. 이미지의 의미를 설명하는 대체 텍스트를 추가해 주세요.", markerLabel: "배너 이미지 영역" },
  { id: "f2", ruleNo: "5.1.1", pageId: "pg-1", verdict: "수동확인", line: 248, selector: "main > article.detail figure img", snippet: '<img src="/upload/festival_2026_poster_final.jpg" alt="포스터" width="680" height="960">', message: "대체 텍스트가 제공되었으나(\"포스터\"), 본문 정보와 동일한 내용을 충분히 전달하는지 사람이 확인해야 합니다." },
  { id: "f3", ruleNo: "5.1.1", pageId: "pg-4", verdict: "위반", line: 57, selector: "header .logo img", snippet: '<img src="/images/logo.png" alt="logo.png">', message: "대체 텍스트가 파일명입니다. 이미지의 목적을 설명하는 문장으로 바꿔 주세요." },
  { id: "f4", ruleNo: "5.2.1", pageId: "pg-2", verdict: "수동확인", line: 88, selector: "main video#greeting", snippet: '<video id="greeting" src="/media/greeting.mp4" controls></video>', message: "video 요소에 자막(track) 파일이 없습니다. 영상에 자막·대본·수어가 있는지 확인해 주세요." },
  { id: "f5", ruleNo: "5.2.1", pageId: "pg-3", verdict: "수동확인", line: 131, selector: "main iframe.player", snippet: '<iframe class="player" src="https://video.example/embed/safety"></iframe>', message: "외부 동영상이 삽입되어 있습니다. 해당 영상에 자막이 있는지 확인해 주세요." },
  { id: "f6", ruleNo: "5.3.1", pageId: "pg-5", verdict: "위반", line: 176, selector: "main table.fee", snippet: "<table class=\"fee\"><tr><td>구분</td><td>수수료</td></tr>…</table>", message: "데이터 표에 제목 셀(th)이 없습니다. 제목 행과 제목 열을 th로 표시해 주세요." },
  { id: "f7", ruleNo: "5.3.1", pageId: "pg-1", verdict: "수동확인", line: 301, selector: "main table.layout", snippet: '<table class="layout"><tr><td>…</td></tr></table>', message: "배치용 표로 보이지만 데이터 표인지 판단하기 어렵습니다. 용도를 확인해 주세요." },
  { id: "f8", ruleNo: "5.3.3", pageId: "pg-5", verdict: "수동확인", line: 142, selector: "main form p.guide", snippet: "<p class=\"guide\">오른쪽 버튼을 눌러 신청서를 제출하세요.</p>", message: "위치로 지시하는 문장입니다. 버튼 이름으로 가리키도록 바꿀 수 있는지 확인해 주세요." },
  { id: "f9", ruleNo: "5.4.1", pageId: "pg-4", verdict: "수동확인", line: 233, selector: "main p.lead a", snippet: '<a href="/news">시정 소식</a>', message: "본문 속 링크가 색만으로 구분되는 것으로 보입니다. 밑줄 등 다른 수단이 있는지 확인해 주세요." },
  { id: "f10", ruleNo: "5.4.3", pageId: "pg-1", verdict: "위반", line: 247, selector: "figure > figcaption.meta", snippet: '<figcaption class="meta">2026년 12월 5일 · 문화체육과</figcaption>', message: "글자색 #9AA0A6, 배경색 #FFFFFF의 명도 대비가 2.6:1입니다. 4.5:1 이상으로 높여 주세요." },
  { id: "f11", ruleNo: "5.4.4", pageId: "pg-4", verdict: "수동확인", line: 410, selector: "footer .links, footer .notice", snippet: '<div class="links">…</div><div class="notice">…</div>', message: "이웃한 두 영역의 구분이 약해 보입니다. 테두리·간격으로 구분되는지 확인해 주세요." },
  { id: "f12", ruleNo: "6.1.1", pageId: "pg-5", verdict: "위반", line: 188, selector: "form div.submit", snippet: '<div class="submit" onclick="send()">신청하기</div>', message: "클릭 동작이 있지만 키보드로 초점을 받을 수 없습니다. button 요소를 사용해 주세요." },
  { id: "f13", ruleNo: "6.1.2", pageId: "pg-4", verdict: "위반", line: 64, selector: "nav a.menu", snippet: "a.menu:focus { outline: none; }", message: "초점을 받을 때 표시가 없습니다. 눈에 띄는 초점 표시를 추가해 주세요." },
  { id: "f14", ruleNo: "6.1.3", pageId: "pg-4", verdict: "위반", line: 72, selector: "header button.search", snippet: '<button class="search" style="height:18px">검색</button>', message: "컨트롤 크기가 대각선 약 6.0mm(약 23px)보다 작습니다(권고 기준)." },
  { id: "f15", ruleNo: "6.4.3", pageId: "pg-1", verdict: "위반", line: 322, selector: "ul.news li a", snippet: '<a href="/notice/482/files">더보기</a>', message: "링크 텍스트가 '더보기'뿐이라 목적을 알 수 없습니다. 이동하는 내용을 알 수 있는 문구로 바꿔 주세요." },
  { id: "f16", ruleNo: "6.5.1", pageId: "pg-2", verdict: "수동확인", line: 210, selector: "div.gallery", snippet: "el.addEventListener('touchmove', onSwipe)", message: "쓸기(touchmove) 동작이 있습니다. 버튼 등 단일 포인터로도 조작할 수 있는지 확인해 주세요." },
  { id: "f17", ruleNo: "6.5.2", pageId: "pg-3", verdict: "수동확인", line: 150, selector: "button.vote", snippet: "btn.addEventListener('mousedown', vote)", message: "누르는 순간(mousedown)에만 실행됩니다. 실행 전 취소하거나 되돌릴 수 있는지 확인해 주세요." },
  { id: "f18", ruleNo: "7.3.1", pageId: "pg-5", verdict: "수동확인", line: 165, selector: "form#apply", snippet: '<form id="apply" novalidate>…</form>', message: "입력 오류가 생겼을 때 안내 문구와 정정 방법이 제공되는지 직접 입력해 확인해 주세요." },
  { id: "f19", ruleNo: "7.3.3", pageId: "pg-5", verdict: "수동확인", line: 198, selector: "form#apply .captcha", snippet: '<div class="captcha"><img src="/captcha.png" alt="보안 문자"></div>', message: "캡차가 있습니다. 인지 기능 테스트가 아닌 다른 인증 방법이 있는지 확인해 주세요." },
  { id: "f20", ruleNo: "7.3.4", pageId: "pg-5", verdict: "수동확인", line: 120, selector: "form#apply input[name=address]", snippet: '<input name="address" type="text">', message: "앞 단계에서 입력한 주소를 다시 입력하게 하는지 확인해 주세요." },
];

export const MANUAL_SEED: ManualCheck[] = [
  { ruleNo: "5.3.3", result: "준수", memo: "신청 화면 안내 문구를 버튼 이름으로 바꾸는 것으로 확인함." },
  { ruleNo: "5.4.4", result: "준수", memo: "" },
  { ruleNo: "6.5.1", result: "해당없음", memo: "쓸기 동작이 있는 갤러리에 이전·다음 버튼이 함께 제공됨." },
  { ruleNo: "7.3.3", result: "위반", memo: "캡차 외 다른 인증 수단이 없음. 개발팀에 전달." },
];

export const USERS: UserAccount[] = [
  { loginId: "kimminjun", role: "관리자", createdAt: "2026-11-01T09:00:00+09:00" },
  { loginId: "leeseoyeon", role: "일반", createdAt: "2026-11-15T09:00:00+09:00" },
];

export const ALLOWED_HOSTS: AllowedEntry[] = [
  { value: "localhost:3060", note: "내 프로젝트 개발 서버", createdBy: "김민준", createdAt: "2026-12-01T09:00:00+09:00" },
];

export const ALLOWED_FOLDERS: AllowedEntry[] = [
  { value: "D:\\sites\\welfare-out", note: "복지누리집 정적 산출물", createdBy: "김민준", createdAt: "2026-11-28T09:00:00+09:00" },
  { value: "D:\\sites\\civic-guide", note: "시민참여 안내 페이지", createdBy: "김민준", createdAt: "2026-11-30T09:00:00+09:00" },
];
