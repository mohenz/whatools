# 테스트 보고서 — 2단계 Jest

작성: 2026-12-09 / 거버넌스 13.1·13.2 기준 / 대상: `D:\workspace\whatools` / 승인: Vitest 1단계 후 사용자 승인

## 1. 테스트 결과

| 항목 | 결과 |
|---|---|
| 러너 | Jest 30.5.2 + Babel 7.29.17, `npm.cmd run test:jest` |
| 테스트 파일 | **17개 통과 / 17개** |
| 테스트 | **162건 통과 / 162건, 실패 0** |
| 타입 검사 | `npm.cmd run typecheck` 통과 |
| 린트 | `npm.cmd run lint` 통과 |
| 프로덕션 빌드 | `npm.cmd run build` 통과 (Next.js 16.4.6, 라우트 22개). 기존 `server/store.ts` 동적 파일 경로 추적 경고 1건 |
| 테스트 범위 | Vitest에서 쓰는 동일한 17개 테스트 파일을 Jest로 교차 실행. TS 변환은 Babel, `@/` 별칭과 기존 `vitest` import는 Jest 설정의 모듈 매핑으로 처리 |

## 2. 결함 사항 (Defects)

| 번호 | 현상 | 원인 |
|---|---|---|
| J1 | 첫 Jest 실행에서 17개 스위트가 모두 시작되지 않음 | 설치된 Babel 8에서 `@babel/preset-typescript`의 `allowDeclareFields` 옵션이 제거됐지만 설정에 남아 있었음 |
| J2 | 설정 수정 후 첫 재실행이 테스트를 찾지 못함 | Jest의 `testMatch` 경로 패턴이 Windows 경로에서 매칭되지 않음 |

## 3. 결함 조치 사항

| 번호 | 조치 | 상태 |
|---|---|---|
| J1 | Babel 설정에서 제거된 옵션을 삭제 | 해결. 후속 Jest 전체 실행 통과 |
| J2 | 테스트 경로를 `<rootDir>/**/*.test.ts`로 단순화 | 해결. 17개 파일 모두 발견·실행 |
| J3 | Jest 설정이 루트 Babel 설정 파일을 만들어 Next.js 빌드에서 `.cjs` Babel 설정을 거부 | Jest 변환 옵션을 `jest.config.cjs`에 한정하고 전역 Babel 설정 파일 제거. Jest 162건과 프로덕션 빌드 재실행 통과 |

## 4. 설정 변경

- `jest.config.cjs`: Node 환경, TS 테스트 검색, Babel 변환, `@/` 별칭 및 기존 `vitest` import 호환 매핑.
- `babel.config.cjs`: 현재 Node용 Babel 환경·TypeScript 변환 설정.
- `scripts/jest-vitest-shim.cjs`: 테스트 파일을 수정하지 않도록 Jest 전역 API를 기존 테스트 import에 연결.
- `package.json` 및 `package-lock.json`: Jest 실행 스크립트와 Jest/Babel 개발 의존성.

## 5. 부가 관찰

의존성 설치 과정에서 npm audit이 **중간 심각도 취약점 18건**을 보고했다. 이번 Jest 단계에서는 의존성 자동 수정이나 버전 강제 변경을 하지 않았다. 이 보고는 테스트 통과와 별개이며, 취약점 상세 및 영향 범위는 아직 분류하지 않았다.

## 6. 승인 요청

Jest 2단계 통과 후 사용자의 GitHub 배포 지시에 따라 Playwright E2E도 수행했다. 결과는 `docs/test_report_playwright.md`에 별도 기록했다.
