import nextJest from "next/jest.js";

// next/jest compiles with Next's own SWC setup and mocks CSS/image imports,
// so tests see the same TS/JSX handling as the app.
const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
};

export default createJestConfig(config);
