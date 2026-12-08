# 웹 접근성 분석 (whatools)

한국형 웹 콘텐츠 접근성 지침 2.2(KWCAG 2.2) 33개 검사항목으로 웹사이트 주소를 점검하는 웹 서비스.

**현재 상태**: 화면 8종 + **점검 엔진**(주소·허용 폴더 점검) 동작. 33개 항목에서 자동 검사와 점검 단서를 수집하며, 반자동·수동 항목은 위반이 없더라도 자동으로 준수 확정하지 않고 수동확인으로 둔다. HTML·CSV·JSON 보고서를 내려받을 수 있다. 저장소는 JSON 파일이며, 로그인·사용자 기능은 두지 않기로 했다. 폴더 서버 단위 테스트·typecheck·lint·build는 통과했고, 공식 Jest·Playwright 단계는 승인 대기다.

- 설계: `docs/설계안 v0.1.md`(검사 규칙), `docs/웹서비스 아키텍처 설계 v0.2.md`, `docs/화면 디자인 의뢰서.md`
- UI 표준 적용 현황: `docs/UI 표준 적용 기록 v0.1.md` (Bloom UI v1.0 — Radix · Vega · Lucide · Pretendard)
- 테스트 보고서: `docs/test_report_vitest.md`
- 점검 시험 결과: `docs/점검 시험 결과 2026-12-08.md`
- 참고 자료: `docs/`(지침서 PDF 2종, K-WAH), `design/`(Stitch 시안)

## 실행 — 서버와 작업기, 두 개를 띄운다

```powershell
npm.cmd install
npm.cmd run build
npm.cmd run start      # 웹 서비스 http://127.0.0.1:3070 (127.0.0.1 로만 열림)
npm.cmd run worker     # 점검 작업기. 꺼져 있으면 점검이 시작되지 않고 화면이 알려 준다
```

개발 중에는 `npm.cmd run dev`(서버)와 `npm.cmd run worker`를 쓴다.

점검 결과·프로젝트·허용 호스트는 `local/data/`에 JSON 파일로 저장된다(`.gitignore` 대상). 환경 변수 `WHATOOLS_DATA`로 위치를 바꿀 수 있다.

## 점검하는 방법

1. 설정 > 점검 허용 호스트에 점검할 **내부망 주소**를 `호스트:포트`로 등록한다(공개 주소는 등록 없이 `https://`만 가능). 내부망·localhost·메타데이터 주소는 기본 차단이다.
2. 프로젝트를 만들고(주소) 점검을 시작한다.
3. 사이트가 다른 서버·포트에서 데이터를 가져오면 그 요청도 허용 호스트에 없으면 막힌다. 결과 화면 맨 위에 막은 요청이 표시된다.

서버 폴더를 점검하려면 설정에서 허용 폴더를 등록하고 프로젝트 대상 종류를 **서버 폴더**로 선택한다. 폴더 점검은 허용한 폴더의 정적 파일만 읽고, 스크립트가 외부 주소를 요청하면 차단한다. 보고서는 점검 결과 화면의 **보고서 내려받기** 메뉴에서 HTML·CSV·JSON 형식으로 받는다.

## 점검

```powershell
npm.cmd run typecheck  # next typegen + tsc
npm.cmd run lint
npm.cmd test           # Vitest (순수 로직·엔진·저장소)
npm.cmd run build
```

## 구조

- `app/` 라우트·API, `features/` 화면+훅, `components/{ui,common,layout}`, `lib/` 공용 순수 로직
- `engine/` 점검 엔진: `inpage/a11y.js`(브라우저 안 규칙·점검 단서), `analyze-page.ts`, `scan.ts`(주소·폴더 크롤), `folder-site.ts`(허용된 폴더의 읽기 전용 로컬 제공), `guard.ts`(SSRF 방어)
- `server/` 저장소(`store.ts`, `repo.ts`)와 API 보조, `scripts/worker.ts` 작업기

## 주의

- Next.js 16은 학습된 지식과 다른 점이 있다(예: 오류 경계가 `reset`이 아니라 `retry`). 코드를 쓰기 전에 `node_modules/next/dist/docs/`를 확인한다. `AGENTS.md`도 참고.
- 이 서비스는 **사용자가 넣은 주소를 서버가 연다.** 변경 API에는 같은 출처 검사만 있고 로그인·권한은 없다(허용 호스트·폴더 설정도 누구나 바꿀 수 있다). 그래서 `127.0.0.1`로만 열어 두었다. 인증을 두기 전에는 외부에 공개하지 않는다.
- 개발 서버와 브라우저 자동 측정을 동시에 돌리면 Windows에서 Turbopack이 `exit code 0xc0000142`로 죽을 수 있다. 라우트를 먼저 하나씩 열어 컴파일한 뒤 측정한다.
- `components/ui/`는 shadcn(Radix · Vega) 코드를 표준에 맞게 일부 고친 것이다. 바꾼 내용은 `docs/UI 표준 적용 기록 v0.1.md` 4장에 있다.
