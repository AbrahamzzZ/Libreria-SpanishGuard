const DERIVATIVE_SUFFIXES = [
    'citos', 'citas', 'cito', 'cita',
    'itos', 'itas', 'ito', 'ita',
    'azos', 'azas', 'azo', 'aza',
    'otes', 'otas', 'ote', 'ota'
] as const;

const MIN_STEM_LENGTH = 3;

/** Quita el plural: "cabrones" → "cabron", "idiotas" → "idiota". */
export function singularForms(word: string): string[] {
    const forms = [word];
    if (word.length > MIN_STEM_LENGTH + 1 && word.endsWith('es')) forms.push(word.slice(0, -2));
    if (word.length > MIN_STEM_LENGTH && word.endsWith('s')) forms.push(word.slice(0, -1));
    return forms;
}

/**
 * Posibles palabras base de una forma normalizada. Solo cuentan si alguna
 * está en la lista, así que generar de más no produce falsos positivos por
 * sí solo: "pelota" genera "pelo", "pela"… pero ninguna está bloqueada.
 */
export function baseForms(word: string): Set<string> {
    const stems = new Set(singularForms(word));

    for (const suffix of DERIVATIVE_SUFFIXES) {
        if(word.endsWith(suffix) && word.length - suffix.length >= MIN_STEM_LENGTH) {
            const stem = word.slice(0, -suffix.length);
            for (const ending of ['', 'o', 'a', 'e']) stems.add(stem + ending);
        }
    }

    for (const stem of [...stems]) {
        if (stem.endsWith('o')) {
            stems.add(`${stem.slice(0, -1)}a`);
        } else if (stem.endsWith('a')) {
            stems.add(`${stem.slice(0, -1)}o`);
            if (stem.length > MIN_STEM_LENGTH + 1) stems.add(stem.slice(0, -1));
        }
    }

    return stems;
}