import { defineConfig } from 'orval'

export default defineConfig({
  babycare: {
    input: {
      target: './openapi/babycare-api.json',
      // The spec is OpenAPI 3.0 but two schemas use `"type": "null"` (degreeFile, StaffChildDto.photoUrl).
      unsafeDisableValidation: true,
    },
    output: {
      mode: 'tags-split',
      target: './src/api/generated/endpoints.ts',
      schemas: './src/api/generated/model',
      client: 'axios-functions',
      clean: true,
      headers: false,
      urlEncodeParameters: true,
      override: {
        mutator: {
          path: './src/lib/http.ts',
          name: 'apiRequest',
        },
      },
    },
  },
})
