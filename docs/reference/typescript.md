# TypeScript boundary

This is local navigation for the consolidated package.

## Compiler acquisition and lowering

The package exposes `createTypeScriptAnalysis` through
`eslint-plugin-resilient/analyzer/typescript`, `createTypeScriptTransformer`
through `eslint-plugin-resilient/typescript`, and the installed
`resilient-lower` command. [TypeScript transformation and project lowering](../engineering/typescript.md)
define the bounded source-acquisition contract; transformer lowering has its
own supported syntax and policy. Type annotations supply requirements, never
proof of runtime values, array length or successful initialization.

For project setup, use the [lowering guide](../guide/typescript-project-lowering.md).
The lowerer creates the TypeScript Program and emits JavaScript. It can reuse
an existing ESLint-configured resolver for source imports, then use the selected
JavaScript ESLint profile for requested checks and fixes on emitted files.

The [lowering contracts](typescript-lowering-algebra.md) state preservation and
normalization obligations. The [pattern taxonomy](typescript-lowering-patterns.md)
maps recurring families to current source owners and functional evidence, with
supported special cases separated from unestablished general rewrites.

Fluency reports describe lint coverage of emitted files;
application execution, observable order, identity and failures require separate
native/raw/fixed proofs. Lowering remains experimental rather than compiler parity.
