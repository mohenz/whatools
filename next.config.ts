import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 서버는 127.0.0.1로만 연다(package.json의 -H 127.0.0.1). 같은 주소로 접속할 때 HMR이 막히지 않게 한다.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
