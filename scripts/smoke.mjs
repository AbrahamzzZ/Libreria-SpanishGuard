import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const esm = await import('../dist/index.js');
const cjs = createRequire(import.meta.url)('../dist/index.cjs');

for (const [name, lib] of [['ESM', esm], ['CJS', cjs]]) {
    const filter = lib.createFilter();
    assert.equal(filter.clean('Eres un p3nd3j0'), 'Eres un *******', `${name}: leetspeak`);
    assert.equal(filter.clean('p.u.t.a'), '*.*.*.*', `${name}: separadas`);
    assert.equal(filter.clean('Mi computadora'), 'Mi computadora', `${name}: falso positivo`);
    assert.equal(lib.hasProfanity('cabrones'), true, `${name}: plural`);
    console.log(`${name} OK`);
}

console.log(`Node ${process.version}: paquete compilado correcto`);
