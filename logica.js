/* Contas puras do Carrinho Certo (sem DOM). Usado pela página e pelos testes em Node. */
(function (raiz) {
  'use strict';

  /* ---------- Qual compensa mais? ---------- */
  // unidade de entrada -> [família, unidade base, quantas cabem na base]
  var MEDIDAS = {
    g: ['peso', 'kg', 1000], kg: ['peso', 'kg', 1],
    ml: ['volume', 'L', 1000], L: ['volume', 'L', 1],
    un: ['unidade', 'un', 1]
  };

  /* opcoes: [{size, unit, price}] (números). Devolve {erro} ou
     {base, itens:[{indice, porBase}], baratas:[índices], caras:[índices], economia:%} */
  function compararOpcoes(opcoes) {
    var validas = [];
    for (var i = 0; i < opcoes.length; i++) {
      var o = opcoes[i], m = MEDIDAS[o.unit];
      if (!m) return { erro: 'Unidade desconhecida na opção ' + (i + 1) + '.' };
      if (!(o.size > 0) || !(o.price >= 0)) return { erro: 'Na opção ' + (i + 1) + ', informe tamanho maior que zero e o preço.' };
      validas.push({ indice: i, fam: m[0], base: m[1], porBase: o.price / (o.size / m[2]) });
    }
    if (validas.length < 2) return { erro: 'Preencha pelo menos 2 opções para comparar.' };
    var fam = validas[0].fam;
    if (validas.some(function (v) { return v.fam !== fam })) {
      return { erro: 'Não dá para comparar ' + validas.map(function (v) { return v.fam }).filter(function (f, k, a) { return a.indexOf(f) === k }).join(' com ') + '. Use a mesma medida em todas as opções (por exemplo g e kg, ou ml e L).' };
    }
    // compara em centavos por unidade base, para empates não dependerem de arredondamento
    var cent = function (v) { return Math.round(v.porBase * 100) };
    var min = Math.min.apply(null, validas.map(cent)), max = Math.max.apply(null, validas.map(cent));
    return {
      base: validas[0].base,
      itens: validas.map(function (v) { return { indice: v.indice, porBase: v.porBase } }),
      baratas: validas.filter(function (v) { return cent(v) === min }).map(function (v) { return v.indice }),
      caras: validas.filter(function (v) { return cent(v) === max }).map(function (v) { return v.indice }),
      economia: max > 0 ? (max - min) / max * 100 : 0
    };
  }

  var api = { compararOpcoes: compararOpcoes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Logica = api;
})(this);
