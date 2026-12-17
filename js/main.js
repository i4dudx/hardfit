(function () {
  'use strict';

  const titulo = document.getElementById('titulo');
  const resultados = document.getElementById('resultados');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Alinha as bordas de "TREINE" e "HARD" pelo desenho real das letras
  const ctx = document.createElement('canvas').getContext('2d');
  function alinharTitulo() {
    if (!titulo || !ctx) return;
    titulo.querySelectorAll('[data-line]').forEach((linha) => {
      const cs = getComputedStyle(linha);
      ctx.font = [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily].join(' ');
      const a = ctx.measureText(linha.firstElementChild.textContent.toUpperCase());
      const b = ctx.measureText(linha.lastElementChild.textContent.toUpperCase());
      linha.style.marginLeft = a.actualBoundingBoxLeft.toFixed(2) + 'px';
      linha.style.marginRight = (b.actualBoundingBoxRight - b.width).toFixed(2) + 'px';
    });
  }
  alinharTitulo();
  if (document.fonts) document.fonts.ready.then(alinharTitulo);
  window.addEventListener('load', alinharTitulo);
  window.addEventListener('resize', alinharTitulo);

  // Números que contam de zero até o valor final
  function escreverNumeros(grupo, p) {
    const valores = [
      '+' + Math.round(1200 * p).toLocaleString('pt-BR'),
      (4.9 * p).toFixed(1).replace('.', ','),
      Math.round(6 * p) + '+'
    ];
    valores.forEach((v, i) => {
      const el = document.querySelector('[data-contador="' + grupo + '-' + (i + 1) + '"]');
      if (el) el.textContent = v;
    });
  }
  function contar(grupo) {
    const inicio = performance.now();
    (function passo(agora) {
      const t = Math.min(1, Math.max(0, (agora - inicio) / 2200));
      escreverNumeros(grupo, 1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(passo);
    })(inicio);
  }

  // Seções que entram com animação ao rolar a página
  const PREFIXOS = { 11: 'chk', 12: 'chk', 13: 'pg' };
  if (!semMovimento && 'IntersectionObserver' in window) {
    const observador = new IntersectionObserver((itens) => {
      itens.forEach(({ isIntersecting, target }) => { if (isIntersecting) mostrar(target); });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    const pendentes = new Set(document.querySelectorAll('[data-sec]'));

    function mostrar(el) {
      if (!pendentes.delete(el)) return;
      observador.unobserve(el);
      const p = PREFIXOS[el.dataset.sec] || 'sec';
      el.classList.replace(p + '-out', p + '-in');
    }
    pendentes.forEach((el) => {
      const p = PREFIXOS[el.dataset.sec];
      if (!p) el.classList.add('sec');
      el.classList.add((p || 'sec') + '-out');
      observador.observe(el);
    });

    escreverNumeros('topo', 0);
    setTimeout(() => contar('topo'), 900);

    let contou = !resultados;
    if (resultados) escreverNumeros('resultados', 0);

    let quadro = 0;
    function verificar() {
      quadro = 0;
      const vh = window.innerHeight;
      pendentes.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.95 && r.bottom > 0) mostrar(el);
      });
      if (!contou) {
        const r = resultados.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) { contou = true; contar('resultados'); }
      }
    }
    const agendar = () => { if (!quadro) quadro = requestAnimationFrame(verificar); };
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    setTimeout(verificar, 700);
  }

  // Vídeo "Conheça a academia" em tela cheia
  const modal = document.getElementById('modal-video');
  const video = document.getElementById('video-academia');
  const abrir = document.getElementById('abrir-video');
  const fechar = document.getElementById('fechar-video');
  function fecharVideo() {
    video.pause();
    modal.hidden = true;
    abrir.focus({ preventScroll: true });
  }
  abrir.addEventListener('click', () => {
    modal.hidden = false;
    fechar.focus({ preventScroll: true });
    video.currentTime = 0;
    video.play().catch(() => {});
  });
  fechar.addEventListener('click', fecharVideo);
  modal.addEventListener('click', (e) => { if (e.target === modal) fecharVideo(); });
  modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharVideo(); });
})();
