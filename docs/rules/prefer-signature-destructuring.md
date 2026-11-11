# prefer-signature-destructuring

This rule is implemented in [the current package](../../analysis/eslint/prefer-signature-destructuring.js).
Its implementation uses the shared analyzer and source-owned evidence.

The current supported behavior and boundary cases are verified by:

- [signature-policy.test.js](../../tests/signature-policy.test.js)
- [rule-canary.test.js](../../tests/rule-canary.test.js)

[Language policy](../reference/policy.md) remains normative. Unsupported analysis
remains unknown; no legacy analyzer is used to fill gaps.
