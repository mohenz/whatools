export type Verdict = "준수" | "위반" | "수동확인" | "해당없음";
export type RuleMode = "자동" | "반자동" | "수동";
export type TargetType = "주소" | "폴더";
export type ScanStatus = "대기" | "수집 중" | "분석 중" | "완료" | "실패" | "취소";
export type Role = "관리자" | "일반";

export type RuleNo = string; // 예: "5.1.1"

export interface Rule {
  no: RuleNo;
  name: string;
  guideline: string; // 지침 이름 (예: 대체 텍스트)
  principle: 5 | 6 | 7 | 8;
  mode: RuleMode;
  statement: string; // 지침서 검사항목 문구
  howTo: string; // 이 항목은 무엇을 확인하나요
  advisory?: boolean; // 지침이 "바람직하다"로 권고하는 기준(예: 컨트롤 크기 6.0mm)
}

/** 한 점검에서 한 검사항목의 페이지 수 집계 */
export interface RuleResult {
  ruleNo: RuleNo;
  fail: number;
  manual: number;
  pass: number;
}

export interface Project {
  id: string;
  name: string;
  targetType: TargetType;
  target: string; // 주소 또는 허용 폴더 기준 상대 경로(서버 절대 경로는 보이지 않는다)
  latestScanId?: string;
}

export interface Scan {
  id: string;
  projectId: string;
  startedAt?: string; // ISO. 대기 중이면 아직 없다
  status: ScanStatus;
  totalPages: number;
  donePages: number;
  results: RuleResult[];
  uncollected: { target: string; reason: string }[];
  error?: string; // 실패 원인(사용자에게 보여 줄 한국어 문구)
  heartbeatAt?: string; // 작업기가 마지막으로 살아 있음을 알린 시각(ISO)
  blocked?: { host: string; count: number }[]; // 점검 중 허용되지 않아 막은 요청(호스트:포트별 횟수)
}

export interface Finding {
  id: string;
  ruleNo: RuleNo;
  pageId: string;
  verdict: "위반" | "수동확인";
  line: number;
  selector: string;
  snippet: string;
  message: string;
  markerLabel?: string;
  box?: { x: number; y: number; w: number; h: number }; // 전체 페이지 기준 px(스크린샷 표시용)
}

export interface ScanPage {
  id: string;
  target: string; // 주소 또는 파일 상대 경로
  title: string;
  httpStatus: number;
  checkedAt: string;
  source: { line: number; text: string }[];
  shot?: { w: number; h: number }; // 저장된 스크린샷의 크기(px). 없으면 스크린샷 없음
}

export interface ManualCheck {
  ruleNo: RuleNo;
  result: "준수" | "위반" | "해당없음" | "미확인";
  memo: string;
}

export interface UserAccount {
  loginId: string;
  role: Role;
  createdAt: string;
}

export interface AllowedEntry {
  value: string; // 호스트 또는 폴더 경로
  note: string;
  createdBy: string;
  createdAt: string;
}
