module.exports = {
  testEnvironment: "node",
  testMatch: ["<rootDir>/**/*.test.ts"],
  transform: {
    "^.+\\.[jt]s$": ["babel-jest", {
      babelrc: false,
      configFile: false,
      presets: ["@babel/preset-env", "@babel/preset-typescript"],
    }],
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    "^vitest$": "<rootDir>/scripts/jest-vitest-shim.cjs",
  },
};
