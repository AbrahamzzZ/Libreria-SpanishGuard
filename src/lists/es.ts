/**
 * Lista base de groserías en español.
 *
 * - Se escribe la forma base (masculino o femenino, singular): los plurales,
 *   el otro género, diminutivos y aumentativos se detectan solos.
 * - Las tildes, mayúsculas y leetspeak no importan.
 * - Las frases de varias palabras sirven para expresiones cuyas palabras
 *   sueltas son inofensivas ("concha" = caparazón).
 * - Se excluyen a propósito palabras con un significado común inofensivo
 *   ("perra", "zorra", "polla", "monda", "gonorrea"…). Quien las necesite
 *   puede añadirlas con la opción `words`.
 */
export const spanishWords: readonly string[] = [
    // Generales
    'puta', 'puto', 'putear', 'putada', 'hijueputa', 'hijoputa', 'malparido', 'malnacido',
    'mierda', 'carajo', 'coño', 'joder', 'jodido', 'cabron', 'pendejo', 'pendejada',
    'idiota', 'estupido', 'imbecil', 'culo', 'culero', 'ojete', 'follar', 'puñeta',
    'mamada', 'mamon', 'verga', 'mamaverga', 'careverga', 'pija', 'gilipollas',
    'maricon', 'marica',

    // México
    'chingar', 'chinga', 'chingada', 'chingado', 'chingadera', 'pinche', 'mamaguevo',

    // Ecuador, Perú, Chile, Colombia
    'huevon', 'guevon', 'weon', 'cojudo', 'chucha', 'conchetumare', 'conchesumadre',
    'culiao', 'culiado', 'pajero', 'pajudo', 'verguero',

    // Abreviaturas ("hp" no: es también la marca de impresoras)
    'hdp', 'ctm', 'csm', 'ptm', 'alv', 'vrg', 'mrd',

    // Frases
    'concha de tu madre', 'concha tu madre', 'me cago en', 'chucha de tu madre'
];

/**
 * Palabras inofensivas que las reglas de variantes confundirían con una
 * bloqueada: "pijo" (presumido) sale de cambiar el género de "pija".
 */
export const spanishAllow: readonly string[] = ['pijo', 'pijos', 'culote', 'culotes'];
