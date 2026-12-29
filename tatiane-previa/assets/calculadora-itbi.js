/* Calculadora de ITBI pago a maior (Tatiane Morente Advocacia). Regras de cálculo da página enviada pela Dra. em 23/12/2026.
   Nada do que a pessoa digita sai do navegador, a não ser que ela envie a mensagem no WhatsApp. */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var cx = $('simular'); if (!cx) return;
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, ocupado = false;
  var brl = function (v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var val = function (i) { return +$(i).value.replace(/\D/g, '') / 100 || 0; };
  var br = function (d) { return d.toLocaleDateString('pt-BR'); };
  var hoje = function () { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var h0 = hoje();
  $('dt').max = h0.getFullYear() + '-' + p2(h0.getMonth() + 1) + '-' + p2(h0.getDate());

  ['vt', 'bu', 'pg'].forEach(function (id) {
    var c = $(id);
    c.addEventListener('input', function () {
      var d = c.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 13);
      c.value = d ? (d / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
      c.setSelectionRange(c.value.length, c.value.length);
    });
  });
  $('al').addEventListener('change', function () {
    var ns = $('al').value === 'ns';
    $('cxpg').hidden = !ns;
    $('linha2').classList.toggle('duas', !ns); $('linha2').classList.toggle('tres', ns);
  });

  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>';
  var REFAZER = '<button class="refazer" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Refazer o cálculo</button>';
  var ENVIO = '<details class="envio" id="envio" hidden><summary>Mandar documentos (opcional)</summary>'
    + '<p><strong>Você pode falar com a advogada sem mandar nenhum arquivo.</strong> Se quiser adiantar a análise:</p>'
    + '<p>1. Toque no botão do WhatsApp e envie a mensagem. 2. Volte aqui e escolha os arquivos. 3. No celular, selecione WhatsApp e a conversa da Tatiane Morente.</p>'
    + '<label for="docs">Arquivos, se quiser mandar (PDF ou foto)</label><input id="docs" type="file" multiple accept="application/pdf,image/*">'
    + '<p class="itbi-erro" id="derro" role="alert" hidden></p><button class="go" type="button" id="dbt">Compartilhar no WhatsApp</button>'
    + '<p class="hint2">Os arquivos vão do seu celular para o WhatsApp. Este site não recebe nem guarda cópia.</p></details>';

  function zap(msg) {
    var o = window.tmOrigem;
    if (o === 'perfil') msg += ' (Encontrei seu site no Google.)';
    if (o === 'organico') msg += ' (Encontrei seu site pesquisando no Google.)';
    return window.tmWA ? window.tmWA(msg) : 'https://wa.me/5547996948383?text=' + encodeURIComponent(msg);
  }
  function erro(t, i) { $('erro').textContent = t; $('erro').hidden = false; $(i).focus(); return null; }

  // confere os campos na ordem da tela; devolve os dados ou null
  function ler() {
    $('erro').hidden = true;
    var d = { cid: $('cid').value, vt: val('vt'), bu: val('bu'), av: $('al').value, pg: val('pg'), pr: $('pr').value };
    if (!d.cid) return erro('Escolha a cidade do imóvel.', 'cid');
    if (!d.vt) return erro('Digite o preço da compra.', 'vt');
    if (!d.bu) return erro('Digite o valor que a prefeitura usou. Ele está na guia.', 'bu');
    if (!d.av) return erro('Escolha a alíquota. Se não souber, marque Não sei.', 'al');
    if (!$('dt').value) return erro('Informe a data do pagamento.', 'dt');
    var p = $('dt').value.split('-').map(Number);
    d.pago = new Date(p[0], p[1] - 1, p[2]);
    if (!(d.pago <= hoje())) return erro('A data do pagamento não pode ser no futuro.', 'dt');
    if (d.av === 'ns' && !d.pg) return erro('Digite quanto você pagou de ITBI.', 'pg');
    d.lim = new Date(p[0] + 5, p[1] - 1, p[2]);
    d.dias = Math.round((d.lim - hoje()) / 864e5);
    return d;
  }

  function mostra(d) {
    var al = d.av === 'ns' ? d.pg / d.bu : +d.av / 100, cob = d.bu * al, dev = d.vt * al, dif = Math.round((cob - dev) * 100) / 100, R = $('res');
    if (dif <= 0) {
      R.innerHTML = '<h2>Não há diferença por este cálculo</h2><p>O valor usado pela prefeitura não passa do preço da compra. Confira se você digitou a base de cálculo da guia, e não o valor do imposto.</p>' + REFAZER;
      return;
    }
    var venc = d.dias < 0;
    var falta = d.dias === 0 ? 'O prazo termina hoje.' : d.dias === 1 ? 'Falta só 1 dia. Não deixe para depois.' : d.dias <= 90 ? 'Faltam só ' + d.dias + ' dias. Não deixe para depois.' : 'São 5 anos contados do pagamento.';
    var notas = '';
    if (d.pr === 'sim') notas += '<p>Se houve processo com defesa, a cobrança pode ter sido regular. É preciso ler esse processo.</p>';
    else if (!venc) notas += '<p>A prefeitura só pode usar outro valor depois de um processo com chance de defesa. Os documentos é que mostram se isso aconteceu.</p>';
    if (d.pago >= new Date(2026, 0, 14)) notas += '<p>A lei do ITBI mudou em 14/01/2026. Se a compra foi registrada depois dessa data, a regra nova entra na análise.</p>';
    var msg = 'Olá, Dra. Tatiane! Fiz a conta do ITBI no site.\n\nCidade: ' + d.cid + '\nPreço da compra: ' + brl(d.vt) + '\nValor usado pela prefeitura: ' + brl(d.bu) + '\nPagamento: ' + br(d.pago)
      + '\nDiferença: ' + brl(dif) + '\nDefesa antes da cobrança: ' + ({ sim: 'sim', nao: 'não' }[d.pr] || 'não sei') + '\n\n' + (venc ? 'Gostaria de saber se o meu caso é uma exceção.' : 'Gostaria de uma análise do meu caso.');
    R.innerHTML = '<h2>' + (venc ? 'Houve diferença, mas o prazo passou' : 'Diferença no seu ITBI') + '</h2>'
      + '<div class="r-num"><div><p class="itbi-num">' + brl(dif) + '</p><p class="hint2">Sem correção. O valor exato depende da guia.</p></div>'
      + '<div class="cbars"><div class="cbar op"><b><span>ITBI sobre o valor da prefeitura</span><span>' + brl(cob) + '</span></b><i></i></div>'
      + '<div class="cbar"><b><span>ITBI sobre o preço da compra</span><span>' + brl(dev) + '</span></b><i style="width:' + Math.max(2, dev / cob * 100) + '%"></i></div></div></div>'
      + '<p class="itbi-prazo">' + (venc ? '<b>O prazo de 5 anos terminou em ' + br(d.lim) + '</b>Em regra, não dá mais para pedir. Há exceções, como negócio desfeito.' : '<b>Prazo para pedir: até ' + br(d.lim) + '</b>' + falta) + '</p>'
      + (notas || !venc ? '<div class="r-det">' + (notas ? '<div>' + notas + '</div>' : '') + (venc ? '' : '<div><h3>3 documentos que ajudam na análise</h3><ul><li>A guia do ITBI</li><li>O comprovante de pagamento</li><li>O contrato ou a escritura</li></ul></div>') + '</div>' : '')
      + '<div class="r-acao"><a class="btn" id="zapItbi" target="_blank" rel="noopener">' + WA + (venc ? 'Tirar dúvida' : 'Pedir análise') + ' no WhatsApp</a>' + REFAZER + '</div>'
      + '<p class="hint2" style="text-align:center">A mensagem abre pronta.' + (venc ? '' : ' Os documentos são opcionais: se quiser, anexe na mesma conversa, pelo clipe.') + '</p>' + (venc ? '' : ENVIO);
    $('zapItbi').href = zap(msg);
    if (!venc) envio();
  }

  // envio de documentos: só aparece em celular que sabe compartilhar arquivos
  function envio() {
    var ok = false;
    try { ok = !!(navigator.canShare && navigator.canShare({ files: [new File(['a'], 'a.pdf', { type: 'application/pdf' })] }) && matchMedia('(pointer:coarse)').matches); } catch (x) {}
    $('envio').hidden = !ok;
    $('dbt').addEventListener('click', async function () {
      var fs = [].slice.call($('docs').files), er = function (t) { $('derro').textContent = t; $('derro').hidden = !t; };
      er('');
      if (!fs.length) return er('Escolha pelo menos um arquivo.');
      try {
        if (!navigator.canShare({ files: fs })) return er('Seu celular não aceita enviar estes arquivos por aqui. Anexe direto na conversa do WhatsApp, pelo clipe.');
        await navigator.share({ files: fs, title: 'Documentos do ITBI' });
      } catch (x) { if (x.name !== 'AbortError') er('Não deu para compartilhar. Anexe direto na conversa do WhatsApp, pelo clipe.'); }
    });
  }

  function aoTopo() {
    var t = cx.getBoundingClientRect().top;
    if (t < 80 || innerWidth < 861) cx.scrollIntoView({ block: 'start', behavior: calmo ? 'auto' : 'smooth' });
  }
  $('dados').addEventListener('submit', function (e) {
    e.preventDefault();
    if (ocupado) return;
    var d = ler(); if (!d) return;
    ocupado = true;
    if (document.activeElement) document.activeElement.blur(); // fecha o teclado do celular
    $('calcTxt').textContent = 'Calculando…';
    cx.classList.add('calculando');
    aoTopo();
    setTimeout(function () {
      mostra(d);
      $('dados').hidden = true; $('res').hidden = false;
      cx.classList.remove('calculando'); $('calcTxt').textContent = '';
      var h = $('res').querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
      ocupado = false;
    }, calmo ? 400 : 1300);
  });
  $('res').addEventListener('click', function (e) {
    if (!e.target.closest('.refazer')) return;
    $('res').hidden = true; $('dados').hidden = false;
    aoTopo();
    $('cid').focus({ preventScroll: true });
  });
})();
