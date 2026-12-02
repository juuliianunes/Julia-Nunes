/* =========================================================
   Vasconcelos & Prado Advogados · script.js
   JavaScript puro, sem dependências (os ícones usam Lucide).
   ---------------------------------------------------------
   Índice
   1. Configurações (WhatsApp)
   2. Ícones
   3. Cabeçalho ao rolar + botão voltar ao topo
   4. Menu mobile
   5. Destaque do item ativo no menu
   7. FAQ (accordion)
   8. Avisos e botões de copiar
   9. Banner de cookies (LGPD)
   10. Links de páginas futuras
   11. Animações de entrada (títulos por palavra, blocos alternados, ícones desenhados) (aviso)
   ========================================================= */

(function () {
  'use strict';

  /* ---------- 1. CONFIGURAÇÕES ----------
     Altere o número e as mensagens do WhatsApp apenas aqui.
     Projeto conceito: os botões levam ao WhatsApp da Julia Nunes Design.
     Formato do número: 55 + DDD + número, só dígitos. */
  var CONFIG = {
    whatsappNumero: '5519989080803',
    mensagens: {
      geral: 'Oi, Julia! Vi o modelo de site para advocacia e quero um assim para o meu escritório.',
      empresas: 'Oi, Julia! Vi o modelo de site para advocacia e quero um assim para o meu escritório.'
    }
  };

  var reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Monta os links do WhatsApp a partir do atributo data-whatsapp */
  document.querySelectorAll('[data-whatsapp]').forEach(function (link) {
    var chave = link.getAttribute('data-whatsapp');
    var texto = CONFIG.mensagens[chave] || CONFIG.mensagens.geral;
    link.href = 'https://wa.me/' + CONFIG.whatsappNumero + '?text=' + encodeURIComponent(texto);
  });

  /* ---------- 2. ÍCONES ----------
     Os ícones (desenhos do Lucide) estão embutidos no HTML como SVG:
     aparecem na hora, sem baixar biblioteca externa. */

  /* ---------- 3. CABEÇALHO AO ROLAR + VOLTAR AO TOPO ---------- */
  var header = document.querySelector('.header');
  var toTop = document.querySelector('.to-top');
  var ticking = false;

  function aoRolar() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 12);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(aoRolar);
      ticking = true;
    }
  }, { passive: true });
  aoRolar();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduzMovimento ? 'auto' : 'smooth' });
      var logo = document.querySelector('.header .logo');
      if (logo) logo.focus({ preventScroll: true });
    });
  }

  /* ---------- 4. MENU MOBILE ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu-principal');
  var mobileQuery = window.matchMedia('(max-width: 1024px)');

  function abrirMenu() {
    nav.classList.add('is-open');
    header.classList.add('menu-active');
    document.body.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fechar menu');
    var primeiroLink = nav.querySelector('a');
    if (primeiroLink) primeiroLink.focus();
  }

  function fecharMenu(devolverFoco) {
    nav.classList.remove('is-open');
    header.classList.remove('menu-active');
    document.body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    if (devolverFoco) toggle.focus();
  }

  /* No celular o menu fechado fica fora da navegação por teclado */
  function sincronizarMenu() {
    if (mobileQuery.matches) {
      if (!nav.classList.contains('is-open')) nav.setAttribute('inert', '');
    } else {
      fecharMenu(false);
      nav.removeAttribute('inert');
    }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var aberto = toggle.getAttribute('aria-expanded') === 'true';
      if (aberto) {
        fecharMenu(false);
        nav.setAttribute('inert', '');
      } else {
        nav.removeAttribute('inert');
        abrirMenu();
      }
    });

    /* Fecha ao clicar em um link */
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (mobileQuery.matches) {
          fecharMenu(false);
          nav.setAttribute('inert', '');
        }
      });
    });

    /* Fecha com Esc e mantém o foco dentro do menu aberto */
    document.addEventListener('keydown', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        fecharMenu(true);
        nav.setAttribute('inert', '');
      }
      if (e.key === 'Tab') {
        var focaveis = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
        var primeiro = focaveis[0];
        var ultimo = focaveis[focaveis.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
      }
    });

    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', sincronizarMenu);
    else if (mobileQuery.addListener) mobileQuery.addListener(sincronizarMenu);
    sincronizarMenu();
  }

  /* ---------- 5. ITEM ATIVO NO MENU ---------- */
  var linksMenu = document.querySelectorAll('.nav__link');
  var secoes = [];
  linksMenu.forEach(function (link) {
    var alvo = document.querySelector(link.getAttribute('href'));
    if (alvo) secoes.push({ link: link, secao: alvo });
  });

  function marcarAtivo() {
    var referencia = window.innerHeight * 0.35;
    var atual = null;
    secoes.forEach(function (item) {
      var r = item.secao.getBoundingClientRect();
      if (r.top <= referencia && r.bottom > referencia) atual = item;
    });
    secoes.forEach(function (item) {
      var ativo = item === atual;
      item.link.classList.toggle('is-active', ativo);
      if (ativo) item.link.setAttribute('aria-current', 'true');
      else item.link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function () { window.requestAnimationFrame(marcarAtivo); }, { passive: true });
  window.addEventListener('resize', marcarAtivo);
  marcarAtivo();

  /* ---------- 7. FAQ (ACCORDION) ----------
     Uma pergunta aberta por vez; setas, Home e End navegam entre perguntas. */
  document.querySelectorAll('[data-accordion]').forEach(function (accordion) {
    var gatilhos = Array.prototype.slice.call(accordion.querySelectorAll('.accordion__trigger'));

    function definir(gatilho, abrir) {
      var painel = document.getElementById(gatilho.getAttribute('aria-controls'));
      gatilho.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      painel.classList.toggle('is-open', abrir);
    }

    gatilhos.forEach(function (gatilho, i) {
      gatilho.addEventListener('click', function () {
        var abrir = gatilho.getAttribute('aria-expanded') !== 'true';
        gatilhos.forEach(function (outro) { if (outro !== gatilho) definir(outro, false); });
        definir(gatilho, abrir);
      });

      gatilho.addEventListener('keydown', function (e) {
        var destino = null;
        if (e.key === 'ArrowDown') destino = gatilhos[(i + 1) % gatilhos.length];
        if (e.key === 'ArrowUp') destino = gatilhos[(i - 1 + gatilhos.length) % gatilhos.length];
        if (e.key === 'Home') destino = gatilhos[0];
        if (e.key === 'End') destino = gatilhos[gatilhos.length - 1];
        if (destino) { e.preventDefault(); destino.focus(); }
      });
    });
  });

  /* ---------- AVISOS RÁPIDOS (toast) ----------
     Heurística 1, visibilidade do status: toda ação recebe uma resposta visível. */
  var toast = document.querySelector('.toast');
  var toastTimer = null;
  function mostrarAviso(texto) {
    if (!toast) return;
    toast.textContent = texto;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3200);
  }

  /* Links externos: avisa leitores de tela que abrem em nova aba (heurística 4, consistência) */
  document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
    var aviso = document.createElement('span');
    aviso.className = 'visually-hidden';
    aviso.textContent = ' (abre em nova aba)';
    link.appendChild(aviso);
  });

  /* ---------- BOTÕES DE COPIAR (heurística 7, eficiência) ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var valor = botao.getAttribute('data-copy');
      function confirmar() {
        botao.classList.add('is-copied');
        mostrarAviso('Copiado: ' + valor);
        setTimeout(function () { botao.classList.remove('is-copied'); }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(valor).then(confirmar, function () {
          mostrarAviso('Não foi possível copiar. Selecione o texto e copie manualmente.');
        });
      } else {
        mostrarAviso('Não foi possível copiar. Selecione o texto e copie manualmente.');
      }
    });
  });

  /* ---------- 9. BANNER DE COOKIES (LGPD) ----------
     Heurística 3 (controle e liberdade): a escolha pode ser revista a qualquer
     momento pelo link "Preferências de cookies" no rodapé. */
  var CHAVE_COOKIES = 'vp-cookies';
  var banner = document.getElementById('cookie-banner');

  function lerPreferencia() {
    try { return JSON.parse(window.localStorage.getItem(CHAVE_COOKIES)); } catch (err) { return null; }
  }
  function salvarPreferencia(valor) {
    try { window.localStorage.setItem(CHAVE_COOKIES, JSON.stringify(valor)); } catch (err) { /* armazenamento indisponível */ }
  }

  /* Sobe os botões flutuantes para não cobrir o banner */
  function atualizarOffset() {
    var altura = banner && !banner.hidden ? banner.offsetHeight : 0;
    document.documentElement.style.setProperty('--cookie-offset', altura + 'px');
  }

  if (banner) {
    var btnAceitar = document.getElementById('cookie-accept');
    var btnConfig = document.getElementById('cookie-config');
    var prefs = document.getElementById('cookie-prefs');
    var analise = document.getElementById('cookie-analise');

    if ('ResizeObserver' in window) new ResizeObserver(atualizarOffset).observe(banner);
    else window.addEventListener('resize', atualizarOffset);

    function abrirBanner(comPreferencias) {
      var salvo = lerPreferencia();
      if (salvo) analise.checked = !!salvo.analise;
      banner.hidden = false;
      definirPainel(!!comPreferencias);
      atualizarOffset();
    }
    function fecharBanner() {
      banner.hidden = true;
      atualizarOffset();
    }
    function definirPainel(abrir) {
      prefs.hidden = !abrir;
      btnConfig.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      btnConfig.textContent = abrir ? 'Voltar' : 'Configurar';
      btnAceitar.textContent = abrir ? 'Salvar preferências' : 'Aceitar';
    }

    if (!lerPreferencia()) abrirBanner(false);

    btnAceitar.addEventListener('click', function () {
      var configurando = !prefs.hidden;
      salvarPreferencia({ essenciais: true, analise: configurando ? analise.checked : true, data: new Date().toISOString() });
      fecharBanner();
      mostrarAviso(configurando ? 'Preferências de cookies salvas.' : 'Cookies aceitos. Você pode mudar isso no rodapé.');
    });

    btnConfig.addEventListener('click', function () {
      var abrir = prefs.hidden;
      definirPainel(abrir);
      if (abrir) analise.focus();
      atualizarOffset();
    });

    document.querySelectorAll('[data-cookie-open]').forEach(function (b) {
      b.addEventListener('click', function () { abrirBanner(true); analise.focus(); });
    });
  }

  /* ---------- 10. LINKS DE PÁGINAS FUTURAS ----------
     Links com data-placeholder apontam para páginas das próximas etapas. */
  document.querySelectorAll('[data-placeholder]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      mostrarAviso('Esta página será publicada na versão final do site.');
    });
  });


  /* ---------- 11. ANIMAÇÕES DE ENTRADA ----------
     Inspiradas na referência enviada:
     · títulos entram palavra por palavra (desfoque + subida + leve giro);
     · blocos entram por direções alternadas (esquerda/direita), botões "saltam";
     · ícones têm o traço desenhado na tela;
     · ao sair da tela a animação se desfaz e repete quando o bloco volta.
     Com "reduzir movimento" ativo, nada disso roda e tudo fica visível. */
  (function animacoes() {
    var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduzido.matches || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('av-motion');

    var mostrar = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('av-in'); });
    }, { threshold: 0.08 });
    var desfazer = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting && !e.target.contains(document.activeElement)) e.target.classList.remove('av-in');
      });
    }, { rootMargin: '0px' });

    /* Direção da rolagem: ao subir, os blocos entram vindo de cima; ao descer, de baixo */
    var ultimoY = window.scrollY;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (Math.abs(y - ultimoY) < 4) return;
      document.documentElement.classList.toggle('av-subindo', y < ultimoY);
      ultimoY = y;
    }, { passive: true });

    function registrar(el, direcao, atraso) {
      if (!el || el.hasAttribute('data-av') || el.closest('[data-av]') || el.closest('[aria-hidden="true"]:not(.bg-foto)')) return;
      el.setAttribute('data-av', direcao || 'rise');
      el.style.setProperty('--av-delay', (atraso || 0) + 'ms');
      mostrar.observe(el);
      desfazer.observe(el);
    }
    function todos(seletor, direcao) {
      document.querySelectorAll(seletor).forEach(function (el) { registrar(el, direcao); });
    }
    function alternados(seletor, passo, ciclo) {
      document.querySelectorAll(seletor).forEach(function (el, i) {
        registrar(el, i % 2 ? 'right' : 'left', (i % (ciclo || 4)) * (passo || 105));
      });
    }

    /* Títulos palavra por palavra (o leitor de tela continua lendo a frase inteira) */
    var revelaTitulo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('words-in'); });
    }, { threshold: 0.15 });
    var desfazTitulo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (!e.isIntersecting) e.target.classList.remove('words-in'); });
    }, { rootMargin: '0px' });
    document.querySelectorAll('main h1, main h2, main h3:not(.accordion__heading), main h4').forEach(function (titulo) {
      if (titulo.closest('.accordion') || titulo.classList.contains('visually-hidden')) return;
      titulo.setAttribute('aria-label', titulo.textContent.replace(/\s+/g, ' ').trim());
      var andador = document.createTreeWalker(titulo, NodeFilter.SHOW_TEXT), nos = [], indice = 0;
      while (andador.nextNode()) nos.push(andador.currentNode);
      nos.forEach(function (no) {
        var frag = document.createDocumentFragment();
        no.textContent.split(/(\s+)/).forEach(function (parte) {
          if (!parte) return;
          if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(parte)); return; }
          var span = document.createElement('span');
          span.className = 'title-word';
          span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--word-delay', Math.min(indice * 85, 1000) + 'ms');
          span.textContent = parte;
          frag.appendChild(span);
          indice++;
        });
        no.parentNode.replaceChild(frag, no);
      });
      titulo.classList.add('word-heading');
      revelaTitulo.observe(titulo);
      desfazTitulo.observe(titulo);
    });

    /* Topo: itens alternando lados + foto assentando */
    document.querySelectorAll('.hero__text > :not(h1)').forEach(function (el, i) {
      registrar(el, i % 2 ? 'right' : 'left', Math.min(i * 120, 360));
    });
    todos('.bg-foto', 'hero-image');

    /* Grupos de cards: entram alternando esquerda/direita, em cascata */
    alternados('.values__grid > *');
    alternados('.areas-grid > *');
    alternados('.team__grid > *');
    alternados('.steps > *');
    alternados('.accordion__item', 70);
    alternados('.contact__row', 70);

    /* Blocos soltos */
    todos('.contact__card, .map__placeholder', 'zoom');
    todos('main .btn', 'pop');
    todos('main section .tag, main section p');
    document.querySelectorAll('.footer .container > *, .footer__grid > *').forEach(function (el, i) { registrar(el, 'rise', (i % 4) * 90); });

    /* Cabeçalho "cai" no lugar (só no desktop, onde o menu está visível) */
    if (window.matchMedia('(min-width: 1025px)').matches) {
      document.querySelectorAll('.header .logo, .nav__link, .nav__cta').forEach(function (el, i) { registrar(el, 'drop', i * 60); });
    }

    /* Ícones desenhados: cada traço do SVG ganha comprimento normalizado (pathLength=1) */
    document.querySelectorAll('.icon-tile').forEach(function (caixa) {
      caixa.classList.add('icon-drawing');
      caixa.querySelectorAll('svg path, svg line, svg circle, svg rect, svg polyline, svg polygon, svg ellipse').forEach(function (traco, i) {
        traco.setAttribute('pathLength', '1');
        traco.style.setProperty('--stroke-delay', (i * 120) + 'ms');
      });
      mostrar.observe(caixa);
      desfazer.observe(caixa);
    });

    /* Quem navega pelo teclado nunca encontra um elemento invisível */
    document.addEventListener('focusin', function (e) {
      var el = e.target;
      while (el && el !== document) {
        if (el.matches && el.matches('[data-av]')) el.classList.add('av-in');
        el = el.parentElement;
      }
    });

    reduzido.addEventListener && reduzido.addEventListener('change', function () {
      if (!reduzido.matches) return;
      document.documentElement.classList.remove('av-motion');
      document.querySelectorAll('[data-av], .icon-drawing').forEach(function (el) { el.classList.add('av-in'); });
      document.querySelectorAll('.word-heading').forEach(function (h) { h.classList.add('words-in'); });
      mostrar.disconnect(); desfazer.disconnect(); revelaTitulo.disconnect(); desfazTitulo.disconnect();
    });
  })();
})();
