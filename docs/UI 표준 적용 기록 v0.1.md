# UI 표준 적용 기록 v0.1

작성: 2026-12-08 / 대상: `D:\workspace\whatools` 웹 앱 UI (백엔드 없음, 목업 데이터)

## 1. 기준과 방법

- 기준 문서: `project_control/design/bloom_ui_design_standard.md`(Bloom UI v1.0, **최종 권위**), `bloom_ui_design_process.md`(적용·검증 절차).
- 시안: `design/`(Stitch 내보내기)는 **참고 자료**로만 썼다. 시안과 표준이 다른 곳은 표준을 따랐다(3장).
- 구성 방법: shadcn 공식 CLI 4.24.1로 표준 설정을 그대로 초기화했다. `shadcn init -b radix -p b1Z5bafYG`(프리셋 코드는 `shadcn` 소스의 `encodePreset`으로 표준 2장 JSON에서 계산: base radix · style vega · baseColor neutral · theme blue · chartColor blue · iconLibrary lucide · radius medium · menuAccent subtle · menuColor default). `components.json`의 style은 `radix-vega`.

## 2. 표준 항목별 적용 현황

| 장 | 요구 | 상태 | 근거·비고 |
|---|---|---|---|
| 2 구성 | Radix UI | 적용 | `radix-ui` 패키지, 복합 UI(Dialog·AlertDialog·Select·Tabs·Accordion·Collapsible·ToggleGroup·DropdownMenu·RadioGroup·Checkbox·Progress)는 모두 shadcn(Radix) 컴포넌트 |
| 2 | Vega | 적용 | `components.json` `radix-vega`. 다른 스타일 혼용 없음 |
| 2 | Lucide만 | 적용 | `lucide-react`만 사용. 크기 기본 16px, 선 굵기 2(기본값) |
| 2 | Pretendard Variable | 적용 | `next/font/local`로 `pretendard` 패키지의 `PretendardVariable.woff2` 로드. 글꼴 목록 `Pretendard Variable → Pretendard → Noto Sans KR → Apple SD Gothic Neo → Malgun Gothic` |
| 2 | JetBrains Mono / D2Coding | 적용 | `@fontsource-variable/jetbrains-mono`, 글꼴 목록 `JetBrains Mono Variable → JetBrains Mono → D2Coding → monospace` |
| 2 | Neutral + Blue, 반경 0.625rem | 적용 | CLI가 생성한 oklch 값. 일부 보강은 4장 |
| 2 | Light + Dark | 적용 | `next-themes`(shadcn의 sonner 의존성)로 `class`와 `data-theme` 속성을 함께 설정. 시스템 설정 따라감, 저장 키 `whatools-theme` |
| 3 | 기반 혼합 금지 | 적용 | 단, 토스트는 shadcn 레지스트리의 `sonner`(Radix 아님)다. 표준 3.1은 UI **기반** 혼합을 금지하는 것이고 토스트는 shadcn 기본 구성이다 |
| 4 | compact 밀도 | 미사용 | 결과 표도 Vega 기본 밀도. 표 행 높이는 링크 조작 영역(36/44px)이 정한다 |
| 4 | 그림자·투명·그라데이션 | 대체로 준수 | 직접 추가한 것은 없음. Vega 기본값(outline 버튼 `shadow-xs`, 오버레이 `backdrop-blur-xs`)은 upstream 그대로(Bloom 15장 "upstream 자동 반영 금지, 검토 후") |
| 5 | 한국어 | 적용 | 모든 사용자 노출 문구·`aria-label`·`sr-only` 한국어. shadcn 기본 영문(`Close`, `More`, `Previous`, `Go to next page`, 토스트 영역 이름)을 한국어로 바꿈. 영어는 HTML·CSV·JSON·HTTP·KWCAG 등 기술 약어뿐 |
| 5.2 | 한국형 예시 데이터 | 적용 | 김민준, 행복시청 누리집, 2026년 12월 8일 등 |
| 5.3 | 구체적 버튼 문구, `…` | 적용 | `프로젝트 생성`, `점검 시작`, `저장 중…`, `로그인 중…`, `불러오는 중…`. 모호한 `확인`·`계속`은 쓰지 않음 |
| 6 | 타이포그래피 | 대체로 준수 | `word-break: keep-all`, body 16px/1.6/-0.01em, `tabular-nums`, 화면 제목 24/34 700, 섹션 제목 20/30 600. **미보정**: 업무 UI·표 14/22(Tailwind `text-sm`은 줄 높이 20px) |
| 6 | 12px 미만 금지 | 준수 | 렌더링 측정 12px 미만 글자 0건 |
| 7.1 | 조작 영역 36/44·40/48·40/44 | 적용 | Button·Input·Select·Toggle·Tabs를 `h-11 md:h-9`, 주요 버튼 `h-12 md:h-10`, 아이콘 `size-11 md:size-10`. 표준에 없는 `xs`·`sm` 크기 제거. 체크박스·라디오는 라벨 전체가 44/40px. 렌더링 측정 기준 미달 0건 |
| 7.2 | 레이아웃 | 적용 | 모바일 좌우 여백 16px, 읽기 영역 `max-w-3xl`, 긴 이름 줄바꿈·줄임(`min-w-0`, `truncate`, `break-all`), Flex·Grid 우선 |
| 8 | 의미 토큰만 | 적용 | `validate-tokens.cjs`(절차서 3-1) 실제 UI 하드코딩 0건(2건은 목업 문구 속 값). 토큰 보강은 4장 |
| 8 | 상태는 색만으로 구분 금지 | 적용 | 판정·상태 배지는 아이콘+글자+색, 위반 줄·스크린샷 위치는 번호·아이콘·테두리 |
| 9 | 아이콘 전용 버튼 `aria-label` | 적용 | 테마 전환, 비밀번호 표시, 이전·다음 페이지 모두 한국어. 장식 아이콘 `aria-hidden`. 삭제·경고를 아이콘만으로 표현하지 않음 |
| 10.1 | primary 하나, Link 구분, 중복 실행 방지 | 적용 | 한 영역에 `size="lg"` 기본 버튼 하나, 이동은 `asChild` Link, 제출 중 비활성 |
| 10.2 | 폼 | 적용 | 모든 입력에 보이는 Label, 의미 있는 `name`·`type`·`inputmode`·`autocomplete`, 오류는 필드 아래+해결 방법, 제출 실패 시 첫 오류 필드 포커스(접힌 상세 옵션은 펼친 뒤), 아이디·주소에 맞춤법 검사 끔, 붙여넣기 차단 없음 |
| 10.3 | 파괴적 작업 확인 | 적용 | 프로젝트·사용자·허용 호스트/폴더 삭제, 점검 취소는 AlertDialog. 확인 버튼에 실제 행동(`프로젝트 삭제`) |
| 10.4 | 표·목록 | 적용 | 숫자 우측 정렬, 50개 초과 페이지네이션(`Pager`), 검색·필터·탭·페이지 URL 동기화, 한국어 Empty State |
| 10.5 | 상태·알림 | 적용 | 한국어 Badge, 토스트·저장 상태·진행 문구 `aria-live="polite"` |
| 11 | 접근성 | 적용 | `button`/`a` 구분, 클릭 가능한 `div` 없음, 전역 초점 외곽선, 제목 h1→h2→h3 순서, 본문 바로가기, `prefers-reduced-motion`, 확대 차단 없음, `Intl`+`ko-KR`(`lib/format.ts`) |
| 12 | 모션 | 적용 | `transition-all` 5곳을 속성 명시로 교체. Vega 기본 지속시간(100~200ms) 유지 |
| 13 | 반응형 | 적용 | 모바일 우선, 표→카드(프로젝트 목록·점검 결과·설정). 코드·소스만 가로 스크롤. 호버 의존 없음 |
| 13 | Safe Area | **미적용** | 전체 화면 고정 UI가 없어 영향이 작지만 `env(safe-area-inset-*)`는 반영하지 않았다 |
| 14 | 체크리스트 | 아래 5장 | |
| 15 | 예외 기록 | 4장 | |

## 3. 시안(Stitch)과 달라진 점 — 시안 검토에서 지적한 항목의 처리

| 시안의 문제 | 처리 |
|---|---|
| Material식 토큰 이름(`surface`, `on-surface`)과 보랏빛 팔레트(`#FAF8FF`) | Bloom 의미 토큰(`background`, `foreground`, `card`, `muted`, `primary`…)과 Neutral+Blue로 구현 |
| Noto Sans KR만 사용 | Pretendard Variable 우선, Noto Sans KR은 대체 |
| 경계선 대비 1.6~2.0:1인데 "3:1 충족"이라 서술 | 입력 경계 `--input`을 3:1 이상으로 보강(4장) |
| SC-03·05~08에 초점 스타일 정의 없음 | 모든 화면에 전역 초점 외곽선 |
| 32px·36px 버튼 | 모든 버튼·입력 36/44px 이상 |
| 상태 변형 누락(로딩·오류·점검 전·실패·취소·필드 오류·SC-08 대화상자) | 추가: 로딩 Skeleton, 오류 화면, 404 화면, 점검 전 빈 상태, 실패·취소 알림, 폼 필드 오류, 사용자 추가·삭제·비밀번호 재설정·허용 항목 삭제 대화상자, 로그인 잠금 문구 |
| "프로젝트 만들기" 화면에 삭제 버튼 | 수정 화면에만 두고 폼과 분리된 별도 영역 |
| 상단 바 `로그아웃`이 SC-02·04에만 | 모든 화면의 사용자 메뉴에 동일하게 제공 |
| 원칙 묶음 번호 1~4(지침서는 5~8) | `5. 인식의 용이성` … `8. 견고성` |
| 5.3.2 이름 "콘텐츠의 선형화" | 지침서 이름 "콘텐츠의 선형구조". 33개 모두 `lib/kwcag.ts`에서 지침서 표대로 |
| 순수 수동 항목이 "준수 31쪽" | 도구가 판단할 수 없으므로 `수동확인`/`해당없음`만 허용. 테스트로 고정 |
| 방식 배지 예시 7건이 설계서 분류와 다름, `권고`가 6.4.4·7.2.2·7.3.4에도 | 방식은 규칙 정의에서, `권고`는 6.1.3(대각선 6.0mm 권고)에만 |
| 요약 숫자 하드코딩(준수율 72%) | 항목 결과에서 계산(준수 13 / 판정 20 = 65%) |
| 정적 HTML·CDN(Tailwind, `lucide@latest`) | 빌드 의존성으로 고정 버전 사용 |
| Radix 미사용(시안은 직접 만든 토글) | Radix 기반 컴포넌트로 대체. 탭 방향키·Esc·포커스 가두기는 Radix가 처리 |

## 4. 표준 보강·예외 기록 (Bloom 15장: 사유·영향·종료 조건)

| 항목 | 내용 | 사유 | 영향 | 종료 조건 |
|---|---|---|---|---|
| `--muted-foreground` 라이트 | `oklch(0.556 0 0)` → `0.5 0 0` | 표준값은 `muted` 배경 위 글자 대비가 4.5:1에 못 미침(KWCAG 5.4.3) | 보조 글자가 약간 진해짐 | 표준 토큰 개정 시 |
| `--destructive` 라이트 | `oklch(0.577 0.245 27.325)` → `0.5 0.22 27` | 연한 배경 위 글자 대비 4.5:1 미달 | 위반 배지·오류 문구가 약간 진해짐 | 표준 토큰 개정 시 |
| `--input` 라이트·다크 | 라이트 `0.922` → `0.6`, 다크 `15% 투명` → `oklch(0.58 0 0)` | 입력창 경계가 배경과 1.2:1이라 보이지 않음. 3:1 이상 확보 | 입력·선택 컨트롤 테두리가 또렷해짐 | 표준에 입력 경계 대비 기준이 들어오면 그 값으로 |
| 추가 토큰 | `--destructive-foreground`, `--success`, `--warning`, `--info`(+`-foreground`) | Bloom 8장 토큰 목록에는 있으나 shadcn 프리셋에는 없음 | 상태 배지(준수·위반·수동확인·권고) | — (표준 목록 이행) |
| 전역 초점 외곽선 | 레이어 밖에서 `:focus-visible { outline: 2px solid var(--foreground); outline-offset: 2px }` | Vega의 `ring/50` 초점 링은 대비가 낮아 KWCAG 6.1.2(초점 시각 구분)에 불충분 | 모든 조작 요소에 2px 외곽선이 추가로 보임 | Vega 초점 링 대비가 개선되면 |
| `link` 버튼 변형 색 | `text-primary` → `text-foreground` + 밑줄 | 다크 테마에서 `primary` 글자 대비가 4.5:1 미달 | 링크가 밑줄 있는 본문색 | 다크 `primary` 토큰이 글자로 쓸 수 있게 개정되면 |
| 크기 확대·변형 제거 | Button `xs`·`sm`·`icon-xs`·`icon-sm` 제거, 기본 높이 확대, Input·Select·Tabs·Toggle·메뉴 항목 모바일 44px | 표준 7.1(36/44, 40/44) 이행. 표준 14장 "변형을 임의로 추가하지 않았는가" | — | — (예외 아님, 표준 이행) |
| Badge 의미 변형 | `success`·`warning`·`info` 추가 | 표준 8장 의미 토큰의 상태 표현. 표준 10.5(상태 Badge) | 배지 4종 | — |
| `transition-all` 제거 | 5개 컴포넌트에서 속성 명시로 교체 | 표준 12장 | 전환 대상 속성만 애니메이션 | — |
| shadcn 별칭 오류 수정 | 설치된 컴포넌트의 `from "cn"` → `@/lib/utils` | 레지스트리 별칭이 풀리지 않음 | 없음 | CLI가 수정되면 |
| ESLint 제외 | `components/ui/**` | upstream 코드를 그대로 둔다(Bloom 15장) | 이 폴더는 린트 대상 아님(수정한 부분은 위 표에 기록) | — |

## 5. Bloom 14장 체크리스트

### 현지화
- [x] 모든 사용자 노출 UI가 한국어인가? — 예(기술 약어 제외)
- [x] 영어 placeholder·미번역 상태 코드가 없는가? — 예
- [x] 이름·전화번호·주소·통화·날짜가 한국형 예시인가? — 예(전화번호·통화는 화면에 없음)
- [x] 날짜·숫자·통화에 `Intl`과 `ko-KR`을 쓰는가? — 예

### 일관성
- [x] Radix UI, Vega, Lucide 조합을 유지하는가? — 예
- [x] 의미 기반 색상 토큰만 쓰는가? — 예(하드코딩 검사 0건)
- [x] 버튼·입력·Dialog·Badge 변형을 임의로 추가하지 않았는가? — Badge에 의미 변형 3개 추가(4장), 나머지는 제거만 함
- [x] 4px 간격 체계와 타이포그래피 체계를 따르는가? — 간격은 Tailwind 4px 단위를 쓰되 Vega 내부의 10px·6px 값은 upstream 그대로. 타이포그래피는 6장 표의 "미보정" 1건

### 접근성
- [x] 모든 입력에 Label이 있는가? — 예
- [x] 아이콘 버튼에 한국어 `aria-label`이 있는가? — 예
- [x] 키보드 포커스가 명확하게 보이는가? — 예(Tab 이동 전수 측정에서 표시 없는 요소 0건)
- [x] 색상 이외의 상태 식별 수단이 있는가? — 예
- [x] 오류 메시지에 수정 방법이 포함되는가? — 예
- [x] 파괴적 작업에 확인 또는 실행 취소가 있는가? — 예

### 반응형과 콘텐츠
- [x] 모바일 조작 영역이 최소 44px인가? — 예(측정 0건 미달)
- [x] 긴 한국어 텍스트와 빈 데이터 상태를 처리하는가? — 예
- [x] 표와 목록이 작은 화면에서도 사용할 수 있는가? — 예(카드 목록)
- [x] 불필요한 홍보 문구와 반복 도움말이 없는가? — 예

## 6. 하지 않은 것과 알려진 한계

1. **(2026-12-08 갱신)** 점검 엔진·저장(JSON 파일)·허용 호스트·수동 점검 저장은 **실제로 동작**한다. 아직 목업인 것: 로그인·사용자 계정(`lib/mock/auth.ts`, `session.ts`), 보고서 내려받기(토스트만), 폴더 점검. 코드에 `ponytail:`로 표시했다.
2. 점검 시작·진행·취소는 서버 API와 작업기로 연결됐다(3초마다 상태를 읽음).
3. 수동 점검 결과는 서버에 저장되지만 점검 결과 요약에는 반영되지 않는다(요약은 도구 판정 기준). 반영 여부는 결정이 필요하다.
4. 사용자 결정 4건은 **권고안대로 구현**했다(미결): 사용자 구역 포함, 허용 호스트 기본 차단 안내, 사설 주소 검사, "허락받은 사이트" 확인 체크박스(필수).
5. 폴더 옵션 `시작 방법`(링크 따라가기 / 폴더 안 파일 모두)은 사용자 요청이 아니라 설계 중 추가한 것이다. 필요 없으면 제거한다.
6. 업무 UI·표 줄 높이 22px, Safe Area는 미적용이다(2장).
7. 개발 서버에서 `next-themes`가 404 화면에 React 19 경고("script tag")를 낸다. 프로덕션 빌드에서는 나오지 않았다.
8. NVDA·VoiceOver 등 실제 보조기술과 실기기 시험은 하지 않았다. 측정은 Chrome 헤드리스(1280·390px) 기준이다.
9. 거버넌스 13조 3단계 중 **Vitest만** 공식 단계로 수행했다(`docs/test_report_vitest.md`). Jest와 Playwright 공식 단계는 승인 후 진행한다. Playwright로 한 동작 시험 36건은 개발 중 탐색 시험이다.

## pmotools 디자인 적용 (2026-12-08)

사용자 지시: "UI를 pmotools의 디자인과 shadcn-ui를 기준으로". Bloom 표준의 접근성 보강값(대비·크기·초점)은 유지하고 모양만 pmotools 쪽으로 맞췄다.

| 항목 | pmotools 기준 | 적용 |
|---|---|---|
| 주 색 | 무채색(라이트 검정, 다크 흰색) | `--primary` 변경 (파랑 → 무채색) |
| 모서리 | `--radius` 0.5rem | 0.625rem → 0.5rem, 카드 `rounded-lg` |
| 카드 | 흰 면 + 얇은 테두리 + `shadow-xs` | 카드 전부 `shadow-xs` 추가 |
| 쪽 배경 | 연한 회색(`--muted`), 카드는 흰색 | `(app)` 레이아웃 배경 `bg-muted` |
| 탐색 | 어두운 왼쪽 사이드바 200px, 활성 항목 반투명 흰 면 | 상단 헤더를 사이드바로 교체(모바일은 상단 막대) |
| 구성 | 컴포넌트는 shadcn 유지 | 변경 없음 |

미적용: pmotools의 파스텔 `-bg` 색조 토큰, 사이드바 접기, 지구 화면 상단 `topbar`(화면 제목은 지금처럼 본문 안에 둠).

전 화면(목록·점검 결과·항목 상세·수동 점검·프로젝트 만들기·설정·로그인) 라이트/다크 캡처 확인. 보정 2건: 로그인 화면 배경을 회색으로 통일, 설정 표의 작업 버튼 사이 간격 8px 확보(`DataRows` 작업 칸).

## 페이징 (pmotools 표준 적용, 2026-12-08)

기준: pmotools "표준 페이징"(`docs/작업기록_20261012_…표준페이징_구현.md`) + Bloom 10.4(URL 동기화).

| 규칙 | 적용 |
|---|---|
| 표시 개수 20/40/60/80/100/전체, 기본 20 | `lib/list.ts` `PAGE_SIZES`, 허용 목록 밖 값은 20으로 보정(`parsePageSize`) |
| 개수는 고른 뒤 [적용] | 선택만으로 화면이 바뀌지 않게(KWCAG 7.2.1) |
| 이전/다음 + 번호 최대 10개, 현재 쪽 `aria-current="page"` | `pageWindow`, `components/common/pager.tsx` |
| 요약 "총 N건 · p / P 페이지", 자료가 1건 이상이면 항상 표시 | 한 쪽뿐이면 이전·다음·번호만 숨김 |
| 개수 변경·검색 시 1쪽으로, 범위 밖 쪽은 마지막 쪽으로 | `paginate` |
| 주소 동기화 | 프로젝트 목록 `?page=&pageSize=`(기본값이면 생략). 항목 상세는 화면 상태만 |

## 설정의 사용자 기능 제거 (2026-12-08)

사용자 지시로 설정의 "사용자" 탭(목록·추가·비밀번호 재설정·삭제)과 관련 코드(`UsersPanel`, `AddUserDialog`, `validateNewUser`, `listUsers`, `UserAccount`, 시험용 `USERS`)를 지웠다. 설정은 점검 허용 호스트·폴더 두 탭이며 첫 탭은 호스트(`?tab=folders`만 주소에 붙음). 로그인 화면·고정 관리자 세션은 그대로다. 이전 문서(의뢰서 7장, 아키텍처 v0.2의 `users` 표)의 사용자 관리 서술은 더 이상 구현과 맞지 않는다.

## 로그인·세션 제거 (2026-12-08)

사용자 지시로 로그인 화면(`/login`), 고정 관리자 세션, 관리자 권한 검사(설정 화면·허용 API), 사이드바 사용자 메뉴(로그아웃), 허용 항목의 "등록자" 열·필드(`createdBy`)를 지웠다. 사이드바에는 서비스 이름·프로젝트·설정·테마 전환만 있다. 이제 서비스에 접속하는 누구나 허용 호스트·폴더를 바꿀 수 있으므로 `127.0.0.1`로만 열어 둔다(외부 공개 금지).

