import { append, forget, put } from '../collections.js';
import { memberTarget } from '../estree-patterns.js';
import { sourcePropertyName as propertyName } from '../estree-properties.js';
import { traverse } from '../traversal.js';
import { nativeFunctions, nativeFunctionNamespaces, nativeNamespaces, nativePaths } from './native-members.js';

const unknownKey = Symbol('unknown native key');
const orderedWrites = new Set(['AssignmentExpression', 'UpdateExpression', 'UnaryExpression']);
const segmentsOf = path => path ? path.split('.') : [];

// Native identity is separate from application-owned receiver lifetime.
// A recognized path also needs a lookup lifetime: an explicit write to the path
// or a prefix replaces the value for every later lookup. Only a once-running
// module root orders a lookup before a write; other executions stay unordered.
export const acquireNativeBoundaries = ({ bindings = [], references = [], memberAccesses = [], identities = new WeakMap(), callableResolutions = new WeakMap(),
    writes = new Set(), parents = new WeakMap(), executionOf = new WeakMap(), executionParents = new Map() } = {}, contextFor) => {
    if (typeof contextFor !== 'function') throw new TypeError('Expected shared lexical use contexts');

    const intrinsics = new Set([...nativeFunctionNamespaces, ...nativeNamespaces.keys()]);
    const nativeAliases = new WeakMap();
    const nativeSelections = new WeakMap();
    const intrinsicName = (node = {}) => {
        if (!node) return '';

        const { type = '', name = '' } = node;
        const binding = identities.get(node);

        return type === 'Identifier' && !binding && intrinsics.has(name) ? name : nativeAliases.get(binding) || '';
    };
    const intrinsicFor = (node = {}) => {
        if (!node) return '';

        traverse(node, { enter: (current = {}) => {
            const { type = '', computed = false, object = {} } = current;

            return nativeSelections.has(current) || type !== 'MemberExpression' || computed ? [] : [object];
        }, leave: (current = {}) => {
            if (nativeSelections.has(current)) return;

            const { type = '', computed = false, object = {}, property: { name = '' } = {} } = current;
            const path = `${nativeSelections.get(object) || ''}.${name}`;
            const selected = type === 'MemberExpression' && !computed ? nativePaths.has(path) && path : intrinsicName(current);

            put(nativeSelections, current, selected || '');
        } });

        return nativeSelections.get(node);
    };
    const aliasBase = (node = {}) => {
        const roots = [];

        traverse(node, { enter: (current = {}) => {
            const { type = '', computed = false, object = {} } = current;

            if (type === 'MemberExpression' && !computed) return [object];

            append(roots, current);

            return [];
        } });

        return nativeAliases.get(identities.get(roots.at(0))) || '';
    };
    bindings.forEach((binding) => {
        const { init = {}, immutable = false, declaration: { destructured = false } = {} } = binding;
        const intrinsic = init && immutable && !destructured && !writes.has(binding) && intrinsicFor(init);
        const { receiverBound = false } = nativeFunctions.get(intrinsic) ?? {};

        if (intrinsic && !receiverBound) put(nativeAliases, binding, intrinsic);
    });
    const nativeWrites = [];
    const written = ({ node = {}, parent = {} } = {}) => memberTarget({ node, parent, grandparent: parents.get(parent) ?? {} });
    const recordWrite = ({ parent = {}, execution = false } = {}, segments = []) => {
        const { type = '', range: [, position = -1] = [] } = parent;
        const ordered = orderedWrites.has(type) && !executionParents.has(execution);

        append(nativeWrites, { segments, execution, position: ordered ? position : -Infinity });
    };
    references.forEach((reference) => {
        const { node = {} } = reference;
        const { name = '' } = node;

        if (!identities.has(node) && intrinsics.has(name) && written(reference)) recordWrite(reference, [name]);
    });
    memberAccesses.forEach((access) => {
        if (!written(access)) return;

        const { node: { object = {}, computed = false, property: key = {} } = {} } = access;
        const objectPath = intrinsicFor(object);
        const { known = false, name = '' } = propertyName({ computed, key });

        if (objectPath) recordWrite(access, [...segmentsOf(objectPath), known ? name : unknownKey]);
    });
    // A lookup reached through an alias already completed its base path at the
    // alias initializer. Only deeper writes are looked up again at the node.
    const lookupValid = (node, segments = [], base = '') => {
        const baseSegments = segmentsOf(base);
        const { range: [, end = Infinity] = [] } = node;

        return nativeWrites.every(({ segments: written = [], execution = false, position = -Infinity }) => {
            const covers = written.length > baseSegments.length && written.length <= segments.length &&
                written.every((segment, index) => segment === unknownKey || segments.at(index) === unknownKey || segment === segments.at(index));

            return !covers || (end <= position && execution === executionOf.get(node) && !contextFor(node).repeated);
        });
    };
    const selectionAt = (node) => {
        const path = intrinsicFor(node);

        if (!path || !nativeWrites.length) return path;

        const base = aliasBase(node);
        const segments = segmentsOf(path);
        const { type = '', object = false, computed = false, property: key = {} } = parents.get(node) ?? {};
        const { known = false, name = '' } = propertyName({ computed, key });
        const member = type === 'MemberExpression' && object === node ? [...segments, known ? name : unknownKey] : segments;

        return lookupValid(node, member, base) ? path : '';
    };
    bindings.forEach((binding) => {
        const { init = {} } = binding;

        if (nativeWrites.length && nativeAliases.has(binding) && !lookupValid(init, segmentsOf(nativeAliases.get(binding)), aliasBase(init))) forget(nativeAliases, binding);
    });
    const observesArgument = (callee) => {
        if (!callee) return false;

        const intrinsic = selectionAt(callee);
        const { observes = false } = nativeFunctions.get(intrinsic) ?? {};

        return observes;
    };
    const intrinsicAt = node => identities.has(node) && !callableResolutions.has(node) ? '' : selectionAt(node);

    return { observesArgument, intrinsicAt, promiseTargetFor: node => intrinsicAt(node) === 'Promise' };
};
