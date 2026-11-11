# prefer-falsey-returns

This rule is implemented in [the current package](../../analysis/eslint/prefer-falsey-returns.js).
Its implementation uses syntax and lexical ownership.

The current supported behavior and boundary cases are verified by:

- [rule-contracts.test.js](../../tests/rule-contracts.test.js)
- [absence-contracts.test.js](../../tests/absence-contracts.test.js)
- [rule-canary.test.js](../../tests/rule-canary.test.js)

[Language policy](../reference/policy.md) remains normative. Unsupported analysis
remains unknown; no legacy analyzer is used to fill gaps.
