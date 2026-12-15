---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.test-utils.ts"
  - "**/*.fixture.ts"
---

# Tests

- Beside the file they test (`invoice-card.tsx` + `invoice-card.test.tsx`, never `.spec.ts`); shared setup in
  `.test-utils.ts` or `.fixture.ts`. Import test functions from `vite-plus/test`.
- Honest: they run the real implementation. No `vi.mock`, no stubbed globals, no `vi.fn(impl)` replacing behaviour
  (`vi.spyOn` to observe is fine). Fake only the outside network, at its edge, with MSW set to error on unhandled
  requests.
- No fixed sleeps, retries or raised timeouts: await the operation or its signal. A flaky test is a bug to fix.
- API tests call the app with `testEnv.request("/api/…", { cookie })` on `createTestEnv()`: real D1, KV and R2 in
  workerd, migrations applied, no running server. Sign someone in with `signIn(testEnv, email)`.
