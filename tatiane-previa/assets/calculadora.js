/* Calculadora de reajuste de plano de saúde (Tatiane Morente Advocacia)
   Índices ANS: atualizar a linha ANS todo ano (o novo sai em maio/junho). Ex.: acrescentar 2027:X.XX
   Nada do que a pessoa digita sai do navegador. */
(function () {
  var ANS = {2000:5.42,2001:8.71,2002:7.69,2003:9.27,2004:11.75,2005:11.69,2006:8.89,2007:5.76,2008:5.48,2009:6.76,2010:6.73,2011:7.69,2012:7.93,2013:9.04,2014:9.65,2015:13.55,2016:13.57,2017:13.55,2018:10,2019:7.35,2020:8.14,2021:-8.19,2022:15.5,2023:9.63,2024:6.91,2025:6.06,2026:5.11};
  var MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  var $ = function (i) { return document.getElementById(i); };
  var brl = function (v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var pct = function (v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'; };
  var now = new Date(), CY = now.getFullYear(), CM = now.getMonth() + 1;
  var anos = Object.keys(ANS).map(Number);
  var lastCycle = Math.max.apply(null, anos);
  var cycleOf = function (y, m) { return m >= 5 ? y : y - 1; };
  var WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>';
  // Mensagem do WhatsApp: resultado da simulação + de onde a pessoa veio (Perfil/busca do Google)
  function waLink(msg) {
    var o = window.tmOrigem;
    if (o === 'perfil') msg += ' (Encontrei seu site no Google.)';
    if (o === 'organico') msg += ' (Encontrei seu site pesquisando no Google.)';
    var url = window.tmWA ? window.tmWA(msg) : 'https://wa.me/5547996948383?text=' + encodeURIComponent(msg);
    return '<div class="r-acao"><a class="btn" href="' + url + '" target="_blank" rel="noopener">' + WA_SVG + 'Quero que a Dra. Tatiane analise meu caso</a>' + REFAZER + '</div><p class="hint2" style="text-align:center">Se o link não abrir, chame no (47) 99694-8383.</p>';
  }

  $('mes').innerHTML = '<option value="">Escolha o mês</option>' + MESES.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m[0].toUpperCase() + m.slice(1) + '</option>'; }).join('');
  var ys = '<option value="">Escolha o ano</option>'; for (var y = CY; y >= 1995; y--) ys += '<option value="' + y + '">' + y + '</option>'; $('ano').innerHTML = ys;

  // gráfico dos índices
  var mx = Math.max.apply(null, anos.map(function (k) { return ANS[k]; })), mn = Math.min(0, Math.min.apply(null, anos.map(function (k) { return ANS[k]; })));
  $('cols').innerHTML = anos.map(function (k) { var v = ANS[k], h = Math.abs(v) / (mx - mn) * 100; return '<div class="' + (v < 0 ? 'neg' : '') + (k == lastCycle ? ' cur' : '') + '" style="height:' + Math.max(h, 1.5) + '%" title="' + k + '/' + (k + 1) + ': ' + pct(v) + '"><span>' + String(v).replace('.', ',') + '</span></div>'; }).join('');
  $('yrs').innerHTML = anos.map(function (k) { return '<span>' + String(k).slice(2) + '</span>'; }).join('');

  var tab = function (a) { $('tA').setAttribute('aria-selected', a); $('tF').setAttribute('aria-selected', !a); $('fA').hidden = !a; $('fF').hidden = a; };
  $('tA').onclick = function () { tab(true); }; $('tF').onclick = function () { tab(false); };
  $('fx').onchange = function () { $('fxBox').hidden = $('fx').value !== '1'; };
  $('okA').onchange = function () { $('goA').disabled = !$('okA').checked; };
  $('okF').onchange = function () { $('goF').disabled = !$('okF').checked; };

  var TIPO = { ind: 'individual ou familiar', ade: 'coletivo por adesão', pme: 'coletivo empresarial com até 29 vidas', emp: 'coletivo empresarial com 30 vidas ou mais' };

  var REFAZER = '<button class="refazer" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Refazer o cálculo</button>';

  // Etapas: dados -> "Calculando" (logo se completando) -> resultado; "Refazer" volta com os dados preenchidos
  var cx = $('simular'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, ocupado = false;
  function aoTopo() {
    var t = cx.getBoundingClientRect().top;
    if (t < 80 || innerWidth < 861) cx.scrollIntoView({ block: 'start', behavior: calmo ? 'auto' : 'smooth' });
  }
  function calcular(fn) {
    return function (e) {
      e.preventDefault();
      if (ocupado) return;
      ocupado = true;
      if (document.activeElement) document.activeElement.blur(); // fecha o teclado do celular
      $('calcTxt').textContent = 'Calculando…';
      cx.classList.add('calculando');
      aoTopo();
      setTimeout(function () {
        fn();
        $('dados').hidden = true; $('res').hidden = false;
        cx.classList.remove('calculando'); $('calcTxt').textContent = '';
        var h = $('res').querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
        ocupado = false;
      }, calmo ? 400 : 1300);
    };
  }
  $('res').addEventListener('click', function (e) {
    if (!e.target.closest('.refazer')) return;
    $('res').hidden = true; $('dados').hidden = false;
    aoTopo();
    $($('fA').hidden ? 'tF' : 'tA').focus({ preventScroll: true });
  });
  // Valores: a pessoa digita só os números e a máscara põe ponto e vírgula (231000 -> 2.310,00)
  function num(id) { return parseFloat($(id).value.replace(/\./g, '').replace(',', '.')) || 0; }
  ['vi', 'va'].forEach(function (id) {
    var c = $(id);
    c.addEventListener('input', function () {
      var d = c.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 8);
      c.value = d ? (d / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
      c.setSelectionRange(c.value.length, c.value.length);
    });
  });
  // Percentuais: só números e uma vírgula (o ponto vira vírgula)
  ['fpc', 'fxp'].forEach(function (id) {
    var c = $(id);
    c.addEventListener('input', function () {
      var v = c.value.replace(/\./g, ',').replace(/[^\d,]/g, '').replace(/^(\d{0,4})\d*/, '$1').replace(/^(\d*,\d{0,2}).*$/, '$1');
      if (v !== c.value) c.value = v;
      if (id === 'fpc') c.setCustomValidity(v && !num(id) ? 'Informe um percentual maior que zero.' : '');
    });
  });
  // data de início no futuro: aviso no próprio campo
  var confData = function () { var y = +$('ano').value, m = +$('mes').value; $('mes').setCustomValidity(y === CY && m > CM ? 'A data de início não pode estar no futuro.' : ''); };
  $('mes').addEventListener('change', confData); $('ano').addEventListener('change', confData);

  function calcA() {
    var t = $('tipo').value, m = +$('mes').value, y = +$('ano').value, vi = num('vi'), va = num('va'), fxp = $('fx').value === '1' ? num('fxp') : 0;
    var R = $('res');
    var rows = [], f = 1;
    for (var yy = y + 1; yy < CY || (yy == CY && m <= CM); yy++) { var c = cycleOf(yy, m), v = ANS[c]; if (v === undefined) continue; f *= 1 + v / 100; rows.push({ d: MESES[m - 1] + '/' + yy, c: c, v: v, acc: (f - 1) * 100 }); }
    var n = rows.length;
    var ref = vi * f * (1 + fxp / 100);
    var dif = va - ref, acima = (va / ref - 1) * 100, opTot = (va / vi - 1) * 100, ansTot = (f * (1 + fxp / 100) - 1) * 100;
    // estimativa do que foi pago a mais nos últimos 36 meses (aproximada)
    var est = 0;
    if (n > 0 && dif > 0) {
      var r = Math.pow(va / vi, 1 / n), ansF = 1, k = 0, mm = m, tot = (CY - y) * 12 + (CM - m) + 1;
      for (var i = 0; i < tot; i++) {
        if (i > 0 && mm === m) { k++; if (k <= n) ansF *= 1 + rows[k - 1].v / 100; }
        if (tot - i <= 36) { var kk = Math.min(k, n); est += Math.max(0, vi * Math.pow(r, kk) - vi * ansF * Math.pow(1 + fxp / 100, kk / n)); }
        mm++; if (mm > 12) mm = 1;
      }
    }
    var mxv = Math.max(va, ref), cls, ver, head;
    if (acima > 2) { cls = 'v-bad'; ver = 'Acima do parâmetro da ANS'; head = 'Sua mensalidade está ' + pct(acima) + ' acima do que seria pelos índices da ANS'; }
    else if (acima > -2) { cls = 'v-mid'; ver = 'Próximo do parâmetro'; head = 'Sua mensalidade está próxima do valor calculado pelos índices da ANS'; }
    else { cls = 'v-ok'; ver = 'Abaixo do parâmetro'; head = 'Sua mensalidade está abaixo do valor calculado pelos índices da ANS'; }
    var notes = {
      ind: 'Nos planos individuais e familiares, o índice da ANS é o teto do reajuste anual. Uma cobrança acima dele, sem outra causa (inclusão de dependente, troca de plano, mudança de faixa etária), merece análise.',
      ade: 'Nos coletivos por adesão, a ANS não fixa teto, mas a operadora precisa demonstrar o cálculo do reajuste. Sem essa demonstração, há decisões judiciais que limitam o aumento aos índices da ANS.',
      pme: 'Contratos com menos de 30 vidas, como os feitos por MEI ou por empresa da própria família, podem ser tratados pela Justiça como "falso coletivo", com a aplicação das regras dos planos individuais.',
      emp: 'Nos coletivos empresariais maiores, o reajuste é negociado, mas precisa ser justificado pela operadora. Aumentos muito acima dos índices de mercado, sem demonstração técnica, podem ser questionados.'
    }[t];
    var msg = 'Olá, Dra. Tatiane! Fiz a simulação de reajuste no site. Plano ' + TIPO[t] + ', início em ' + MESES[m - 1] + '/' + y + ', mensalidade inicial ' + brl(vi) + ' e atual ' + brl(va) + '. Pelos índices da ANS seria ' + brl(ref) + ' (diferença de ' + brl(dif) + ' por mês). Gostaria de uma análise do meu caso.';
    R.innerHTML = '<span class="verdict ' + cls + '">' + ver + '</span>' +
      '<h2>' + head + '</h2>' +
      '<div class="r-num"><div class="cbars"><div class="cbar op"><b><span>Você paga hoje</span><span>' + brl(va) + '</span></b><i style="width:' + (va / mxv * 100) + '%"></i></div>' +
      '<div class="cbar"><b><span>Pelos índices da ANS' + (fxp ? ' + faixa etária' : '') + '</span><span>' + brl(ref) + '</span></b><i style="width:' + (ref / mxv * 100) + '%"></i></div></div>' +
      '<div class="big"><div><strong>' + brl(Math.max(dif, 0)) + '</strong><small>a mais por mês</small></div><div><strong>' + pct(opTot) + '</strong><small>aumento total cobrado</small></div><div><strong>' + pct(ansTot) + '</strong><small>aumento pelo parâmetro ANS</small></div></div></div>' +
      waLink(msg) +
      '<div class="r-det"><details class="exp"><summary>Entenda o resultado</summary>' +
      (dif > 0 && est > 0 ? '<p>Estimativa do que pode ter sido pago a mais nos últimos 3 anos: <b>' + brl(est) + '</b>, sem correção e juros. É um cálculo aproximado: o valor exato sai dos boletos, mês a mês.</p>' : '') +
      '<ul><li>' + notes + '</li>' +
      (y < 1999 ? '<li>Contratos anteriores a 1999 e não adaptados seguem regras próprias. O índice da ANS serve aqui como referência, não como teto automático.</li>' : '') +
      (rows.some(function (r) { return r.c == 2020 || r.c == 2021; }) ? '<li>Os anos de 2020 e 2021 tiveram suspensão e parcelamento de reajustes por causa da pandemia. Parte do aumento cobrado em 2021 pode ser esse parcelamento.</li>' : '') +
      '<li>Aumentos por inclusão de dependentes ou troca de produto não entram neste cálculo.</li></ul></details>' +
      '<details><summary>Ver os ' + n + ' reajustes considerados</summary><div class="scroll"><table><thead><tr><th>Aniversário</th><th>Índice ANS</th><th>Acumulado</th></tr></thead><tbody>' +
      (rows.map(function (r) { return '<tr><td>' + r.d + '</td><td>' + pct(r.v) + '</td><td>' + pct(r.acc) + '</td></tr>'; }).join('') || '<tr><td colspan="3">O contrato ainda não completou um ano.</td></tr>') +
      '</tbody></table></div></details></div>';
  }

  function calcF() {
    var t = $('ftipo').value, per = $('fper').value, id = +$('fid').value, p = num('fpc'), an = +$('fanos').value, cl = $('fcl').value;
    var R = $('res'), bad = [], mid = [], info = [];
    if (an >= 10 && id >= 60) bad.push('<b>Reajuste vedado.</b> A lei proíbe o reajuste por idade para quem tem 60 anos ou mais e está no plano há mais de 10 anos (Lei 9.656/1998, art. 15, parágrafo único).');
    if (per === '04' && id >= 60) bad.push('<b>Reajuste depois dos 59 anos.</b> Nos contratos assinados a partir de 2004, a última faixa começa aos 59 anos, e o Estatuto da Pessoa Idosa proíbe cobrar valores diferentes em razão da idade a partir dos 60.');
    if (cl === 'nao') bad.push('<b>Contrato sem a tabela de faixas.</b> O STJ só admite o reajuste por idade quando ele está previsto no contrato e segue as normas da ANS (Tema 952). Sem as faixas e os percentuais, o aumento pode ser contestado.');
    if (cl === 'ns') info.push('Peça o contrato à operadora: ela deve fornecê-lo. É nele que estão as faixas e os percentuais de cada idade.');
    if (per === '04' && id >= 59 && id < 60) info.push('Na última faixa (59 anos), as regras da ANS (RN 63/2003) limitam o aumento: o valor da última faixa não pode passar de seis vezes o da primeira, e a variação acumulada entre a 7ª e a 10ª faixa não pode ser maior que a variação entre a 1ª e a 7ª. A conferência exata depende da tabela do contrato.');
    if (p >= 50) mid.push('<b>Percentual alto.</b> ' + pct(p) + ' em uma única mudança de faixa pode ser considerado desarrazoado, sobretudo se a operadora não demonstrar a base atuarial (Tema 952 do STJ). Os 50% usados aqui são só um sinal de atenção, não um limite previsto em lei.');
    if (per === 'old') info.push('Planos antigos e não adaptados seguem o contrato, mas o reajuste por idade continua sujeito ao Código de Defesa do Consumidor e ao Estatuto da Pessoa Idosa.');
    if (per === '99' && id >= 60 && an < 10) info.push('Contratos de 1999 a 2003 podem ter faixas aos 60 e aos 70 anos, mas o aumento precisa estar previsto no contrato e não pode ser desarrazoado.');
    var lvl = bad.length ? 'bad' : mid.length ? 'mid' : 'ok';
    var V = { bad: ['v-bad', 'Há indícios de irregularidade', 'O reajuste por idade merece análise'], mid: ['v-mid', 'Ponto de atenção', 'Vale conferir o reajuste com o contrato'], ok: ['v-ok', 'Sem indício evidente', 'O reajuste parece dentro das regras gerais'] }[lvl];
    var msg = 'Olá, Dra. Tatiane! Fiz a verificação de reajuste por faixa etária no site. Plano ' + (TIPO[t] || t) + ', reajuste de ' + pct(p) + ' aos ' + id + ' anos, ' + an + ' anos de plano. Gostaria de uma análise do meu caso.';
    R.innerHTML = '<span class="verdict ' + V[0] + '">' + V[1] + '</span><h2>' + V[2] + '</h2>' +
      '<div class="big"><div><strong>' + pct(p) + '</strong><small>percentual aplicado</small></div><div><strong>' + id + ' anos</strong><small>idade no reajuste</small></div><div><strong>' + an + ' anos</strong><small>de plano</small></div></div>' +
      '<ul>' + bad.concat(mid, info).map(function (x) { return '<li>' + x + '</li>'; }).join('') + (lvl === 'ok' && !info.length ? '<li>Com os dados informados, não apareceu nenhum dos sinais mais comuns de irregularidade. A análise do contrato ainda pode revelar outros pontos.</li>' : '') + '</ul>' +
      waLink(msg);
  }
  $('fA').addEventListener('submit', calcular(calcA)); $('fF').addEventListener('submit', calcular(calcF));
})();
