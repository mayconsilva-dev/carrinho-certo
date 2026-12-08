// Rode com: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { lerNfce } = require('../logica.js');

// chave de exemplo com dígito verificador válido: SP, 11/2026, CNPJ 12345678000195, modelo 65
const base = '35261112345678000195650010000012341000012345'.slice(0, 43);
const dv = (() => { let s = 0, w = 2; for (let i = 42; i >= 0; i--) { s += +base[i] * w; w = w === 9 ? 2 : w + 1 } const r = s % 11; return r < 2 ? 0 : 11 - r })();
const CHAVE = base + dv;

test('QR online: só a chave', () => {
  const r = lerNfce(`https://www.nfce.fazenda.sp.gov.br/qrcode?p=${CHAVE}|2|1|1|ABCDEF`);
  assert.equal(r.chave, CHAVE);
  assert.equal(r.cnpj, '12345678000195');
  assert.equal(r.ano, 2026); assert.equal(r.mes, 11);
  assert.equal(r.dia, null); assert.equal(r.total, null);
  assert.match(r.url, /^https:/);
});

test('QR offline traz dia e total', () => {
  const r = lerNfce(`http://x.gov.br/nfce?p=${CHAVE}|2|1|07|123.45|6162|1|HASH`);
  assert.equal(r.dia, 7); assert.equal(r.total, 123.45);
});

test('QR versão 1 traz vNF', () => {
  const r = lerNfce(`http://x.gov.br/nfce?chNFe=${CHAVE}&nVersao=100&tpAmb=1&vNF=88.10&cHashQRCode=X`);
  assert.equal(r.total, 88.10);
});

test('chave digitada com espaços', () => {
  const r = lerNfce(CHAVE.replace(/(\d{4})/g, '$1 '));
  assert.equal(r.chave, CHAVE); assert.equal(r.url, null);
});

test('erros', () => {
  assert.ok(lerNfce('oi').erro);
  const errada = CHAVE.slice(0, 43) + ((+CHAVE[43] + 1) % 10);
  assert.match(lerNfce(errada).erro, /não confere/);
});
