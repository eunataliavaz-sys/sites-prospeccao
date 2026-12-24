/* Tatiane Morente Advocacia: comportamento comum a todas as páginas */
(function () {
  var doc = document.documentElement;
  var body = document.body;

  /* ---------- WhatsApp: mensagem por página e por origem ----------
     Origem (guardada na sessão, vale para todas as páginas que a pessoa abrir):
     - "ads":      veio de anúncio do Google (gclid, gbraid ou wbraid na URL)
     - "perfil":   veio do Perfil da Empresa no Google (link com ?origem=google)
     - "organico": veio da busca do Google sem código de anúncio
     Anúncio usa a mensagem própria da página. Perfil e orgânico usam frases
     diferentes, para saber que o contato veio do trabalho de SEO. */
  var FONE = '5547996948383';
  var KEY = 'tm_origem';
  var origem = '';
  try {
    var p = new URLSearchParams(location.search);
    var agora = '';
    if (p.get('gclid') || p.get('gbraid') || p.get('wbraid')) agora = 'ads';
    else if ((p.get('origem') || '').toLowerCase() === 'google') agora = 'perfil';
    else if (/^https?:\/\/(www\.)?google\.[a-z.]+/i.test(document.referrer)) agora = 'organico';
    origem = sessionStorage.getItem(KEY) || '';
    if (agora && !origem) { origem = agora; sessionStorage.setItem(KEY, origem); }
  } catch (e) {}

  /* Cada botão pode ter mensagem e assunto próprios (data-wa-msg e data-wa-assunto);
     sem eles, vale o da página (data-msg e data-assunto no <body>). */
  var PADRAO = 'Olá, Dra. Tatiane! Acessei o site e gostaria de informações sobre atendimento jurídico.';
  function mensagem(msgPagina, assunto) {
    if (origem === 'perfil' || origem === 'organico') {
      var abre = origem === 'perfil' ? 'Encontrei seu site no Google' : 'Encontrei seu site pesquisando no Google';
      return 'Olá, Dra. Tatiane! ' + abre + (assunto ? ' e gostaria de orientação sobre ' + assunto + '.' : ' e gostaria de atendimento.');
    }
    return msgPagina || PADRAO;
  }
  window.tmWA = function (texto) { return 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(texto); };
  window.tmOrigem = origem;
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    var m = mensagem(a.getAttribute('data-wa-msg') || body.getAttribute('data-msg'),
                     a.getAttribute('data-wa-assunto') || body.getAttribute('data-assunto') || '');
    a.href = window.tmWA(m); a.target = '_blank'; a.rel = 'noopener';
  });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href*="wa.me"]');
    if (!a) return;
    try { (window.dataLayer = window.dataLayer || []).push({ event: 'clique_whatsapp', origem: origem || 'direto', pagina: location.pathname }); } catch (e) {}
  }, true);

  /* ---------- topo ---------- */
  var hd = document.querySelector('.hd');
  function onScroll() { if (hd) hd.classList.toggle('solid', scrollY > 30); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var burger = document.querySelector('.burger'), nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
      if (hd) hd.classList.add('solid');
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }); });
  }
  document.querySelectorAll('.dd>button').forEach(function (b) {
    b.addEventListener('click', function () {
      var dd = b.parentElement, open = dd.classList.toggle('open');
      b.setAttribute('aria-expanded', open);
    });
  });

  /* ---------- aparecer ao rolar ---------- */
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduz && 'IntersectionObserver' in window) {
    doc.classList.add('rv-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal,.stagger,.from-r').forEach(function (el) { io.observe(el); });
  }

  /* ---------- passo a passo: linha preenchida pela rolagem ---------- */
  document.querySelectorAll('.tl').forEach(function (tl) {
    var line = tl.querySelector('.tl-line'), fill = tl.querySelector('.tl-fill');
    var items = [].slice.call(tl.querySelectorAll('li'));
    if (!line || items.length < 2) return;
    function layout() {
      var t = tl.getBoundingClientRect().top;
      var c = function (el) { var r = el.querySelector('.dot').getBoundingClientRect(); return r.top + r.height / 2 - t; };
      var a = c(items[0]), b = c(items[items.length - 1]);
      line.style.top = a + 'px'; line.style.height = (b - a) + 'px';
    }
    function prog() {
      var r = line.getBoundingClientRect(), mark = innerHeight * .62;
      var p = r.height ? (mark - r.top) / r.height : 0;
      p = Math.max(0, Math.min(1, p));
      /* dentro de .stack: durante a pausa (seção presa) os passos terminam de acender antes da próxima subir */
      var st = tl.closest('.stack'), pn = st && st.firstElementChild;
      if (pn && pn._holdFrac) { var hf = Math.min(1, pn._holdFrac() * 1.4); if (hf > 0) p = p + (1 - p) * hf; }
      if (reduz) p = 1;
      fill.style.transform = 'scaleY(' + p + ')';
      items.forEach(function (li, k) { li.classList.toggle('on', p >= k / (items.length - 1) - 0.001 && (mark - r.top) >= -10); });
    }
    layout(); prog();
    addEventListener('scroll', prog, { passive: true });
    addEventListener('resize', function () { layout(); prog(); });
    addEventListener('load', function () { layout(); prog(); });
  });

  /* ---------- abertura (página inicial, uma vez por sessão) ---------- */
  if (doc.classList.contains('intro-on')) {
    var abrir = function () {
      doc.classList.add('intro-go');
      try { sessionStorage.setItem('tm_intro', '1'); } catch (e) {}
      setTimeout(function () { doc.classList.remove('intro-on', 'intro-go'); var it = document.querySelector('.intro'); if (it) it.remove(); }, 1300);
    };
    var t0 = performance.now();
    var pronto = function () { setTimeout(abrir, Math.max(0, 1500 - (performance.now() - t0))); };
    /* v23/12: abertura mais curta (1,5 s: a moldura fecha a volta em 1,36 s) e qualquer toque, clique, tecla ou rolagem pula direto para o site */
    var pular = function () { if (doc.classList.contains('intro-on') && !doc.classList.contains('intro-go')) abrir(); };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, pular, { once: true, passive: true }); });
    if (document.readyState === 'complete') pronto(); else addEventListener('load', pronto);
    setTimeout(abrir, 2600); /* garantia: não prende a página se algo demorar a carregar */
  }

  /* ---------- barras da ANS: uma por vez, com o número subindo do zero ---------- */
  var fmt = function (v) { return v.toFixed(2).replace('.', ',') + '%'; };
  document.querySelectorAll('.bars').forEach(function (box) {
    var bars = [].slice.call(box.querySelectorAll('.bar'));
    if (reduz || !('IntersectionObserver' in window)) { bars.forEach(function (b) { b.classList.add('on'); }); return; }
    bars.forEach(function (b) { var el = b.querySelector('b'); if (el) el.textContent = fmt(0); });
    var lento = matchMedia("(max-width: 900px)").matches; /* no celular, mais devagar */
    var run = function () {
      bars.forEach(function (b, k) {
        setTimeout(function () {
          b.classList.add('on');
          var el = b.querySelector('b'), alvo = parseFloat(el.getAttribute('data-v')), ini = performance.now(), dur = lento ? 1100 : 600;
          (function passo(t) {
            var p = Math.min(1, (t - ini) / dur), e = 1 - Math.pow(1 - p, 3);
            el.textContent = fmt(alvo * e);
            if (p < 1) requestAnimationFrame(passo); else el.textContent = fmt(alvo);
          })(ini);
        }, k * (lento ? 480 : 280));
      });
    };
    var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); setTimeout(run, 250); } }, { threshold: .35 });
    ob.observe(box);
  });

  /* ---------- acordeão com fotos (clique; no computador também ao passar o mouse) ---------- */
  document.querySelectorAll('[data-acc]').forEach(function (acc) {
    var ps = [].slice.call(acc.querySelectorAll('.acc-p'));
    var ativa = function (p) {
      ps.forEach(function (q) { var on = q === p; q.classList.toggle('is-on', on); var t = q.querySelector('.acc-t'); if (t) t.setAttribute('aria-expanded', on); });
    };
    var hover = matchMedia('(hover: hover) and (min-width: 901px)').matches;
    ps.forEach(function (p) {
      var t = p.querySelector('.acc-t');
      if (t) t.addEventListener('click', function () { ativa(p); });
      if (hover) p.addEventListener('mouseenter', function () { ativa(p); });
    });
  });

  /* ---------- Sobre a Dra.: o texto acende palavra a palavra ---------- */
  var acW = [].slice.call(document.querySelectorAll('.acende .w'));
  var acFim = document.querySelector('.acende-fim');
  if (reduz) {
    acW.forEach(function (w) { w.classList.add('on'); });
    if (acFim) acFim.classList.add('on');
  } else if (acW.length) {
    var acIni = acW.length && acW[0].closest('.acende'), acUlt = acW.length && acW[acW.length - 1].closest('.acende'), acTick = false;
    var acRun = function () {
      acTick = false;
      var vh = innerHeight;
      if (acW.length) {
        var t0 = acIni.getBoundingClientRect().top, t1 = acUlt.getBoundingClientRect().bottom;
        /* começa quando o nome entra na tela e termina quando o fim do texto chega ao meio da tela */
        var p = (vh * 0.9 - t0) / ((t1 - t0) + vh * 0.4);
        p = Math.max(0, Math.min(1, p));
        var n = Math.round(p * acW.length);
        acW.forEach(function (w, i) { w.classList.toggle('on', i < n); });
        if (acFim) acFim.classList.toggle('on', n >= acW.length);
      }
    };
    addEventListener('scroll', function () { if (!acTick) { acTick = true; requestAnimationFrame(acRun); } }, { passive: true });
    addEventListener('resize', acRun);
    acRun();
  }

  /* ---------- transição com rolagem entre pares de seções (.stack), como no site da Natalia Vaz:
     a primeira fica presa, encolhe e inclina; a segunda sobe por cima ---------- */
  if (!reduz) document.querySelectorAll('.stack').forEach(function (stack) {
    var pin = stack.firstElementChild, next = stack.lastElementChild;
    if (!pin || !next || pin === next) return;
    var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, tk = false;
    /* pausa: a seção fica presa por meia tela antes da próxima começar a subir */
    var HOLD = 0;
    pin._holdFrac = function () { if (!HOLD) return 0; var start = Math.min(pin.offsetHeight, innerHeight); return clamp((start + HOLD - next.getBoundingClientRect().top) / HOLD, 0, 1); };
    var update = function () {
      var start = Math.min(pin.offsetHeight, innerHeight);
      var p = clamp(1 - next.getBoundingClientRect().top / start, 0, 1);
      pin.style.transform = p > 0 ? 'scale(' + (1 - 0.2 * p) + ') rotate(' + (-5 * p) + 'deg)' : '';
      pin.style.borderRadius = p > 0 ? Math.round(40 * p) + 'px' : '';
      pin.style.boxShadow = p > 0 ? '0 0 0 1px rgba(201,164,92,' + (0.25 * p).toFixed(3) + '), 0 40px 80px -30px rgba(0,0,0,' + (0.8 * p).toFixed(2) + ')' : '';
      next.style.transform = p < 1 ? 'scale(' + (0.8 + 0.2 * p) + ') rotate(' + (5 * (1 - p)) + 'deg)' : '';
    };
    /* a seção presa pode ser mais alta que a tela: só prende quando o final dela chega ao pé da tela */
    var layout = function () {
      var hh = pin.offsetHeight, vh = innerHeight;
      HOLD = Math.round(vh * 0.5); next.style.marginTop = HOLD + 'px';
      pin.style.top = Math.min(0, vh - hh) + 'px';
      pin.style.transformOrigin = '50% ' + Math.max(hh - vh / 2, hh / 2) + 'px';
      update();
    };
    addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(function () { update(); tk = false; }); } }, { passive: true });
    var lastW = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== lastW) { lastW = innerWidth; layout(); } else update(); });
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(pin);
    layout();
  });


  /* entrevista Rede Marazul: trecho mudo na home; depois de alguns segundos aparece o botão para a página de Saúde */
  document.querySelectorAll(".vid-teaser").forEach(function (a) {
    var v = a.querySelector("video"), t = null, pronto = function () { a.classList.add("pronto"); };
    if (reduz || !("IntersectionObserver" in window)) { pronto(); return; }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; }
        var p = v.play(); if (p && p.catch) p.catch(pronto);
        if (!t && !a.classList.contains("pronto")) t = setTimeout(pronto, 6000);
      } else { v.pause(); }
    }, { threshold: .4 }).observe(a);
  });

  document.querySelectorAll(".vid-player").forEach(function (w) {
    var v = w.querySelector("video"), b = w.querySelector(".vid-play-big");
    if (b) b.addEventListener("click", function () { v.play(); });
    v.addEventListener("play", function () { w.classList.add("tocando"); });
  });
  /* menu: item da seção/página atual em dourado */
  (function () {
    var nav = document.getElementById("nav"); if (!nav) return;
    var dds = nav.querySelectorAll(".dd"), caminho = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    function botao(i) { return dds[i] && dds[i].querySelector("button"); }
    dds.forEach(function (d) {
      d.querySelectorAll(".dd-m a").forEach(function (a) {
        var p = a.getAttribute("href").replace(/\.html$/, "").replace(/\/$/, "");
        if (p && (caminho === p || caminho.slice(-p.length) === p)) { a.classList.add("ativo"); d.querySelector("button").classList.add("ativo"); }
      });
    });
    var inicio = nav.querySelector("a[aria-current=page]");
    var mapa = { topo: inicio, areas: botao(0), servidor: botao(0), tirzepatida: botao(0), calculadora: botao(1), sobre: nav.querySelector("a[href$=\"#sobre\"]"), contato: nav.querySelector("a[href$=\"#contato\"]") };
    var secoes = Object.keys(mapa).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!document.getElementById("topo") || secoes.length < 3) return;
    var todas = Array.prototype.slice.call(document.querySelectorAll("section[id], #sobre"));
    nav.classList.add("spy");
    var atual = null, pend = false;
    function marca() {
      pend = false;
      var linha = innerHeight * 0.4, ativa = null;
      todas.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= linha && r.bottom > linha) ativa = s.id; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) ativa = "contato";
      var el = ativa && mapa[ativa] || null;
      if (el === atual) return;
      if (atual) atual.classList.remove("ativo");
      if (el) el.classList.add("ativo");
      atual = el;
    }
    addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(marca); } }, { passive: true });
    addEventListener("resize", marca); marca();
  })();

  /* diferenciais: no celular/tablet o bloco no meio da tela fica verde; no desktop é pelo hover (CSS) */
  (function () {
    var difs = document.querySelectorAll(".dif, .block"); if (!difs.length) return; /* v23/12: cards de Servidor Público também */
    var mouse = matchMedia("(hover: hover) and (min-width: 901px)"), atual = null, pend = false;
    function marca() {
      pend = false;
      var el = null;
      if (!mouse.matches) {
        var meio = innerHeight * 0.5;
        difs.forEach(function (d) { var r = d.getBoundingClientRect(); if (r.top < meio && r.bottom > meio) el = d; });
      }
      if (el === atual) return;
      if (atual) atual.classList.remove("ativo");
      if (el) el.classList.add("ativo");
      atual = el;
    }
    addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(marca); } }, { passive: true });
    addEventListener("resize", marca); marca();
  })();

  /* ---------- seções-assinatura das páginas internas (HTML em _fonte/assinaturas.js) ---------- */
  // troca a mensagem de um botão do WhatsApp mantendo a regra de origem (Perfil Google/orgânico têm mensagem própria)
  function waMsg(a, txt) { if (a) a.href = window.tmWA(mensagem(txt, body.getAttribute('data-assunto') || '')); }
  // abas acessíveis (setas do teclado), usadas na linha do tempo do PAD e nos temas de Autismo
  function abas(lista, aoTrocar) {
    lista.forEach(function (b, i) {
      b.addEventListener('click', function () { aoTrocar(i); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault();
        var n = (i + d + lista.length) % lista.length; aoTrocar(n); lista[n].focus();
      });
    });
  }
  function seleciona(lista, paineis, i) {
    lista.forEach(function (b, k) { var s = k === i; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; paineis[k].hidden = !s; });
  }

  // PAD: linha do tempo
  document.querySelectorAll('[data-fases]').forEach(function (el) {
    var nos = [].slice.call(el.querySelectorAll('.fs-no')), ps = [].slice.call(el.querySelectorAll('.fs-painel'));
    var linha = el.querySelector('.fs-linha'), bt = el.querySelector('.fs-wa');
    function vai(i) {
      seleciona(nos, ps, i);
      nos.forEach(function (b, k) { b.classList.toggle('feita', k < i); });
      linha.style.setProperty('--p', i / (nos.length - 1));
      waMsg(bt, 'Olá, Dra. Tatiane! Estou com um procedimento disciplinar na fase de ' + nos[i].querySelector('.fs-t').textContent + ' e gostaria de orientação.');
      // rola só a trilha, na horizontal (scrollIntoView fazia a página pular para cá ao abrir no celular)
      var tr = nos[i].parentNode;
      if (innerWidth < 861) tr.scrollTo({ left: nos[i].offsetLeft - (tr.clientWidth - nos[i].offsetWidth) / 2, behavior: reduz ? 'auto' : 'smooth' });
    }
    abas(nos, vai);
    vai(0);
  });

  // Redução de jornada: conferência
  document.querySelectorAll('[data-chk]').forEach(function (el) {
    var cx = [].slice.call(el.querySelectorAll('input[type=checkbox]'));
    var num = el.querySelector('.chk-num b'), msg = el.querySelector('.chk-msg'), anel = el.querySelector('.chk-anel');
    var msgs = JSON.parse(msg.getAttribute('data-msgs')), atual = 0;
    function conta() {
      var n = cx.filter(function (c) { return c.checked; }).length, k = n === 0 ? 0 : n < cx.length ? 1 : 2;
      num.textContent = n; anel.style.setProperty('--p', n / cx.length);
      el.classList.toggle('cheio', n === cx.length);
      if (k !== atual) {
        atual = k; msg.classList.add('troca');
        setTimeout(function () { msg.textContent = msgs[k]; msg.classList.remove('troca'); }, reduz ? 0 : 250);
      }
    }
    cx.forEach(function (c) { c.addEventListener('change', conta); });
  });

  // Carga horária: a conversa aparece balão por balão, com "digitando" antes de cada resposta
  document.querySelectorAll('[data-chat]').forEach(function (el) {
    if (reduz || !('IntersectionObserver' in window)) return;
    var bals = [].slice.call(el.querySelectorAll('.bal'));
    el.classList.add('anima');
    function mostra(i) {
      if (i >= bals.length) return;
      var b = bals[i];
      if (b.classList.contains('bal-dra')) {
        b.classList.add('vis', 'dig');
        setTimeout(function () { b.classList.remove('dig'); setTimeout(function () { mostra(i + 1); }, 650); }, 900);
      } else { b.classList.add('vis'); setTimeout(function () { mostra(i + 1); }, 550); }
    }
    var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); setTimeout(function () { mostra(0); }, 300); } }, { threshold: .3 });
    ob.observe(el);
  });

  // Autismo: direitos por tema (abas com indicador dourado que desliza)
  document.querySelectorAll('[data-temas]').forEach(function (el) {
    var bts = [].slice.call(el.querySelectorAll('[role=tab]')), ps = [].slice.call(el.querySelectorAll('.tm-painel')), ind = el.querySelector('.tm-ind'), atual = 0;
    function poe() { var b = bts[atual]; ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + b.offsetLeft + 'px)'; }
    function vai(i) { atual = i; seleciona(bts, ps, i); poe(); }
    abas(bts, vai);
    vai(0);
    addEventListener('resize', poe);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(poe);
  });

  // Família: cartório ou Justiça
  document.querySelectorAll('[data-dec]').forEach(function (el) {
    var q = {}, r = {}, resp = {};
    el.querySelectorAll('.dec-q').forEach(function (d) { q[d.getAttribute('data-q')] = d; });
    el.querySelectorAll('.dec-res').forEach(function (d) { r[d.getAttribute('data-r')] = d; });
    var fim = el.querySelector('.dec-fim');
    function mostraRes(k) { Object.keys(r).forEach(function (x) { r[x].hidden = x !== k; }); fim.hidden = !k; }
    function zera() {
      resp = {}; mostraRes(null);
      Object.keys(q).forEach(function (k, i) { q[k].hidden = i > 0; q[k].classList.remove('feita'); q[k].querySelectorAll('button').forEach(function (b) { b.classList.remove('on'); }); });
    }
    function proxima() {
      if (resp.acordo === 'n') return mostraRes('justica');
      if (!resp.filhos) { q.filhos.hidden = false; return; }
      if (resp.filhos === 'n') return mostraRes('cartorio');
      if (!resp.resolvido) { q.resolvido.hidden = false; return; }
      mostraRes(resp.resolvido === 's' ? 'cartorio2' : 'misto');
    }
    Object.keys(q).forEach(function (k, i) {
      q[k].querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          // mudar uma resposta anterior apaga as seguintes
          Object.keys(q).slice(i + 1).forEach(function (k2) { delete resp[k2]; q[k2].hidden = true; q[k2].classList.remove('feita'); q[k2].querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); }); });
          mostraRes(null);
          resp[k] = b.getAttribute('data-v');
          q[k].querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
          q[k].classList.add('feita');
          proxima();
        });
      });
    });
    el.querySelector('.dec-refaz').addEventListener('click', zera);
  });

  // Inventário: contagem do prazo de 2 meses (CPC, art. 611)
  document.querySelectorAll('[data-prazo]').forEach(function (el) {
    var f = el.querySelector('form'), inp = el.querySelector('input[type=date]'), erro = el.querySelector('.pz-erro');
    var quadro = el.querySelector('.pz-quadro'), num = el.querySelector('.pz-num'), uni = el.querySelector('.pz-uni');
    var tit = el.querySelector('.pz-titulo'), txt = el.querySelector('.pz-txt'), acao = el.querySelector('.pz-acao'), anel = el.querySelector('.pz-anel');
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    inp.max = hoje.toISOString().slice(0, 10);
    var fmt = function (d) { return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
    function conta(fimN) {
      if (reduz) { num.textContent = fimN; return; }
      var t0 = null, de = 0;
      (function passo(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 900); num.textContent = Math.round(de + (fimN - de) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); })(performance.now());
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inp.value; erro.hidden = true;
      if (!v) { erro.hidden = false; return; }
      var p = v.split('-'), ob = new Date(+p[0], +p[1] - 1, +p[2]);
      if (isNaN(ob) || ob > hoje || ob.getFullYear() < 1950) { erro.hidden = false; return; }
      var lim = new Date(ob); lim.setMonth(lim.getMonth() + 2);
      if (lim.getDate() !== ob.getDate()) lim.setDate(0); // ex.: 31/12 + 2 meses = último dia de fevereiro
      var total = Math.round((lim - ob) / 864e5), resta = Math.round((lim - hoje) / 864e5);
      quadro.classList.remove('novo'); void quadro.offsetWidth; quadro.classList.add('novo');
      if (resta >= 0) {
        el.classList.remove('vencido');
        anel.style.setProperty('--p', Math.max(0.02, resta / total));
        conta(resta); uni.textContent = resta === 1 ? 'dia restante' : 'dias restantes';
        tit.textContent = 'Prazo para abrir: até ' + fmt(lim);
        txt.textContent = resta <= 15 ? 'O prazo está perto do fim. Vale começar a reunir os documentos agora.' : 'Ainda há tempo, e começar cedo evita correria com documentos e com o imposto.';
      } else {
        el.classList.add('vencido');
        anel.style.setProperty('--p', 1);
        num.textContent = 'Ainda'; uni.textContent = 'é possível fazer';
        tit.textContent = 'O inventário ainda pode ser aberto';
        txt.textContent = 'O prazo inicial era ' + fmt(lim) + '. O atraso pode ter consequências no imposto, conforme a lei do estado. Na conversa eu explico como fica o seu caso e o que fazer agora.';
      }
      acao.hidden = false;
      acao.querySelector('a').lastChild.textContent = resta >= 0 ? 'Quero começar o inventário' : 'Quero regularizar o inventário';
      waMsg(acao.querySelector('a'), 'Olá, Dra. Tatiane! Preciso abrir um inventário. O falecimento foi em ' + fmt(ob) + ' e gostaria de orientação.');
    });
  });

  // aviso de cookies: aparece depois que a pessoa começa a ler (não cobre o botão da abertura)
  var ck = document.querySelector('.ck');
  if (ck) {
    var escolha = null;
    try { escolha = localStorage.getItem('tm_cookies'); } catch (e) {}
    var abre = function () { ck.hidden = false; void ck.offsetWidth; ck.classList.add('on'); document.documentElement.classList.add('ck-on'); };
    var fecha = function () { ck.classList.remove('on'); document.documentElement.classList.remove('ck-on'); setTimeout(function () { ck.hidden = true; }, 400); };
    if (!escolha) {
      var ver = function () { if (window.scrollY > 260) { removeEventListener('scroll', ver); abre(); } };
      addEventListener('scroll', ver, { passive: true });
    }
    ck.querySelectorAll('[data-ck]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sim = b.dataset.ck === 'sim', v = sim ? 'granted' : 'denied';
        try { localStorage.setItem('tm_cookies', sim ? 'sim' : 'nao'); } catch (e) {}
        if (window.gtag) window.gtag('consent', 'update', { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
        if (!sim) document.cookie.split(';').forEach(function (c) { // apaga os que já existiam
          var n = c.split('=')[0].trim();
          if (/^(_ga|_gcl|_gid|_gat)/.test(n)) ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(function (d) { document.cookie = n + '=;path=/;max-age=0' + (d ? ';domain=' + d : ''); });
        });
        fecha();
      });
    });
    document.querySelectorAll('[data-ck-abrir]').forEach(function (b) { b.addEventListener('click', function () { abre(); ck.querySelector('.ck-sim').focus(); }); });
  }

  var y = document.getElementById('ano');
  if (y) y.textContent = new Date().getFullYear();
})();
