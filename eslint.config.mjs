import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 지침서·K-WAH 자료와 디자인 시안(Stitch 내보내기) HTML은 점검 대상이 아니다
    "docs/**",
    "design/**",
    // shadcn이 내려받은 컴포넌트 코드는 upstream을 따른다(Bloom 15장: 변경점은 검토 후 반영)
    "components/ui/**",
  ]),
]);

export default eslintConfig;
