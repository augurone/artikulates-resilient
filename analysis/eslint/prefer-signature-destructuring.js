import { createAnalysisListener } from './support/analysis.js';

// Authored directives keep their own scope (Policy P-03). Relocation is withheld
// when a line directive governs either span, or a block directive changes state
// between the signature and the declaration. The host parses directives once per file.
const governed = (sourceCode, { parameter = [], declaration = [] }) => {
    const lines = [parameter, declaration].map(([start = -1, end = -1] = []) => [start, end].map(index => sourceCode.getLocFromIndex(index).line));
    const { directives = [] } = sourceCode.getDisableDirectives();

    return directives.some(({ type = '', node: { range: [start = -1] = [], loc: { start: { line: first = 0 } = {}, end: { line: last = 0 } = {} } = {} } = {} } = {}) => {
        const { [type]: line = 0 } = { 'disable-line': first, 'disable-next-line': last + 1 };

        if (!line) return start >= parameter.at(0) && start < declaration.at(1);

        return lines.some(([from = 0, to = 0] = []) => line >= from && line <= to);
    });
};

// The analyzer owns placement and relocation evidence. The host only copies
// authored text, preserves comments, and supplies the parser's arrow parentheses.
const suggestion = (sourceCode, { parameter: { range: parameter = [] } = {}, pattern: { range: pattern = [] } = {}, declaration: { range: declaration = [] } = {},
    arrow = false, single = false }, name) => {
    const outsidePattern = sourceCode.getCommentsInside({ range: declaration }).some(({ range: [start = -1, end = -1] = [] } = {}) => (
        !(start >= pattern.at(0) && end <= pattern.at(1))
    ));

    if (outsidePattern || governed(sourceCode, { parameter, declaration })) return [];

    const text = sourceCode.getText();
    const written = text.slice(...pattern);
    const { value = '' } = sourceCode.getTokenBefore({ range: parameter }) ?? {};
    const replacement = arrow && single && value !== '(' ? `(${written})` : written;

    return [{ messageId: 'moveToSignature', data: { name }, fix: fixer => [
        fixer.replaceTextRange(parameter, replacement), fixer.removeRange(declaration)
    ] }];
};

export default {
    meta: {
        type: 'suggestion',
        docs: {
            description: 'Expose owned object extraction in the function signature',
            url: 'https://github.com/augurone/artikulates-resilient/blob/main/docs/rules/prefer-signature-destructuring.md'
        },
        schema: [], hasSuggestions: true,
        messages: {
            preferSignature: 'Destructure "{{name}}" in the function signature instead of inside the function body.',
            moveToSignature: 'Move "{{name}}" destructuring to the function signature, preserving authored defaults.'
        }
    },
    create(context = {}) {
        const { sourceCode = {} } = context;

        return createAnalysisListener(context, (analysis, report) => {
            const { signatureExtractions = [] } = analysis;

            signatureExtractions.forEach(({ index = -1, name = '', location = {} } = {}) => {
                const { placement = '', relocation = false } = analysis.checkSignatureExtraction({ index });

                if (placement !== 'signature') return;

                report({ location,
                    messageId: 'preferSignature', data: { name }, suggest: relocation ? suggestion(sourceCode, relocation, name) : [] });
            });
        });
    }
};
