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

  /* ---------- Voz: "dois quilos de arroz a seis e noventa" ---------- */
  var tira = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '') };
  var NUM = {
    zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9,
    dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezasseis: 16,
    dezessete: 17, dezassete: 17, dezoito: 18, dezenove: 19, dezanove: 19, vinte: 20, trinta: 30, quarenta: 40,
    cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100
  };
  // palavra -> [unidade do app, fator]
  var UNID = {
    quilo: ['kg', 1], quilos: ['kg', 1], kilo: ['kg', 1], kilos: ['kg', 1], quilograma: ['kg', 1], quilogramas: ['kg', 1], kg: ['kg', 1],
    grama: ['kg', 0.001], gramas: ['kg', 0.001], g: ['kg', 0.001],
    litro: ['L', 1], litros: ['L', 1], l: ['L', 1], mililitro: ['L', 0.001], mililitros: ['L', 0.001], ml: ['L', 0.001],
    unidade: ['un', 1], unidades: ['un', 1], un: ['un', 1],
    pacote: ['pct', 1], pacotes: ['pct', 1], pct: ['pct', 1],
    duzia: ['dz', 1], duzias: ['dz', 1], dz: ['dz', 1],
    caixa: ['cx', 1], caixas: ['cx', 1], cx: ['cx', 1]
  };
  var MARCA_PRECO = { a: 1, por: 1, custa: 1, custando: 1 };
  var IGNORA_PRECO = { 'r$': 1, e: 1, real: 1, reais: 1, centavo: 1, centavos: 1, com: 1 };

  function numTok(t) {
    if (/^\d+([.,]\d+)?$/.test(t)) return Number(t.replace(',', '.'));
    return NUM[t];
  }
  /* lê um número em toks[i]; junta "vinte e quatro". Devolve [valor, próximo índice] ou null */
  function lerNumero(toks, i) {
    var v = numTok(toks[i]);
    if (v == null) return null;
    if (NUM[toks[i]] >= 20 && NUM[toks[i]] % 10 === 0 && NUM[toks[i]] < 100 && toks[i + 1] === 'e' && NUM[toks[i + 2]] > 0 && NUM[toks[i + 2]] < 10) {
      return [v + NUM[toks[i + 2]], i + 3];
    }
    return [v, i + 1];
  }
  /* "seis e noventa", "doze reais e noventa centavos", "8,49", "r$ 3" */
  function lerPreco(toks) {
    var nums = [], i = 0, temReais = false, temCent = false;
    while (i < toks.length) {
      var t = toks[i];
      if (IGNORA_PRECO[t]) { if (t === 'real' || t === 'reais') temReais = true; if (t === 'centavo' || t === 'centavos') temCent = true; i++; continue }
      var n = lerNumero(toks, i);
      if (!n) break;
      nums.push(n[0]); i = n[1];
    }
    if (nums.length === 1) return Math.round((temCent && !temReais ? nums[0] / 100 : nums[0]) * 100) / 100;
    if (nums.length === 2 && nums[1] < 100 && nums[1] % 1 === 0 && nums[0] % 1 === 0) return Math.round(nums[0] * 100 + nums[1]) / 100;
    return null;
  }
  function singular(p) {
    if (/[õã]es$/.test(p)) return p.slice(0, -3) + 'ão';
    if (/[^s]s$/.test(p) && p.length > 3) return p.slice(0, -1);
    return p;
  }

  /* Devolve {produto, quantidade, unidade (null se não foi dita), preco (null se não foi dito)} */
  function lerFala(texto) {
    var orig = String(texto || '').toLowerCase()
      .replace(/r\$\s*/g, ' r$ ').replace(/(\d)([a-zà-ú])/g, '$1 $2')
      .replace(/[!?;:"]/g, ' ').replace(/\.(\s|$)/g, ' ')
      .split(/\s+/).filter(Boolean);
    var toks = orig.map(tira);
    // preço: depois do último "a", "por" ou "R$" seguido de número
    var fim = toks.length, preco = null;
    for (var k = toks.length - 1; k >= 0; k--) {
      var ini = MARCA_PRECO[toks[k]] ? k + 1 : (toks[k] === 'r$' ? k : -1);
      if (ini < 0) continue;
      var j = ini; if (toks[j] === 'r$') j++;
      if (numTok(toks[j]) == null) continue;
      var p = lerPreco(toks.slice(ini));
      if (p != null) { preco = p; fim = k > 0 && toks[k] === 'r$' && MARCA_PRECO[toks[k - 1]] ? k - 1 : k; break }
    }
    // quantidade e unidade no começo
    var i = 0, qtd = null, un = null;
    if (toks[0] === 'meio' || toks[0] === 'meia') { qtd = 0.5; i = 1 }
    else {
      var n = lerNumero(toks, 0);
      if (n && n[1] < fim) { qtd = n[0]; i = n[1] }
    }
    if (UNID[toks[i]] && i < fim) {
      var u = UNID[toks[i]];
      un = u[0]; i++;
      if (qtd == null) qtd = 1;
      if (toks[i] === 'e' && (toks[i + 1] === 'meio' || toks[i + 1] === 'meia')) { qtd += 0.5; i += 2 }
      qtd = Math.round(qtd * u[1] * 1000) / 1000;
    }
    if (/^(de|do|da|dos|das)$/.test(toks[i]) && (qtd != null || un)) i++;
    var nome = orig.slice(i, fim);
    if (!un && qtd > 1 && nome.length) nome[0] = singular(nome[0]);
    nome = nome.join(' ');
    return {
      produto: nome.charAt(0).toUpperCase() + nome.slice(1),
      quantidade: qtd == null ? 1 : qtd,
      unidade: un,
      preco: preco
    };
  }

  /* ---------- NFC-e: o que dá para tirar do QR Code sem internet ---------- */
  function dvChave(c) {
    var soma = 0, peso = 2;
    for (var i = 42; i >= 0; i--) { soma += Number(c[i]) * peso; peso = peso === 9 ? 2 : peso + 1 }
    var r = soma % 11;
    return r < 2 ? 0 : 11 - r;
  }
  /* texto: link do QR Code ou a chave de 44 dígitos. Devolve {erro} ou
     {chave, url (ou null), cnpj, ano, mes, dia (ou null), total (ou null)} */
  function lerNfce(texto) {
    var t = String(texto || '').trim(), url = /^https?:\/\//i.test(t) ? t : null;
    var p = (t.match(/[?&]p=([^&#]+)/i) || [])[1];
    var partes = p ? decodeURIComponent(p).split('|') : [];
    var chave = (partes[0] || (t.match(/chNFe=(\d{44})/i) || [])[1] || t).replace(/\D/g, '');
    if (chave.length !== 44) return { erro: 'Não achei a chave da nota. Cole o link do QR Code ou os 44 números da chave de acesso.' };
    if (dvChave(chave) !== Number(chave[43])) return { erro: 'A chave de acesso não confere. Confira os 44 números.' };
    var dia = null, total = null;
    if (partes.length >= 8) { dia = Number(partes[3]); total = Number(partes[4]) } // QR de contingência (offline) traz dia e valor
    var v1 = t.match(/[?&]vNF=([\d.]+)/i); // QR antigo (versão 1)
    if (total == null && v1) total = Number(v1[1]);
    return {
      chave: chave, url: url,
      cnpj: chave.slice(6, 20),
      ano: 2000 + Number(chave.slice(2, 4)), mes: Number(chave.slice(4, 6)),
      dia: dia >= 1 && dia <= 31 ? dia : null,
      total: total > 0 ? total : null
    };
  }

  var api = { compararOpcoes: compararOpcoes, lerFala: lerFala, lerNfce: lerNfce };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Logica = api;
})(this);
