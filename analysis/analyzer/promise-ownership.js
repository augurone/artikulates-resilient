import { append } from '../collections.js';
import { propertyName } from '../estree-properties.js';
import { createPromiseChains, unhandledChain } from '../promise-chains.js';
import { traverse } from '../traversal.js';
import { locationOf } from './locations.js';
import { nativeFunctions, objectPrototypeMembers } from './native-members.js';

// A child's consumer either drops its value, adopts only that value, or retains
// the value with everything reachable from it. Only dropped calls are queried.
const edge = mode => node => ({ node, mode });
const dropped = edge('dropped');
const carried = mode => edge(mode === 'retained' ? mode : 'dropped');
const chainSteps = new Set(['then', 'catch', 'finally']);
// A cataloged native callee is described by its result family; none of these
// functions invokes a promise argument's reactions. A supplied callback that may
// be authored receives the inputs instead.
const nativeOperations = new Set(nativeFunctions.values());
const nativeOperation = ({ callable = false, nativeFactory = false } = {}) => [callable, nativeFactory].find(candidate => nativeOperations.has(candidate));
// Data and native callables run no authored code; any other callback may handle the inputs.
// Object and array values are data, directly or through one resolved binding.
const dataKinds = new Set(['record', 'array']);
const authoredCallback = (acquired = {}) => {
    const { inert = false, callable = false, kind = '', target = {} } = acquired;
    const { kind: valueKind = '' } = kind === 'link' ? target : acquired;

    return !nativeOperation(acquired) && !dataKinds.has(valueKind) && (!inert || Boolean(callable));
};

// Known operations expose children they do not own; every other callee keeps
// the existing handoff boundary.
const calledEdges = ({ callee = {}, arguments: args = [] } = {}, mode = '', expressionFor) => {
    const { type = '', computed = false, object = {}, property = {} } = callee;
    const { name = '' } = type === 'MemberExpression' ? propertyName({ computed, key: property }) : {};

    if (chainSteps.has(name)) return [edge('retained')(object)];

    if (objectPrototypeMembers.has(name)) return [carried(mode)(object)];

    const acquired = expressionFor(callee);
    const { promiseMethod = '' } = acquired;
    const [input = false] = args;

    if (promiseMethod === 'resolve') return input ? [edge('adopted')(input)] : [];

    const operation = nativeOperation(acquired);

    if (!operation) return [];

    // -1 names no argument.
    const { callback = -1 } = operation;
    const { [callback]: handler = false } = args;

    return handler && authoredCallback(expressionFor(handler)) ? [] : args.map(carried(mode));
};
const contributionEdges = (node = {}, mode = '', expressionFor) => {
    const { type = '', operator = '', test = false, consequent = false, alternate = false, left = false, right = false, expressions = [],
        argument = false, elements = [], properties = [], object = false, property = false, computed = false, expression = false } = node;

    if (type === 'ConditionalExpression') return [dropped(test), edge(mode)(consequent), edge(mode)(alternate)];

    if (type === 'LogicalExpression') return [left, right].map(edge(mode));

    if (type === 'SequenceExpression') return expressions.map((current, index) => index === expressions.length - 1 ? edge(mode)(current) : dropped(current));

    if ((type === 'UnaryExpression' && operator !== 'void') || type === 'TemplateLiteral') return [argument, ...expressions].filter(Boolean).map(dropped);

    if (type === 'BinaryExpression' && operator !== 'instanceof') return [left, right].map(dropped);

    if (type === 'ArrayExpression') return elements.filter(Boolean).map(carried(mode));

    if (type === 'ObjectExpression') return properties.flatMap(({ type: kind = '', computed: dynamic = false, key = false, value = false } = {}) => (
        kind === 'Property' ? [...(dynamic ? [dropped(key)] : []), carried(mode)(value)] : []));

    if (type === 'MemberExpression') return [carried(mode)(object), ...(computed ? [dropped(property)] : [])];

    if (type === 'AwaitExpression') return [edge('adopted')(argument)];

    if (type === 'ChainExpression') return contributionEdges(expression, mode, expressionFor);

    return type === 'CallExpression' ? calledEdges(node, mode, expressionFor) : [];
};

// Acquisition retains policy facts and owned expressions, never host syntax.
export const preparePromiseOwnership = ({ expressionStatements = [], parents = new WeakMap() } = {}, expressionFor) => {
    if (typeof expressionFor !== 'function') throw new TypeError('Expected shared expression acquisition');

    const chains = createPromiseChains(node => parents.get(node));

    const prepared = [];
    const describe = (expression) => {
        const { type = '', operator = '' } = expression;
        const chain = chains.chainFor(expression);
        const { catch: caught = false } = chain;
        const ownership = [caught && 'catch', type === 'AwaitExpression' && 'await', type === 'AssignmentExpression' && 'assignment',
            type === 'UnaryExpression' && operator === 'void' && 'void', 'dropped'].find(Boolean);
        const { expression: wrapped = {} } = expression;
        const { type: wrappedType = '' } = wrapped;
        const eligible = ['CallExpression', 'NewExpression'].includes(type) || (type === 'ChainExpression' && wrappedType === 'CallExpression');

        return { ownership, eligible, chain: unhandledChain(chain), location: locationOf(expression) };
    };

    expressionStatements.forEach(({ expression = {} } = {}) => {
        const contributions = [];
        const root = describe(expression);

        // Each syntax edge is entered once; only dropped positions are described.
        traverse(dropped(expression), { enter: ({ node: current = {}, mode = '' } = {}) => {
            const descriptor = mode === 'dropped' && (current === expression ? root : describe(current));
            const { ownership = '', eligible = false } = descriptor ? descriptor : {};

            if (eligible || (descriptor && ownership !== 'dropped')) append(contributions, { expression: current, descriptor });

            const { type = '' } = current;
            const opaque = ['AssignmentExpression', 'NewExpression'].includes(type) || ownership === 'void';

            return opaque ? [] : contributionEdges(current, mode, expressionFor);
        } });

        (contributions.length ? contributions : [{ expression, descriptor: root }]).forEach(({ expression: current = {}, descriptor = {} } = {}) => {
            const { eligible = false } = descriptor;

            append(prepared, { expression: eligible && expressionFor(current), boundary: eligible && expressionFor(expression),
                descriptor: Object.freeze({ index: prepared.length, ...descriptor }) });
        });
    });

    return prepared;
};
