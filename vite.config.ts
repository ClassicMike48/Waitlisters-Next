/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // mirrors tsconfig's "@*" for the one root-level module app code imports
      "@env": path.resolve(import.meta.dirname, "env.ts"),
    },
  },
  test: {
    environment: "node", //Betterauth requirement for testing
  },
});
