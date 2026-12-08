import { HtmlValidate } from "html-validate";
import type { RawFinding } from "./types";

// 8.1.1 마크업 오류 방지: 요소의 열고 닫음·중첩 관계·속성 중복·id 중복. 브라우저가 고친 DOM이 아니라 **받은 원본 소스**를 검사한다.
const hv = new HtmlValidate({
  root: true,
  extends: [],
  elements: ["html5"],
  rules: {
    "close-order": "error",
    "no-dup-id": "error",
    "no-dup-attr": "error",
    "element-permitted-content": "error",
    "element-permitted-parent": "error",
  },
});

const LABEL: Record<string, string> = {
  "close-order": "요소를 열고 닫는 순서가 맞지 않거나 닫는 태그가 없습니다",
  "no-dup-id": "id가 중복되었습니다",
  "no-dup-attr": "같은 속성이 한 요소에 중복되었습니다",
  "element-permitted-content": "요소의 중첩 관계가 올바르지 않습니다",
  "element-permitted-parent": "요소의 중첩 관계가 올바르지 않습니다",
};

export async function checkMarkup(source: string): Promise<RawFinding[]> {
  const report = await hv.validateString(source);
  const lines = source.split(/\r?\n/);
  const out: RawFinding[] = [];
  for (const m of report.results[0]?.messages ?? []) {
    const text = lines[m.line - 1]?.trim() ?? "";
    out.push({
      ruleNo: "8.1.1",
      verdict: "위반",
      line: m.line,
      selector: `줄 ${m.line}, 열 ${m.column}`,
      snippet: text.length > 300 ? `${text.slice(0, 300)}…` : text,
      message: `${LABEL[m.ruleId ?? ""] ?? "마크업 오류"}: ${m.message}`,
    });
  }
  return out;
}
