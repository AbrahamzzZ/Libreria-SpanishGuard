# filtro-groseria

Filtro de groserías pensado para el **español**. Detecta las formas con las que
la gente intenta saltarse un filtro simple, sin censurar palabras normales.

```js
import { clean } from 'filtro-groseria';

clean('Eres un P3ND3J0S');       // 'Eres un ********'
clean('p.u.t.a');                // '*.*.*.*'
clean('Mi computadora es nueva'); // 'Mi computadora es nueva'
```

## Qué detecta

| Caso | Ejemplo | Detecta |
|---|---|---|
| Mayúsculas y tildes | `ESTÚPIDO`, `imbécil` 
| Leetspeak | `p3nd3j0`, `put@`, `m1erd4` 
| Letras repetidas | `puuuuta`, `mieeerda`
| Plurales | `pendejos`, `cabrones`
| Género | `pendeja`, `cabrona`
| Diminutivos y aumentativos | `pendejito`, `putazo`
| Palabras separadas | `p u t a`, `p.u.t.a`, `pu ta`
| Caracteres invisibles | `pu\u200Bta` (espacio de ancho cero)
| Letras de otros alfabetos | `рuta` (con «р» cirílica)
| Frases | `concha de tu madre`

Y **no** censura palabras que contienen o se parecen a una grosería:
`computadora`, `disputa`, `Putumayo`, `pijama`, `cono` (≠ `coño`), `carajillo`,
`pera` (≠ `perra`), `impresora HP`…

## Instalación

```bash
npm install filtro-groseria
```

Mientras no esté publicada en npm, se puede instalar desde GitHub:

```bash
npm install github:AbrahamzzZ/filtro-groseria
```

Requiere Node.js 18 o superior. No tiene dependencias y funciona con `import`
y con `require`.

## Uso

### Funciones rápidas

```js
import { clean, hasProfanity } from 'filtro-groseria';

clean('qué mierda');   // 'qué ******'
hasProfanity('hola');  // false
```

### Filtro configurable

```js
import { createFilter } from 'filtro-groseria';

const filter = createFilter({
  words: ['perra'],       // añadir palabras o frases
  allow: ['pinche'],      // permitir palabras ("el pinche de cocina")
  replacement: '#'
});

filter.clean('perrrra');  // '#######'

filter.check('hola pendejo');
// {
//   isClean: false,
//   matches: [{ text: 'pendejo', word: 'pendejo', start: 5, end: 12 }]
// }
```

### Opciones

| Opción | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `words` | `string[]` | `[]` | Palabras o frases a bloquear, además de la lista por defecto |
| `allow` | `string[]` | `[]` | Palabras permitidas aunque coincidan con una bloqueada |
| `useDefaults` | `boolean` | `true` | Incluir la lista de español por defecto |
| `replacement` | `string` | `'*'` | Carácter de censura (uno solo) |
| `detectVariants` | `boolean` | `true` | Detectar plurales, género, diminutivos y aumentativos |
| `detectSpaced` | `boolean` | `true` | Detectar palabras separadas (`p u t a`) |

### Métodos del filtro

| Método | Devuelve | Descripción |
|---|---|---|
| `check(text)` | `{ isClean, matches }` | Analiza el texto y devuelve las coincidencias con su posición |
| `clean(text)` | `string` | Texto con las coincidencias censuradas |
| `hasProfanity(text)` | `boolean` | `true` si hay al menos una coincidencia |
| `addWords(...words)` | `void` | Añade palabras o frases bloqueadas |
| `removeWords(...words)` | `void` | Quita palabras o frases bloqueadas |
| `allowWords(...words)` | `void` | Añade palabras permitidas |

También se exportan `spanishWords` y `spanishAllow` (las listas por defecto) y
`normalize` (la función de normalización).

## Cómo funciona

1. **Separa el texto en palabras**, guardando su posición original.
2. **Normaliza cada palabra:** minúsculas, sin tildes (pero conservando la `ñ`,
   porque `coño` ≠ `cono`), sin caracteres invisibles, con homóglifos y
   leetspeak convertidos a letras latinas.
3. **Reduce letras repetidas** de dos maneras (`puuuta` → `puta`, `perrrra` →
   `perra`) para no confundir `pera` con `perra`.
4. **Genera posibles palabras base:** quita plurales, diminutivos y
   aumentativos y prueba el otro género.
5. **Busca en la lista** con un `Set`: el coste no crece con el tamaño de la
   lista.
6. **Detecta frases** de varias palabras y **palabras partidas** en fragmentos
   cortos (`p u t a`, `pu ta`).

Las palabras se comparan **completas**: `computadora` nunca coincide con
`puta`, aunque la contenga.

## La lista por defecto

Está en [`src/lists/es.ts`](src/lists/es.ts) e incluye groserías generales y
regionales (México, Ecuador, Perú, Chile, Colombia, España).

Se excluyen a propósito palabras con un significado común inofensivo, como
`perra`, `zorra`, `polla`, `monda` o `gonorrea`. Si tu caso las necesita,
añádelas con `words`.

## Limitaciones

Ningún filtro de palabras es perfecto, y este es una ayuda para moderar, no un
sustituto de la moderación humana:

- No entiende el contexto: `pinche` es también un ayudante de cocina (se puede
  permitir con `allow`).
- No detecta faltas de ortografía intencionadas que cambian letras
  (`pemdejo`) ni conjugaciones de verbos más allá de las de la lista.
- Las palabras partidas solo se detectan si cada fragmento tiene 1 o 2 letras.

## Desarrollo

```bash
npm install
npm test           # pruebas (Vitest)
npm run typecheck  # comprobación de tipos
npm run build      # compila a dist/ (ESM, CommonJS y tipos)
```

Las herramientas de desarrollo requieren Node.js 22 o superior.

### Contribuir

¿Encontraste una grosería que no se detecta o una palabra normal que se
censura? Abre un issue con el ejemplo o un pull request que añada:

1. La palabra en [`src/lists/es.ts`](src/lists/es.ts) (o en `spanishAllow` si
   es un falso positivo).
2. Un caso de prueba en [`test/filter.test.ts`](test/filter.test.ts).

## Licencia

[MIT](LICENSE)
