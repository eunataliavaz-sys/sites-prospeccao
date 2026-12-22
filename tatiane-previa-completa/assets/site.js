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
    document.querySelectorAll('.reveal,.stagger').forEach(function (el) { io.observe(el); });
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
      if (reduz) p = 1;
      fill.style.transform = 'scaleY(' + p + ')';
      items.forEach(function (li, k) { li.classList.toggle('on', p >= k / (items.length - 1) - 0.001 && (mark - r.top) >= -10); });
    }
    layout(); prog();
    addEventListener('scroll', prog, { passive: true });
    addEventListener('resize', function () { layout(); prog(); });
    addEventListener('load', function () { layout(); prog(); });
  });

  var y = document.getElementById('ano');
  if (y) y.textContent = new Date().getFullYear();
})();
