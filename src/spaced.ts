import type { Token } from './tokenize.js';

export const MAX_FRAGMENT_LENGTH = 2;

const SEPARATOR = /^[\s._\-*,·|/\\+~]{1,3}$/u;

/**
 * Agrupa fragmentos cortos consecutivos ("p", "u", "t", "a" o "pu", "ta")
 * separados solo por separadores. Cada grupo tiene al menos 2 fragmentos.
 */
export function findFragmentRuns(tokens: readonly Token[], text: string): Token[][] {
    const runs: Token[][] = [];
    let current: Token[] = [];

    const closeRun = () => {
        if (current.length >= 2) runs.push(current);
        current = [];
    };

    for (const token of tokens) {
        if (token.visibleLength > MAX_FRAGMENT_LENGTH) {
            closeRun();
            continue;
        }

        const previous = current[current.length - 1];
        if (previous && !SEPARATOR.test(text.slice(previous.end, token.start))) {
            closeRun();
        }
        current.push(token);
    }
    closeRun();

    return runs;
}
