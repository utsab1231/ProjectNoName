import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "https://localhost:7146/openapi/v1.json",
    output: {
      mode: "split",
      target: "./src/generated/apiClient.ts",
      schemas: "./src/generated/model",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./src/mutator.ts",
          name: "mutator",
        },
      },
    },
  },
});
