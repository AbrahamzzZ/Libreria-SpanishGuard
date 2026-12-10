// Caracteres invisibles usados para partir palabras sin que se note
const INVISIBLE = /[­​-‍⁠﻿]/g;

// Letras de otros alfabetos que se ven iguales a las latinas (cirílico y griego)
const HOMOGLYPHS: Readonly<Record<string, string>> = {
    а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', ј: 'j', ѕ: 's', к: 'k', м: 'm', т: 't', в: 'b', н: 'h',
    α: 'a', ε: 'e', ο: 'o', ρ: 'p', τ: 't', υ: 'u', ι: 'i', κ: 'k', ν: 'v'
};

// Números y símbolos usados en lugar de letras ("p3nd3j0", "put@")
const LEET: Readonly<Record<string, string>> = {
    '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's'
};

const COMBINING_MARKS = /\p{M}/gu;
const ENYE_PLACEHOLDER = '\u0000';

/**
 * Normaliza una palabra para compararla con la lista:
 * minúsculas, sin caracteres invisibles, sin tildes (conserva la ñ),
 * homóglifos y leetspeak convertidos a letras latinas.
 *
 * La ñ se conserva porque quitarla cambia el significado: "coño" ≠ "cono".
 */
export function normalize(word: string): string {
    let result = word.normalize('NFKC').replace(INVISIBLE, '').toLowerCase();

    result = Array.from(result, (char) => HOMOGLYPHS[char] ?? char).join('');

    result = result.normalize('NFC').replace(/ñ/g, ENYE_PLACEHOLDER).normalize('NFD').replace(COMBINING_MARKS, '').replace(new RegExp(ENYE_PLACEHOLDER, 'g'), 'ñ');

    return Array.from(result, (char) => LEET[char] ?? char).join('');
}

/** "puuuuta" → "puuta": reduce repeticiones de 3 o más a 2 (conserva "perra"). */
export function collapseToTwo(word: string): string {
    return word.replace(/(.)\1{2,}/gu, '$1$1');
}

/** "puuta" → "puta": reduce cualquier repetición a 1. */
export function collapseToOne(word: string): string {
    return word.replace(/(.)\1+/gu, '$1');
}

/**
 * Formas a comparar de una palabra del texto. Se prueban la forma con
 * repeticiones reducidas a 2 y a 1 para no confundir "pera" con "perra".
 */
export function surfaceForms(rawWord: string): string[] {
    const forms = new Set<string>();
    const variantsOfRaw = [rawWord, rawWord.replace(/(.)\1{2,}/gu, '$1$1'), rawWord.replace(/^[@$]+|[@$]+$/g, '')];

    for (const raw of variantsOfRaw) {
        const normalized = normalize(raw);

        if(!normalized) continue;

        forms.add(normalized);
        forms.add(collapseToTwo(normalized));
        forms.add(collapseToOne(normalized));
    }

    return [...forms];
}