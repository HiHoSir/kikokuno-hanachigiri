# Stage 5 verification plan
1. Record prior source and write regression tests for texture sample gating and deterministic woodland placement.
2. Use explicit gradient-based optional reads for grass/dirt/forest floor and distant canopy; retain old blend math, threshold and material fallback.
3. Index exclusion distances by cell during dense woodland selection and verify placement order/values against the prior linear scan.
4. Exercise actual shaders through Three/WebGL2 in Chromium and WebKit; compare images to reference output at varying inclinations and blend endpoints.
5. Run focused tests, full suite and build. Publish main with existing rollback history; verify CI and Pages before claiming completion. Compare iPhone standard/balanced only on device.
