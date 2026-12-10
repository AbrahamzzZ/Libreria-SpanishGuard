export interface FilterOptions {
    words?: readonly string[];
    allow?: readonly string[];
    useDefaults?: boolean;
    replacement?: string;
    detectVariants?: boolean;
    detectSpaced?: boolean;
}

export interface Match {
    text: string;
    word: string;
    start: number;
    end: number;
}

export interface CheckResult {
    isClean: boolean;
    matches: Match[];
}

export interface ProfanityFilter {
    check(text: string): CheckResult;
    clean(text: string): string;
    hasProfanity(text: string): boolean;
    addWords(...words: string[]): void;
    removeWords(...words: string[]): void;
    allowWords(...words: string[]): void;
}
