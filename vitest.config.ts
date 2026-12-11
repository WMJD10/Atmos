import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "/Atmos/",
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
});
