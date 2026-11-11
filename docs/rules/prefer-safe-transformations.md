# prefer-safe-transformations

This rule is implemented in [the current package](../../analysis/eslint/prefer-safe-transformations.js).
It is enabled at error severity by `configs.safety`. It prefers returned
transformations so changes to shared objects and arrays remain explicit.

## Reported operations

The rule reports these source forms, including on local working values:

- Property assignments, including compound/logical assignments and member
  targets inside destructuring assignments or `for-in`/`for-of` heads.
- Property updates such as `state.count++`, and `delete state.value`.
- Calls or tagged-template calls to statically named mutators: `add`, `clear`,
  `copyWithin`, `delete`, `fill`, `pop`, `push`, `reverse`, `set`, `shift`,
  `sort`, `splice` and `unshift`. Dot and known computed names are covered.
- Calls spelled `Object.assign(target, ...)`, unless the first argument is an
  object or array literal. Thus `Object.assign({}, source)` has a fresh-target
  exception; assigning into a previously bound local object still reports.

This is syntax policy, not proof that a method is a native mutator or that a
receiver is shared. It does not discover arbitrary reflective writes or infer
permission from names such as `cache`, `draft` or `ref`. Other contract and
property-read rules continue to apply independently.

There is no autofix or suggestion. Replacing mutation with copying can change
identity, aliases, getter/setter effects, iteration and failure behavior.

## Returned transformations

When the operation owns a replacement value, construct and return it:

```javascript
const update = ({ count = 0, ...state } = {}) => ({
    ...state,
    count: count + 1
});
```

This creates a new outer object; nested references remain shared. When callers
need mutation of the original object, preserve that contract through an exact
boundary exception rather than silently changing its identity.

## Consumer options

All three options default to empty arrays:

| Option | Matching behavior |
| --- | --- |
| `ignoredParameters` | Exempts mutations whose root identifier resolves lexically to a parameter binding with a listed name. Same-named module, local, shadowing or unresolved global roots still report. |
| `ignoredBindings` | Exempts mutations whose syntactic root name is listed, whatever the binding kind; it does not prove declaration kind or ownership. |
| `ignoredProperties` | Exempts a matching known written-property name or called mutator name. |

For example, a consuming project can explicitly configure its mutable boundaries:

```json
{
    "rules": {
        "resilient/prefer-safe-transformations": ["error", {
            "ignoredParameters": ["draft"],
            "ignoredBindings": ["cache"],
            "ignoredProperties": ["current"]
        }]
    }
}
```

These are name-based exceptions, not evidence that all same-named values may
safely be mutated. They relax only this rule. Repository source follows the
narrower local-exception policy in [P-03](../reference/policy.md#p-03-exceptions-and-precedence).

## Repository-private stores and traversal

Privately owned indexes, traversal frontiers and bounded caches can require
mutation to preserve their work/storage contract. Use the existing
[collection utilities](../../analysis/collections.js) where that same operation
fits. Their explained exceptions cover only private storage; they must never
receive parser trees, consumer-owned collections or published contract data.

An operation outside those utilities still needs its own exact-rule exception
with a concrete ownership and semantic reason. A cache name or a passing lint
result does not establish the boundary. Retained caches also need their actual
validity, invalidation and release contract.

```javascript
// eslint-disable-next-line resilient/prefer-safe-transformations -- Clear this privately owned cache after its source premises change; published facts remain immutable.
cache.clear();
```

This does not exempt surrounding data reads, loops, unsafe invocations or known
contract contradictions.

## Functional evidence

The current supported behavior and boundary cases are verified by:

- [rule-contracts.test.js](../../tests/rule-contracts.test.js)
- [rule-canary.test.js](../../tests/rule-canary.test.js)

[Language policy](../reference/policy.md) remains normative. Unsupported analysis
remains unknown; no legacy analyzer is used to fill gaps.
