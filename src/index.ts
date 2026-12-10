import { createFilter } from './filter';

export { createFilter } from './filter';
export { normalize } from './normalize';
export { spanishWords, spanishAllow } from './lists/es';
export type { FilterOptions, Match, CheckResult, ProfanityFilter } from './types';

let defaultFilter: ReturnType<typeof createFilter> | undefined;

/** Censura con la configuración por defecto (la instancia se crea una sola vez). */
export function clean(text: string): string {
    defaultFilter ??= createFilter();
    return defaultFilter.clean(text);
}

/** `true` si el texto contiene groserías, con la configuración por defecto. */
export function hasProfanity(text: string): boolean {
    defaultFilter ??= createFilter();
    return defaultFilter.hasProfanity(text);
}
