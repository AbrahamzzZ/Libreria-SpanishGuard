import { normalize, surfaceForms } from './normalize.js';
import { baseForms, singularForms } from './variants.js';
import { tokenize, type Token } from './tokenize.js';
import { findFragmentRuns } from './spaced.js';
import { applyMask } from './mask.js';
import { spanishWords, spanishAllow } from './lists/es.js';
import type { CheckResult, FilterOptions, Match, ProfanityFilter } from './types.js';

interface Analysis {
    forms: string[];
    candidates: Set<string>;
    isAllowed: boolean;
}

const MIN_WORD_LENGTH = 3;

function splitEntry(entry: string): string[] {
    return entry.trim().split(/\s+/).map(normalize).filter(Boolean);
}

export function createFilter(options: FilterOptions = {}): ProfanityFilter {
    const {
        useDefaults = true,
        replacement = '*',
        detectVariants = true,
        detectSpaced = true
    } = options;

    if (Array.from(replacement).length !== 1) {
        throw new TypeError('`replacement` debe ser un solo carácter');
    }

    const blockedWords = new Set<string>();
    const blockedPhrases = new Map<string, string[]>();
    const allowedWords = new Set<string>();

    function addWords(...words: string[]): void {
        for (const word of words) {
            const parts = splitEntry(word);
            if (parts.length === 1) blockedWords.add(parts[0]!);
            else if (parts.length > 1) blockedPhrases.set(parts.join(' '), parts);
        }
    }

    function removeWords(...words: string[]): void {
        for (const word of words) {
            const parts = splitEntry(word);
            blockedWords.delete(parts.join(' '));
            blockedPhrases.delete(parts.join(' '));
        }
    }

    function allowWords(...words: string[]): void {
        for (const word of words) {
            const normalized = normalize(word.trim());
            if (normalized) allowedWords.add(normalized);
        }
    }

    if (useDefaults) {
        addWords(...spanishWords);
        allowWords(...spanishAllow);
    }
    addWords(...(options.words ?? []));
    allowWords(...(options.allow ?? []));

    function analyze(rawWord: string): Analysis {
        const forms = surfaceForms(rawWord);
        const isAllowed = forms.some((form) => singularForms(form).some((s) => allowedWords.has(s)));
        const candidates = new Set(forms);
        if (detectVariants) {
            for (const form of forms) {
                for (const base of baseForms(form)) candidates.add(base);
            }
        }
        return { forms, candidates, isAllowed };
    }

    /** Entrada bloqueada que coincide con la palabra, o `null`. */
    function findBlocked(analysis: Analysis): string | null {
        if (analysis.isAllowed) return null;
        
        for (const form of analysis.forms) {
            if (blockedWords.has(form)) return form;
        }
        for (const candidate of analysis.candidates) {
            if (blockedWords.has(candidate)) return candidate;
        }
        return null;
    }

    function check(text: string): CheckResult {
        if (typeof text !== 'string' || text.length === 0) {
            return { isClean: true, matches: [] };
        }

        const tokens = tokenize(text);
        const analyses = tokens.map((token) => analyze(token.text));
        const covered = new Set<number>();
        const matches: Match[] = [];

        const addMatch = (fromIndex: number, toIndex: number, word: string) => {
            const start = tokens[fromIndex]!.start;
            const end = tokens[toIndex]!.end;
            matches.push({ text: text.slice(start, end), word, start, end });
            for (let i = fromIndex; i <= toIndex; i++) covered.add(i);
        };

        for (const [phrase, parts] of blockedPhrases) {
            for (let i = 0; i + parts.length <= tokens.length; i++) {
                if (covered.has(i)) continue;
                const isMatch = parts.every((part, k) => analyses[i + k]!.candidates.has(part));
                if (isMatch) addMatch(i, i + parts.length - 1, phrase);
            }
        }

        tokens.forEach((_, i) => {
            if (covered.has(i)) return;
            const word = findBlocked(analyses[i]!);
            if (word) addMatch(i, i, word);
        });

        if (detectSpaced) {
            const indexOf = new Map<Token, number>(tokens.map((token, i) => [token, i]));

            for (const run of findFragmentRuns(tokens, text)) {
                let i = 0;
                while (i < run.length) {
                    let matchedUntil = -1;

                    // La combinación más larga posible primero
                    for (let j = run.length; j >= i + 2; j--) {
                        const slice = run.slice(i, j);
                        if (slice.some((token) => covered.has(indexOf.get(token)!))) continue;

                        const length = slice.reduce((sum, token) => sum + token.visibleLength, 0);
                        if (length < MIN_WORD_LENGTH) continue;

                        const word = findBlocked(analyze(slice.map((token) => token.text).join('')));
                        if (word) {
                            addMatch(indexOf.get(slice[0]!)!, indexOf.get(slice[slice.length - 1]!)!, word);
                            matchedUntil = j;
                            break;
                        }
                    }

                    i = matchedUntil > 0 ? matchedUntil : i + 1;
                }
            }
        }

        matches.sort((a, b) => a.start - b.start);
        return { isClean: matches.length === 0, matches };
    }

    return {
        check,
        clean(text) {
            const { matches } = check(text);
            return matches.length === 0 ? text : applyMask(text, matches, replacement);
        },
        hasProfanity(text) {
            return !check(text).isClean;
        },
        addWords,
        removeWords,
        allowWords
    };
}
