import { describe, expect, it } from 'vitest';
import { normalize, collapseToOne, collapseToTwo, surfaceForms } from '../src/normalize.js';

describe('normalize', () => {
    it('pasa a minúsculas y quita tildes', () => {
        expect(normalize('ESTÚPIDO')).toBe('estupido');
        expect(normalize('Imbécil')).toBe('imbecil');
    });

    it('conserva la ñ', () => {
        expect(normalize('COÑO')).toBe('coño');
        expect(normalize('cono')).toBe('cono');
    });

    it('quita tildes escritas como carácter separado (NFD)', () => {
        expect(normalize('estúpido')).toBe('estupido');
        expect(normalize('coño')).toBe('coño');
    });

    it('convierte leetspeak', () => {
        expect(normalize('p3nd3j0')).toBe('pendejo');
        expect(normalize('put@')).toBe('puta');
        expect(normalize('m1erd4')).toBe('mierda');
        expect(normalize('$uc10')).toBe('sucio');
    });

    it('convierte homóglifos cirílicos', () => {
        expect(normalize('рuta')).toBe('puta'); // р cirílica
    });

    it('quita caracteres invisibles', () => {
        expect(normalize('pu​ta')).toBe('puta');
        expect(normalize('pu­ta')).toBe('puta');
    });

    it('normaliza letras de ancho completo', () => {
        expect(normalize('ｐｕｔａ')).toBe('puta');
    });
});

describe('repeticiones', () => {
    it('collapseToTwo conserva dobles legítimas', () => {
        expect(collapseToTwo('perrrrra')).toBe('perra');
        expect(collapseToTwo('carro')).toBe('carro');
    });

    it('collapseToOne reduce todo a una letra', () => {
        expect(collapseToOne('puuuta')).toBe('puta');
    });

    it('surfaceForms incluye las tres formas', () => {
        expect(surfaceForms('puuuta')).toEqual(expect.arrayContaining(['puuuta', 'puuta', 'puta']));
    });
});
