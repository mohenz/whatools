# 웹 접근성 분석 서비스 디자인 산출물 요약

## 1. 화면 구성 및 상태 구현 현황 (SC-00 ~ SC-08)

| 번호 | 화면 | 주요 구현 내용 | 반응형·테마 |
|---|---|---|---|
| SC-00 | 공통 | 본문 바로가기 링크(포커스 시 표시), 상단 바(사이드바 없음), 라이트/다크 전환, Toast, AlertDialog | 전체 공통 |
| SC-01 | 로그인 | 가운데 단일 카드, `autocomplete` 속성, 비밀번호 보기 토글, 입력 오류·실패·잠금·제출 중 상태 | 데스크톱·모바일 / 라이트·다크 |
| SC-02 | 프로젝트 목록 | 검색 입력, `주소`/`폴더` 배지, 우측 정렬 `tabular-nums`, 진행 중·점검 전·빈 상태, 모바일 카드 전환 | 데스크톱·모바일 / 라이트·다크 |
| SC-03 | 프로젝트 만들기·수정 | `웹사이트 주소` / `서버 폴더` 동적 전환(`aria-live="polite"`), Collapsible 상세 옵션, 허락 확인 체크박스, 삭제 AlertDialog | 데스크톱·모바일 / 라이트·다크 |
| SC-04 | 점검 결과 | 요약 한 줄 + 산식 안내, 판정 필터 버튼 그룹, 4대 원칙·33개 항목 접힘 표, 진행 상태·취소 Dialog, 수집 못 한 항목 접힘 | 데스크톱·모바일 / 라이트·다크 |
| SC-05 | 항목 상세 | Breadcrumb, Collapsible 점검 방법(NIA 출처), 필터, 코드 조각(`코드 복사`), 번호+사각형 스크린샷 확대 Dialog | 데스크톱·모바일 / 라이트·다크 |
| SC-06 | 페이지 상세 | 주소 텍스트+복사 버튼, 3개 Tabs(`항목별 결과`/`소스`/`스크린샷`), 위반 줄 번호 강조 및 이전/다음 이동 | 데스크톱·모바일 / 라이트·다크 |
| SC-07 | 수동 점검 | 다중 열림 Accordion, 확인 후보 링크, 4지선다 RadioGroup(44px), 메모, 자동 저장(`저장 중…` → `저장됨`) | 데스크톱·모바일 / 라이트·다크 |
| SC-08 | 설정 | 3개 Tabs(`사용자` 분리 가능 구역 / `점검 허용 호스트` / `점검 허용 폴더`), 텍스트 버튼 작업 | 데스크톱·모바일 / 라이트·다크 |

---

## 2. 의미 토큰 사용표 (Bloom UI v1.0)

| 토큰 역할 | 라이트 | 다크 | 사용 위치 |
|---|---|---|---|
| `primary` / `on-primary` | `#004369` / `#FFFFFF` | `#95CCFF` / `#003352` | 주요 행동 버튼, 활성 탭, 링크 |
| `surface` / `on-surface` | `#FAF8FF` / `#191B23` | `#11131B` / `#E1E2ED` | 페이지 배경 및 기본 본문 텍스트 |
| `surface-container-lowest` | `#FFFFFF` | `#0B0E16` | 카드, 표, 상단 바 표면 |
| `on-surface-variant` | `#41474F` | `#C0C7D0` | 보조 설명, 표 헤더, 비활성 탭 |
| `success` / `success-container` | `#146C2E` / `#D3F3DA` | `#7CE095` / `#0B461B` | `준수`, `완료`, HTTP 200 배지 |
| `destructive` / `destructive-container` | `#BA1A1A` / `#FFDAD6` | `#FFB4AB` / `#93000A` | `위반`, `실패`, 파괴적 삭제 버튼, 위반 줄 강조 |
| `info` / `info-container` | `#004E8C` / `#DCEEFF` | `#95CCFF` / `#004A75` | `수동확인`, `분석 중`, 폴더 안내 배너 |
| `warning` / `warning-container` | `#7A4F01` / `#FEF0C7` | `#F5C451` / `#5C3A00` | `권고` 배지, 수집 못 한 항목 아이콘 |

---

## 3. 아이콘 사용표 (Lucide 단일 세트)

| 의미 | Lucide 아이콘 이름 | 적용 화면 |
|---|---|---|
| 서비스 심볼 | `shield-check` | SC-00 상단 바, SC-01 |
| 준수 / 완료 | `circle-check` | SC-02, SC-04, SC-06, SC-07 |
| 위반 / 실패 | `circle-x` | SC-01, SC-04, SC-05, SC-06 |
| 수동확인 / 비밀번호 표시 | `eye` / `eye-off` | SC-01, SC-04, SC-05, SC-06, SC-07 |
| 해당없음 | `minus` | SC-04 |
| 권고 / 경고 | `triangle-alert` / `alert-circle` | SC-04 |
| 진행 중 / 대기 | `loader-circle` / `clock` | SC-01, SC-02, SC-04 |
| 대상 종류(주소 / 폴더) | `globe` / `folder` | SC-02, SC-03, SC-04 |
| 테마 전환(다크 / 라이트) | `moon` / `sun` | SC-00 상단 바 |
| 복사 / 내려받기 | `copy` / `download` | SC-04, SC-05, SC-06 |

---

## 4. KWCAG 2.2 명도 대비 검증 요약 (5.4.3)

- 라이트·다크 모드 모두 `validate-design-md` 및 `design-checker` 브라우저 실측 검증을 통과했습니다.
- 본문 및 UI 레이블(`on-surface`, `on-surface-variant`, `on-primary`, 각 상태 `on-*-container`)은 **4.5:1 이상**을 충족합니다.
- 경계선(`outline-variant`)은 비텍스트 대비 **3.0:1** 기준과 여백 분리를 함께 적용했습니다.
