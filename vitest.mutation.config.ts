// Used only by "npm run test:mutation". The speed tests would fail on the slowed-down code.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["tests/unit/**/*.test.ts"], exclude: ["tests/unit/speed.test.ts"] },
});
