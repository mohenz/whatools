---
name: "Bloom UI v1.0 — 웹 접근성 분석 서비스"
description: "KWCAG 2.2 기반 웹 접근성 자동·수동 점검 서비스를 위한 Bloom UI v1.0(Vega) 기반 고대비 업무용 디자인 시스템"
---

## Overview

웹 접근성 분석 서비스의 UI는 **Bloom UI 디자인 표준 v1.0 (Vega)**을 따르며, 공공·기업 웹 접근성 담당자와 개발자가 장시간 업무에 집중할 수 있도록 **명확한 정보 계층, 높은 명암비(4.5:1 이상), 정직한 상태 표현**을 최우선으로 합니다. 장식적 그라데이션이나 과도한 그림자 없이 여백과 구분선, 의미 기반 색상 토큰, Lucide 아이콘과 한국어 레이블의 결합으로 판정 결과와 근거를 즉시 파악할 수 있습니다.

## Colors

Neutral + Blue 계열을 기본으로 하며, 라이트 모드와 다크 모드를 동시에 제공합니다. 모든 상태 표현은 색상에만 의존하지 않고 반드시 **아이콘 + 한국어 글자 + 의미 토큰(`success`, `destructive`, `info`, `warning`, `muted`)**을 함께 사용합니다.

- **Primary / Neutral:** 업무 중심의 안정적인 딥 오션 블루(`#004369` / 다크 `#95CCFF`)와 중립 슬레이트 표면.
- **Semantic Status:** `success`(준수/완료), `destructive`(위반/실패/삭제), `info`(수동확인/진행 중), `warning`(권고), `muted`(해당없음/보조).

```yaml
colors:
  light:
    primary: "#004369"
    on-primary: "#FFFFFF"
    primary-container: "#005B8D"
    on-primary-container: "#FFFFFF"
    secondary: "#5D5B7D"
    on-secondary: "#FFFFFF"
    secondary-container: "#DAD6FE"
    on-secondary-container: "#2F2D4C"
    tertiary: "#633300"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#844703"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    destructive: "#BA1A1A"
    on-destructive: "#FFFFFF"
    destructive-container: "#FFDAD6"
    on-destructive-container: "#93000A"
    success: "#146C2E"
    on-success: "#FFFFFF"
    success-container: "#D3F3DA"
    on-success-container: "#0B461B"
    warning: "#7A4F01"
    on-warning: "#FFFFFF"
    warning-container: "#FEF0C7"
    on-warning-container: "#5C3A00"
    info: "#004E8C"
    on-info: "#FFFFFF"
    info-container: "#DCEEFF"
    on-info-container: "#003563"
    muted: "#585F67"
    on-muted: "#FFFFFF"
    muted-container: "#E7E7F3"
    on-muted-container: "#41474F"
    background: "#FAF8FF"
    on-background: "#191B23"
    surface: "#FAF8FF"
    surface-dim: "#D8D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3FE"
    surface-container: "#ECEDF9"
    surface-container-high: "#E7E7F3"
    surface-container-highest: "#E1E2ED"
    on-surface: "#191B23"
    surface-variant: "#DDE3EC"
    on-surface-variant: "#41474F"
    outline: "#717880"
    outline-variant: "#C0C7D0"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#EFF0FC"
    inverse-primary: "#95CCFF"
  dark:
    primary: "#95CCFF"
    on-primary: "#003352"
    primary-container: "#005B8D"
    on-primary-container: "#FFFFFF"
    secondary: "#C6C2EA"
    on-secondary: "#2F2D4C"
    secondary-container: "#4A4869"
    on-secondary-container: "#E3DFFF"
    tertiary: "#FFB77C"
    on-tertiary: "#4D2600"
    tertiary-container: "#844703"
    on-tertiary-container: "#FFFFFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    destructive: "#FFB4AB"
    on-destructive: "#690005"
    destructive-container: "#93000A"
    on-destructive-container: "#FFDAD6"
    success: "#7CE095"
    on-success: "#003914"
    success-container: "#0B461B"
    on-success-container: "#D3F3DA"
    warning: "#F5C451"
    on-warning: "#3D2600"
    warning-container: "#5C3A00"
    on-warning-container: "#FEF0C7"
    info: "#95CCFF"
    on-info: "#003352"
    info-container: "#004A75"
    on-info-container: "#DCEEFF"
    muted: "#A5ACB5"
    on-muted: "#191B23"
    muted-container: "#272A32"
    on-muted-container: "#C0C7D0"
    background: "#11131B"
    on-background: "#E1E2ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#363942"
    surface-container-lowest: "#0B0E16"
    surface-container-low: "#191B23"
    surface-container: "#1D1F28"
    surface-container-high: "#272A32"
    surface-container-highest: "#32343D"
    on-surface: "#E1E2ED"
    surface-variant: "#41474F"
    on-surface-variant: "#C0C7D0"
    outline: "#8B919A"
    outline-variant: "#41474F"
    inverse-surface: "#E1E2ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#156395"
```

## Typography

한글 가독성을 위해 본문과 제목에 **Noto Sans KR** (Pretendard Variable의 Google Fonts 공식 대체 글꼴)을 사용하며, 선택자·HTML 코드 조각·줄 번호에는 **JetBrains Mono**를 사용합니다. 모든 한글 문단은 `word-break: keep-all`을 적용하고, 수치와 표 데이터는 `tabular-nums`로 정렬합니다.

Icons: Lucide

```yaml
typography:
  headline-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Noto Sans KR"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

상단 바 + 본문 단일 구조를 사용하며 사이드바를 두지 않습니다. 데스크톱(1280px)에서는 읽기 중심 영역 너비를 제한하되 결과 표는 넓게 사용할 수 있습니다. 모든 간격은 4px 배수 체계를 따르며, 데스크톱 기본 버튼 높이는 36px(주요 버튼 40px), 모바일 조작 영역은 최소 44px(주요 버튼 48px)를 확보합니다.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  2xl: 40px
  3xl: 48px
```

## Elevation & Depth

과도한 그림자나 투명 효과(`backdrop-blur`)를 사용하지 않습니다. 대신 배경과 카드·표 표면 간의 미세한 톤 차이(`surface` → `surface-container-lowest` / `surface-container-low`)와 `outline-variant` 1px 경계선으로 계층을 구분합니다. 포커스 표시는 모든 조작 요소에 2px `outline` 링(`focus-visible`)으로 명확히 드러납니다.

## Shapes

Bloom UI v1.0의 Medium 모서리 기준(`0.625rem` = `10px`)을 기본값으로 사용합니다. 배지와 알약형 필터는 `full`을, 내부 중첩 요소는 `sm`(`6px`)을 사용합니다.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 10px
  lg: 14px
  full: 9999px
```

## Motion & Micro-interaction

모션은 상태 변화와 맥락 전환을 설명할 때만 최소한으로 사용합니다. `transition: all`은 금지하며, `prefers-reduced-motion: reduce` 환경에서는 회전·전환 애니메이션을 정지합니다. 깜빡임(점멸) 표현은 절대 사용하지 않습니다.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **어조:** 정직하고 명확한 한국어 업무 문체. "인증·통과·합격"처럼 오해를 부르는 표현을 금지하고 `준수`, `위반`, `수동확인`, `해당없음`만 사용합니다.
- **레이블:** 버튼은 구체적인 행동을 동사로 표기합니다(`점검 시작`, `다시 점검`, `보고서 내려받기`, `프로젝트 생성`). 로딩 문구는 말줄임표 문자 `…`를 사용합니다(`불러오는 중…`).
- **데이터:** 한국형 예시 데이터(`행복시청 누리집`, `김민준`, `2026년 12월 8일`, `https://www.haengbok.example`)를 사용합니다.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Dropdown Menu** → `@components/dropdown-menu.html` — `dropdown-menu-standard`, `dropdown-menu-with-icon`, `dropdown-menu-with-submenu`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
