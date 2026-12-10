export interface Token {
    text: string;
    start: number;
    end: number;
    visibleLength: number;
}

const WORD = /[\p{L}\p{M}\p{N}@$­​-‍⁠﻿]+/gu;
const NOT_VISIBLE = /[\p{M}­​-‍⁠﻿]/gu;

export function tokenize(text: string): Token[] {
    const tokens: Token[] = [];
    for (const match of text.matchAll(WORD)) {
        const start = match.index;
        const word = match[0];
        tokens.push({
            text: word,
            start,
            end: start + word.length,
            visibleLength: Array.from(word.replace(NOT_VISIBLE, '')).length
        });
    }
    return tokens;  
}