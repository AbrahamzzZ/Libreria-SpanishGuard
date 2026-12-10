export interface Range {
    start: number;
    end: number;
}

const MASKABLE = /[\p{L}\p{N}@$]/u;
const HIDDEN = /[\p{M}­​-‍⁠﻿]/u;

/** Une rangos solapados o contiguos. */
export function mergeRanges(ranges: readonly Range[]): Range[] {
    const sorted = [...ranges].sort((a, b) => a.start - b.start);
    const merged: Range[] = [];

    for (const range of sorted) {
        const last = merged[merged.length - 1];
        if (last && range.start <= last.end){
            last.end = Math.max(last.end, range.end);
        } else {
            merged.push({ ...range });
        }
    }

    return merged;
}

/**
 * Reemplaza cada letra o número dentro de los rangos por `replacement`.
 * Los separadores se conservan: "p.u.t.a" → "*.*.*.*".
 */
export function applyMask(text: string, ranges: readonly Range[], replacement: string): string {
    let result = '';
    let cursor = 0;
    
    for (const { start, end } of mergeRanges(ranges)) {
        result += text.slice(cursor, start);
        for(const char of text.slice(start, end)){
            if(MASKABLE.test(char)) result += replacement;
            else if (!HIDDEN.test(char)) result += char;
        }
        cursor = end;
    }

    return result + text.slice(cursor);
}