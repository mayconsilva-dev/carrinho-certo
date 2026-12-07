// Rode com: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { compararOpcoes } = require('../logica.js');

const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);

test('500 g a R$ 4,99 contra 1 kg a R$ 8,90', () => {
  const r = compararOpcoes([{ size: 500, unit: 'g', price: 4.99 }, { size: 1, unit: 'kg', price: 8.90 }]);
  assert.equal(r.base, 'kg');
  perto(r.itens[0].porBase, 9.98);
  perto(r.itens[1].porBase, 8.90);
  assert.deepEqual(r.baratas, [1]);
  assert.deepEqual(r.caras, [0]);
  perto(r.economia, (9.98 - 8.90) / 9.98 * 100); // ≈ 10,8%
});

test('ml e L viram preço por litro', () => {
  const r = compararOpcoes([{ size: 900, unit: 'ml', price: 7.2 }, { size: 2, unit: 'L', price: 15 }, { size: 500, unit: 'ml', price: 3.5 }]);
  assert.equal(r.base, 'L');
  perto(r.itens[0].porBase, 8);
  perto(r.itens[1].porBase, 7.5);
  perto(r.itens[2].porBase, 7);
  assert.deepEqual(r.baratas, [2]);
  assert.deepEqual(r.caras, [0]);
});

test('unidades: pacote com 12 contra com 30', () => {
  const r = compararOpcoes([{ size: 12, unit: 'un', price: 9.6 }, { size: 30, unit: 'un', price: 21 }]);
  assert.equal(r.base, 'un');
  assert.deepEqual(r.baratas, [1]);
  perto(r.economia, (0.8 - 0.7) / 0.8 * 100);
});

test('empate: mesmo preço por kg', () => {
  const r = compararOpcoes([{ size: 500, unit: 'g', price: 5 }, { size: 1, unit: 'kg', price: 10 }]);
  assert.deepEqual(r.baratas, [0, 1]);
  assert.equal(r.economia, 0);
});

test('empate parcial entre as mais baratas', () => {
  const r = compararOpcoes([{ size: 1, unit: 'kg', price: 8 }, { size: 2, unit: 'kg', price: 16 }, { size: 1, unit: 'kg', price: 10 }]);
  assert.deepEqual(r.baratas, [0, 1]);
  perto(r.economia, 20);
});

test('peso com volume não compara', () => {
  const r = compararOpcoes([{ size: 1, unit: 'kg', price: 8 }, { size: 1, unit: 'L', price: 8 }]);
  assert.match(r.erro, /peso com volume/);
});

test('precisa de 2 opções e tamanho válido', () => {
  assert.ok(compararOpcoes([{ size: 1, unit: 'kg', price: 8 }]).erro);
  assert.ok(compararOpcoes([{ size: 0, unit: 'kg', price: 8 }, { size: 1, unit: 'kg', price: 8 }]).erro);
  assert.ok(compararOpcoes([{ size: 1, unit: 'kg', price: NaN }, { size: 1, unit: 'kg', price: 8 }]).erro);
});
