// Rode com: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { lerFala } = require('../logica.js');

const casos = [
  // [fala, produto, quantidade, unidade, preço]
  ['dois quilos de arroz a seis e noventa', 'Arroz', 2, 'kg', 6.90],
  ['três leites a cinco e quarenta e nove', 'Leite', 3, null, 5.49],
  ['meio quilo de café por vinte e quatro e noventa', 'Café', 0.5, 'kg', 24.90],
  ['uma dúzia de ovos a doze reais e noventa centavos', 'Ovos', 1, 'dz', 12.90],
  ['detergente a dois e cinquenta e nove', 'Detergente', 1, null, 2.59],
  ['2 kg de feijão a 8,49', 'Feijão', 2, 'kg', 8.49],
  ['2kg de feijão a R$ 8,49', 'Feijão', 2, 'kg', 8.49],
  ['um litro de leite a quatro e noventa e nove', 'Leite', 1, 'L', 4.99],
  ['meia dúzia de ovos a seis reais', 'Ovos', 0.5, 'dz', 6],
  ['dois pacotes de macarrão a três e vinte e nove', 'Macarrão', 2, 'pct', 3.29],
  ['uma caixa de leite a cinquenta e nove e noventa', 'Leite', 1, 'cx', 59.90],
  ['quatro unidades de sabonete a um real e oitenta e cinco centavos', 'Sabonete', 4, 'un', 1.85],
  ['um quilo e meio de batata a cinco e quarenta', 'Batata', 1.5, 'kg', 5.40],
  ['quinhentos gramas de presunto a doze', 'Quinhentos gramas de presunto', 1, null, 12], // "quinhentos" passa de 100: não é número
  ['500 gramas de presunto a 39,90 o quilo', 'Presunto', 0.5, 'kg', 39.90],
  ['dois pães a cem', 'Pão', 2, null, 100],
  ['banana a noventa centavos', 'Banana', 1, null, 0.90],
  ['vinte e cinco limões a dez', 'Limão', 25, null, 10],
  ['açúcar', 'Açúcar', 1, null, null],
  ['dois quilos de farinha de mandioca a sete e quinze', 'Farinha de mandioca', 2, 'kg', 7.15],
  ['papel toalha r$ 6,50', 'Papel toalha', 1, null, 6.50],
  ['cerveja a 3.49', 'Cerveja', 1, null, 3.49],
];

for (const [fala, produto, quantidade, unidade, preco] of casos) {
  test(fala, () => {
    assert.deepEqual(lerFala(fala), { produto, quantidade, unidade, preco });
  });
}

test('texto vazio não quebra', () => {
  assert.deepEqual(lerFala(''), { produto: '', quantidade: 1, unidade: null, preco: null });
});
