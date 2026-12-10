import { describe, expect, it } from 'vitest';
import { createFilter, clean, hasProfanity } from '../src/index.js';

const filter = createFilter();

describe('detección básica', () => {
    it.each([
        'puta',
        'Eres un pendejo',
        'qué mierda',
        'ESTÚPIDO',
        'imbécil',
        'cabrón',
        'COÑO'
    ])('detecta "%s"', (text) => {
        expect(filter.hasProfanity(text)).toBe(true);
    });

    it('censura con el mismo largo', () => {
        expect(filter.clean('Eres un pendejo')).toBe('Eres un *******');
    });
});

describe('evasiones', () => {
    it.each([
        ['leetspeak', 'p3nd3j0'],
        ['leetspeak con @', 'put@'],
        ['leetspeak con números', 'm1erd4'],
        ['letras repetidas', 'puuuuuta'],
        ['letras repetidas', 'mieeeerdaaa'],
        ['mayúsculas mezcladas', 'PeNdEjO'],
        ['carácter invisible', 'pu​ta'],
        ['homóglifo cirílico', 'рuta'],
        ['ancho completo', 'ｐｕｔａ'],
        ['mención', '@pendejo']
    ])('%s: "%s"', (_, text) => {
        expect(filter.hasProfanity(text)).toBe(true);
    });
});

describe('variantes', () => {
    it.each([
        ['plural', 'pendejos'],
        ['plural -es', 'cabrones'],
        ['femenino', 'pendeja'],
        ['femenino de palabra en consonante', 'cabrona'],
        ['femenino plural', 'cabronas'],
        ['diminutivo', 'pendejito'],
        ['diminutivo plural', 'pendejitas'],
        ['aumentativo', 'putazo'],
        ['plural en -as', 'idiotas']
    ])('%s: "%s"', (_, text) => {
        expect(filter.hasProfanity(text)).toBe(true);
    });

    it('detectVariants: false solo detecta la forma exacta', () => {
        const strict = createFilter({ detectVariants: false });
        expect(strict.hasProfanity('pendejo')).toBe(true);
        expect(strict.hasProfanity('pendejos')).toBe(false);
    });
});

describe('palabras separadas', () => {
    it.each([
        'p u t a',
        'p.u.t.a',
        'm-i-e-r-d-a',
        'p_e_n_d_e_j_o',
        'pu ta',
        'h d p',
        'eres una p u t a'
    ])('detecta "%s"', (text) => {
        expect(filter.hasProfanity(text)).toBe(true);
    });

    it('conserva los separadores al censurar', () => {
        expect(filter.clean('p.u.t.a')).toBe('*.*.*.*');
        expect(filter.clean('la p u t a madre')).toBe('la * * * * madre');
    });

    it('detectSpaced: false no las detecta', () => {
        const noSpaced = createFilter({ detectSpaced: false });
        expect(noSpaced.hasProfanity('p u t a')).toBe(false);
    });
});

describe('frases', () => {
    it('detecta frases cuyas palabras sueltas son inofensivas', () => {
        expect(filter.hasProfanity('la concha de tu madre')).toBe(true);
        expect(filter.clean('la concha de tu madre')).toBe('la ****** ** ** *****');
    });

    it('no censura las palabras sueltas de la frase', () => {
        expect(filter.hasProfanity('encontré una concha en la playa')).toBe(false);
        expect(filter.hasProfanity('me caso en junio')).toBe(false);
    });
});

describe('falsos positivos', () => {
    it.each([
        'Mi computadora es nueva',
        'Tuvimos una disputa',
        'Viajé al Putumayo',
        'Me puse la pijama',
        'Cuidado con el cono de tráfico',
        'Un carajillo, por favor',
        'Ese chico es muy pijo',
        'La impresora HP no funciona',
        'Hola, ¿cómo estás?',
        'a mi me da igual',
        'y a la casa',
        'Me gusta la pera',
        'Estoy en el Perú',
        'Lee la escritura',
        'Necesito un culote para la bici',
        'el ojo de la tormenta',
        '1 2 3 4 5'
    ])('no censura "%s"', (text) => {
        expect(filter.clean(text)).toBe(text);
    });
});

describe('opciones', () => {
    it('words añade palabras', () => {
        const custom = createFilter({ words: ['perra'] });
        expect(custom.hasProfanity('perra')).toBe(true);
        expect(custom.hasProfanity('perrrrra')).toBe(true);
        expect(custom.hasProfanity('pera')).toBe(false);
    });

    it('allow permite palabras', () => {
        const custom = createFilter({ allow: ['pinche'] });
        expect(custom.hasProfanity('el pinche de cocina')).toBe(false);
    });

    it('useDefaults: false usa solo la lista propia', () => {
        const custom = createFilter({ useDefaults: false, words: ['caca'] });
        expect(custom.hasProfanity('puta')).toBe(false);
        expect(custom.hasProfanity('caca')).toBe(true);
    });

    it('replacement cambia el carácter de censura', () => {
        const custom = createFilter({ replacement: '#' });
        expect(custom.clean('pendejo')).toBe('#######');
    });

    it('replacement de más de un carácter lanza un error', () => {
        expect(() => createFilter({ replacement: '**' })).toThrow(TypeError);
    });
});

describe('API', () => {
    it('check devuelve las coincidencias con su posición', () => {
        const result = filter.check('hola pendejo, qué mierda');
        expect(result.isClean).toBe(false);
        expect(result.matches).toEqual([
            { text: 'pendejo', word: 'pendejo', start: 5, end: 12 },
            { text: 'mierda', word: 'mierda', start: 18, end: 24 }
        ]);
    });

    it('addWords, removeWords y allowWords modifican la lista', () => {
        const custom = createFilter({ useDefaults: false });
        custom.addWords('tonto', 'cara de papa');
        expect(custom.hasProfanity('tontos')).toBe(true);
        expect(custom.hasProfanity('eres cara de papa')).toBe(true);

        custom.removeWords('tonto');
        expect(custom.hasProfanity('tonto')).toBe(false);

        custom.addWords('cola');
        custom.allowWords('cola');
        expect(custom.hasProfanity('cola')).toBe(false);
    });

    it('clean y hasProfanity por defecto', () => {
        expect(clean('qué mierda')).toBe('qué ******');
        expect(hasProfanity('hola')).toBe(false);
    });

    it('acepta texto vacío o que no es texto', () => {
        expect(filter.clean('')).toBe('');
        expect(filter.check(undefined as unknown as string).isClean).toBe(true);
    });

    it('censura varias palabras en un mensaje', () => {
        expect(filter.clean('PUTA madre, pendejo de mierda')).toBe('**** madre, ******* de ******');
    });

    it('analiza un mensaje de 500 caracteres rápido', () => {
        const text = 'hola que tal pendejo esto es una prueba p u t a '.repeat(10).slice(0, 500);
        const start = performance.now();
        for (let i = 0; i < 100; i++) filter.clean(text);
        expect((performance.now() - start) / 100).toBeLessThan(10);
    });
});
