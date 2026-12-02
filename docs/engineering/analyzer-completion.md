# Dialect analyzer capability map and repair protocol

The target is **Resilient dialect enforcement**, not a general ECMAScript analyzer.
The analyzer supplies the evidence needed by the existing rules. It does not need
to infer every ordinary JavaScript expression before the dialect can be complete.

The current package has connected rule, analyzer and installed-product paths.
There are also real failures in particular compositions. Passing implementation
regressions did not establish that every required dialect workflow was complete.
Conversely, an unsupported expression does not establish that an entire required
system is missing. Both distinctions govern this guide.

The 18-finding review programme closed on 2026-12-02: ten findings were repaired
and eight were closed by owner scope ruling. Its receipts live in ignored
`.artifacts`. A new qualifying defect reopens its owner under the protocol below;
an unrelated inference wish does not. The earlier deep review (R1–R11) and
edge-gap report (G1–G12) are also resolved, except G5: findings inside `switch`
case bodies and `for…of` statement bodies are not acquired. That falls under the
switch/loop exclusion below; real source has one `switch` and no `for…of`.

## Scope and the meaning of unknown

The authority is [Policy P-01–P-03](../reference/policy.md),
[Semantics S-02–S-10](../reference/semantics.md) and the bounded public questions in
[contracts](../reference/contracts.md). Grammar identifies available source forms;
it is not a promise to interpret all of them.

A repair belongs in scope when it addresses one of these outcomes:

- A rule rejects a valid dialect contract or recommends an invented default,
  validation, or behavior-changing rewrite.
- A rule misses an established contradiction within its supported evidence paths,
  including a known bad contribution beside an unknown one.
- Evidence promised by the dialect is lost across an admitted relationship, such
  as a known callable contract through aliases, properties or returns.
- Ownership, query order, cache reuse, source changes or resource handling changes
  the answer to the same admitted question, or admits an unsafe exception.

An unknown remains acceptable when the consumer lacks the required premise:
external data, mutable/exposed state, an unresolved signature/protocol, or execution
outside the bounded model. It must not validate input, erase independent evidence,
create a false finding, or authorize an unsafe rewrite. Distinguish an unavailable
premise from a lost premise the analyzer already owned.

A useful precision improvement can be optional. It becomes a completion blocker
only with a named dialect obligation, a concrete rule outcome, an owned source
premise and a bounded repair. “Native execution returns 42 but analysis says
unknown” is insufficient on its own. This is not permission to redefine a failing
existing contract as unsupported.

## What is connected end to end

“Connected” below means maintained tests exercise the stated path and actual rule
result; it does not mean every composition passes. The [rule inventory](../../config/rule-inventory.json)
provides per-rule evidence. [Semantic obligations](../../tests/semantic-obligations.test.js)
and [product workflows](../../tests/product-workflows.test.js) run native valid and
invalid examples and check actual configured lint results. The package gate also
runs public and host suites against an isolated installation.

| Workflow and rules | Working consumer path | Remaining closure work |
| --- | --- | --- |
| R01 Source form: no-else, no-nested-if, operator-linebreak, no-falsifiable-property-key | Syntax, lexical identity, key normalization and source locations reach policy findings. [Layout](../../tests/rule-contracts.test.js), [keys](../../tests/rule-contracts.test.js). | Preserve scope/key cases and actual configured severities. No new language execution engine is needed for these rules. |
| R02 Absence/presence: no-null-assignment, no-undefined-assignment, no-undefined-comparison, no-destructuring-fallback, no-length-comparison | Native absence identity and the policy's value/content distinctions reach findings. [Absence](../../tests/signature-policy.test.js), [native identity](../../tests/absence-contracts.test.js). | Explicit null and undefined assignments follow contributing values, including returned/passed record and array contents; undefined assignment and equality tests recognize void. Each source value reports once. Shadowed names, discarded operands, keys, coercing assignments and natural absence remain distinct. Native fixture/API exceptions preserve exact boundary values. |
| R03 Authored signatures: prefer-signature-destructuring, prefer-destructured-member-access, prefer-safe-destructuring-defaults | Declared shapes/defaults, rest exceptions and many guarded callback cases are connected. [Signatures](../../tests/signature-policy.test.js), [use roles](../../tests/consumer-contracts-public.test.js). | Guarded returned callbacks and guards preceding every closed local invocation reach absence consumers. Static computed keys and nested array leaves enforce authored defaults. Root scalar entry executes ordered defaults. Owned flat factory-root and lazy call-valued object defaults share ordered binding publication; nested/computed/rest patterns retain conservative boundaries. |
| R04 Callback safety: no-unguarded-callback-invocation | Direct guards, executable predicates, aliases, many closures, collection uses and local loop guards reach findings. [Callable guards](../../tests/signature-policy.test.js), [use roles](../../tests/consumer-contracts-public.test.js). | The repaired local return/capture paths preserve optional-callback identity. Preserve mutation/publication boundaries; a truthiness check must not become proof of callability. |
| R05 Call contracts: signature-contract-call-site | Known signatures, supplied argument contradictions, supported spread/call/apply layouts and imported callables reach the caller. [Calls](../../tests/call-contracts.test.js), [product workflows](../../tests/product-workflows.test.js). | Closed source-owned captures preserve native call/apply permission, with own-method replacement, alias, escape and receiver controls. Owned local callable selections and closed captured native call/apply reads retain receiver and creating-frame evidence, including repeated calls. Other carrier/exposure paths retain their required lifetime premises. |
| R06 Shape/property contracts: signature-contract-destructuring, signature-contract-property | Owned fields, defaults, absence, record copy/rest and selected patterns reach findings. [Patterns](../../tests/shape-contracts-public.test.js), [field forwarding](../../tests/consumer-contracts-public.test.js). | Nested array and inert computed-key signature leaves use shared owned selections. Closed synchronous local readers retain borrowed payloads only with complete local lifetime proof. Escaping and asynchronous readers remain unproved. |
| R07 Operation contracts: signature-contract-operation | Known receiver families, source-owned normalization, admitted native producers and field/call transport reach wrong-operation findings. [Normalization](../../tests/call-contracts.test.js), [product workflows](../../tests/product-workflows.test.js). | Direct earlier-formal record defaults retain actual fields through the sole-transfer proof, including beside unknown alternatives. Supplied overrides retain their own values; mutation, capture and competing source hazards keep their existing boundaries. Other native API or execution inference remains separate. |
| R08 Return contracts: prefer-falsey-returns, signature-contract-return-consistency | Known normal-return families, bare exits, nullish alternatives and supported abrupt completion reach findings. [Outcomes](../../tests/completion-contracts.test.js), [calls/completions](../../tests/completion-contracts.test.js). | Require known incompatible returns to remain contradictory. Computing recursive results or proving termination is not required to enforce that rule. |
| R09 Transformation ownership: prefer-safe-transformations | Writes, aliases, authored transformation boundaries and configured exceptions reach policy outcomes. [Mutation policy](../../tests/rule-contracts.test.js), [member composition](../../tests/lifetime-contracts.test.js). | Preserve identity and mutation effects. A full local-state interpreter or general heap analysis is not a completion requirement. |
| R10 Traversal policy: prefer-prototype-methods | Collection preference and supported retained-boundary decisions use observable order, termination and effects. [Syntax policy](../../tests/rule-contracts.test.js). | Check retained-loop exception safety and targets. Full switch/loop execution is not required unless a particular policy decision depends on a missing fact. |
| R11 Failure ownership: no-silent-catch | Catch use and failure-ownership policy are connected. [Error policy](../../tests/rule-contracts.test.js). | Preserve error identity, cleanup and meaningful ownership. General destructured-catch value inference is not automatically a blocker. |
| R12 Async ownership: no-unhandled-promise-chain, prefer-async-await | Source/native promise identity, forwarding, ownership and supported aggregate fulfillment/rejection reach consumers. [Promise ownership](../../tests/promise-contracts-public.test.js), [aggregates](../../tests/promise-contracts-public.test.js). | Preserve rejection/cleanup order and distinguish owned promises from arbitrary thenables. Generator execution is not needed to recognize that a generator is not a promise. |

These rows cover every current exported rule ID. Core ESLint restrictions and
preset assembly remain part of configured-product acceptance, rather than new
analyzer inference obligations. Static ESM relationships, configured roots and
installed inspection serve these rows: [module signatures](../../tests/module-contracts-public.test.js),
[roots](../../tests/module-contracts-public.test.js), [inspection](../../tests/installed/inspection.test.js).
They are connected host paths, not substitutes for correct rule outcomes.

Configured source policy uses core ESLint to reject traditional authored function
expressions while preserving protocol method/accessor nodes. The analyzer still
consumes those JavaScript source forms; its input model is not a syntax waiver.
Every loop remains a policy finding, even for ordered async or synchronous I/O.
An exact-rule, concrete-reason exception owns any intentional loop.

## Guarded handoff

Start broad: [evidence and query ownership](architecture.md#evidence-and-query-ownership)
is the center. Passive sources own reusable facts and relationships; active
queries own requested facets; call sites own actual inputs, completion and effects;
local functional consumers own agreement. A bundle repairs a demonstrated break
in that contract. It does not expand the language because a synthetic example
returns 42. The capability rows above remain the product scope. The evidence does
not justify a replacement analyzer, a general execution interpreter, a recursive
fixed-point engine or resumable generator architecture. bad.js holds code and
short expected outcomes; inventories, measurements, hashes and receipts belong in
ignored .artifacts.

### Reuse and performance

Most of the needed functionality already exists. Producers, transports,
invocation records, queries, caches, revision retirement and delivery are in
place. The main path a repair needs is almost always already present in at least
one form, handled for another binding kind, receiver family or consumer. A repair
connects to that path. It does not build a new one.

Find the existing path before proposing code:

- Locate where the same relationship is already carried for a neighboring form.
- Locate where the premise is lost. Usually an existing record lacks one
  property, or an existing call omits one argument, so the fact never reaches the
  query that already judges it.
- Prefer the smallest connection: a property on an existing record, an argument
  on an existing call, or a key on an existing cache. Carrying a fact through
  infrastructure that already moves its neighbors is usually both simple and
  correct.

More code is worse. Each added function, record, map, traversal or pass is paid
for on every linted file, and each duplicated decision is a second place to
drift. Self-lint headroom under the 69-second limit is small, and the 50-second
target is further away. Expect a repair to be work-neutral:

- reuse a completed fact instead of recomputing it;
- extend an existing traversal instead of adding one;
- key reuse to existing revisions instead of adding invalidation.

The hypothesis names the existing path it extends and states its expected change
in lint work, for example "one property on the binding record, no new
traversal." A new mechanism, record type, cache, traversal, or helper that
repeats an existing decision must list the existing paths that were examined and
explain why none of them can carry the fact. Without that, the packet stops
before editing. Removing a duplicated decision or a redundant pass counts in a
repair's favor.

### Checklist for every bundle

The bundle receipt must link back to this center, its bad.js counterexamples, the relevant
capability row, the shared source owners and the retained executable check.
Child work references that same record and reports back to it; it does not create
another roadmap, private contract or independent definition of completion.

- [ ] Start from the current active filesystem, including all dirty and untracked
  work. Compare with the recorded manifest; preserve and report newer edits.
  Copy to a fresh isolated candidate. Do not reconstruct HEAD, reset, clean,
  stash, switch branches, or modify the active tree before acceptance.
- [ ] State one semantic obligation and its local consumer. Classify the example
  as a required workflow, an adversarial control, or a legitimate unknown.
  Name supplied/omitted behavior, order, throws, TDZ, mutation and publication
  only where they affect that obligation. Do not infer a requirement from a test.
- [ ] Trace producer -> transport -> query -> local judgment. Locate the first
  owner that has sufficient premises. State which stable fact is reused, which
  execution choice remains local, and which revision can invalidate it. Name
  the existing path that already carries the relationship for another form;
  see [Reuse and performance](#reuse-and-performance).
- [ ] State a falsifiable mechanism, affected owners and exclusions before edits.
  Bound new records, invocation work and Boolean work separately. No copied
  histories, alias-driven invocation replay, blanket exposure/opacity, fabricated
  defaults, arbitrary invocation merging or increased heap/performance budgets.
- [ ] Make one coherent change and use existing public/semantic checks. No new
  counterexample suite, campaign, replacement interpreter or unused layer.
  Describe any necessary shared-owner change rather than imposing another
  arbitrary four-/six-file cap or quietly expanding beyond the approved bundle.
- [ ] Run cheap authorized checks first, then one small serial measurement of the
  stated cost question. Warm reads must reuse completed work. A supplied value
  must not execute a skipped default. A passing count is not a performance result.
- [ ] Record exact candidate bytes, observations, limitations and the next action.
  Source review and focused passes are intermediate evidence. Only final required
  acceptance permits guarded promotion and applied verification.

### Failure and resource protocol

Complete ordinary syntax, style and source-lint corrections during authoring,
before freezing acceptance bytes. These corrections do not reject a semantic
hypothesis. On a failed semantic or resource pathway, or a failed required gate
after freezing, stop that bundle and its workers. Keep the active checkpoint
unchanged and mark the candidate stopped. Return to the center contract and
canonical example: identify the falsified premise, distinguish a source defect
from an analyzer defect, and propose a different mechanism. Do not continue with
neighbor patches, reinterpret expected outcomes, weaken checks, or restart the
same campaign. A valid boundary or clean review is a legitimate result.

Keep work serial. Bound each packet by its scope, not by a time or token
allowance. Before any edit, fix its inputs: the starting hashes, the findings and
the owner files. State one hypothesis with its premise, the existing path it
extends, its work/storage cost and its expected effect on self-lint work. The edit set is the named owner files plus
the fixture and canary anchors for those findings. Run each required gate once.
The packet stops at the first of these:

- a falsified hypothesis;
- a failed gate;
- a needed owner outside the edit set;
- a new diagnostic that the changed analysis reports on repository source
  outside the edit set;
- a second candidate.

Each stop leaves a receipt and returns to the user as a design decision. The
receipt classifies each surfaced diagnostic as a genuine source defect or a false
finding. A false finding falsifies the mechanism. A genuine defect is fixed in a
separately approved packet, and the analyzer packet is then reissued; it is never
fixed or suppressed inside frozen bytes.

Self-lint means `npm run lint`; it must complete in strictly less than 69 seconds,
with a target of 50 seconds or less. Measure it separately, with no other load on
the machine, under normal heap and without NODE_OPTIONS. Timings taken while
other work competes for the CPU are not evidence. This threshold does not apply
to `npm run check`: that command has no current elapsed-time budget or timeout.
Run `npm run check` to
completion, then `npm run check:fp-ts -- --offline` with no competing tests; the
fp-ts run retains its separate 20-minute outer stop. A failed gate ends the
round; no automatic retries. Use Node 22.13.0. Preserve corpus inputs and
diagnostic baselines.

Both gates and broad independent source/installed review are required for final
semantic acceptance. Require 1818 matching corpus cases, 123 real module loads per
variant, zero post-fix errors and the accepted 30 warnings. Freeze exact bytes,
verify the installed package, compare the active manifest for concurrent edits,
promote only accepted bytes with guards, then verify the applied workspace. Any
subsequent source change invalidates acceptance. Reading this handoff does not
authorize implementation or validation outside the current approved bundle.

## Explicitly outside the dialect analyzer

General recursive result solving; generator/async-generator execution; arbitrary
this/arguments or constructor semantics; exhaustive switch/loop interpretation;
complete native-library models; general heap/alias solving; runtime external-data
validation; framework invocation inference; and cross-edit incremental sessions.
A narrowly required fact about one of these forms may be added for a named dialect
rule, without adopting its general execution model.

Forged object tags are outside the dialect (owner decision, 2026-12-01). An
authored `Symbol.toStringTag`, own or copied, is a contrivance in the same class
as prototype monkey patches, and no Artikulates source uses one.
`Object.prototype.toString.call` tag checks are trusted on ordinary values:
- a trusted record literal publishes the native `Object` tag;
- a tag test refines an unresolved input, which is the `getObject`/`isObject`
  normalizer contract that lowering depends on.

Do not withhold tags or add tag-integrity premises for this case. Doing so turns
ordinary normalizer results into possible `{}` fallbacks and adds findings on
valid code. This closes review finding F5 without an analyzer change. Lexical
shadowing of `Object` and real `Array.isArray`/tag distinctions remain supported.

Authored coercion hooks, side-effecting getters and own methods spelled like
`Object.prototype` members are outside the dialect (owner decision, 2026-12-01).
Promise ownership does not ask whether `String(value)` runs an authored
`toString`, an `Object.entries` read runs a getter, or `value.toString()` runs an
own method that handles a payload. These remaining F15 cases need no analyzer
change. A native callback position, such as the `Array.from` mapper, is in scope.

These behaviors are intentional and are not repair targets:
- `const { length = 0 } = [1]` reports an array destructured as object-like (S-04).
- `[...items].reverse()` is flagged; the rule applies to local working values.
- Member calls on `{}` defaults and `(items = []) => items` with supplied values
  stay unknown (S-05); defaults do not validate supplied values.
- `const { nmae = '' } = closedRecord` is not reported; the default merge is the
  declared contract.
- A branch whose comparison is statically false still reports.
- Passing a promise to an unknown function is an ownership handoff.

Core ESLint and ecosystem rules in the shipped configuration take precedence (owner
decision, 2026-12-02). Resilient is evaluated as the configured system with its
required rules; the analyzer does not re-check what they reject, and running a
subset of that configuration is not a gap. `no-unreachable` owns code after
return/throw, `no-use-before-define` owns capture across later body declarations,
and the `imports` preset owns import and re-export edge cases. Prototype monkey
patches and authored classes are outside the dialect.

Direct TS/TSX ESLint remains outside the prior user-defined scope. Compiler
lowering is a separate product surface; shared analyzer repairs still preserve its
required acceptance. Policy-restricted classes and optional chaining need their
existing syntax findings, not complete value interpretation. None of these
exclusions permits weakening an already promised or demonstrated dialect contract.
