/* Página de venda do Painel de Reels.
   Para onde vai o botão de compra: troque COMPRAR pelo link do checkout quando ele existir. */
const COMPRAR = 'https://wa.me/5521976352321?text=' + encodeURIComponent('Oi! Vi a página do Painel de Reels e quero saber como comprar.');

(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const faixa = (p, a, b) => lim((p - a) / (b - a));
  const suave = (x) => 1 - (1 - x) ** 3;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Cenas presas só no computador: no celular a página rola normal e fica leve */
  const grande = matchMedia('(min-width:960px) and (min-height:600px)');
  const pinos = () => grande.matches && !calmo;

  $$('[data-comprar]').forEach((a) => { a.href = COMPRAR; a.target = '_blank'; a.rel = 'noopener'; });

  /* ---------- iPhone: botões, ilha, barra de cima e abas ---------- */
  const uso = (n) => `<svg viewBox="${{ sinal: '0 0 18 12', wifi: '0 0 17 12', bat: '0 0 27 13' }[n] || '0 0 24 24'}"><use href="#i-${n}"/></svg>`;
  $$('.fone').forEach((f) => {
    f.insertAdjacentHTML('beforeend', '<i class="tc tc-a"></i><i class="tc tc-b"></i><i class="tc tc-c"></i><i class="tc tc-d"></i>');
    $('.visor', f).insertAdjacentHTML('beforeend', `<i class="ilha" aria-hidden="true"></i><div class="estado" aria-hidden="true">9:41<span>${uso('sinal')}${uso('wifi')}${uso('bat')}</span></div>`
      + (f.classList.contains('social') ? `<div class="linhas gostos" aria-hidden="true">${uso('gosto')}${uso('fala')}${uso('envia')}</div>` : '')
      + (f.classList.contains('reels') ? `<div class="linhas abas" aria-hidden="true">${['casa', 'lupa', 'mais', 'reels', 'fala'].map(uso).join('')}</div>` : '') + '<i class="traco" aria-hidden="true"></i>');
  });

  /* ---------- Vídeos: só carregam e tocam quando aparecem ---------- */
  const olho = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    if (!calmo) v.play().catch(() => {});
  }), { threshold: .35 });
  $$('video[data-src]').forEach((v) => olho.observe(v));

  /* ---------- Som: um de cada vez na página inteira ---------- */
  let calar = () => {};
  const assumirSom = (parar) => { calar(); calar = parar; };

  /* ---------- Frase que acende ---------- */
  const fala = $('#fala');
  fala.innerHTML = fala.textContent.split(' ').map((p) => `<span>${p}</span>`).join(' ');
  const palavras = $$('span', fala);

  /* ---------- Fundos desenhados ---------- */
  const L = 432, A = 768;
  const pintar = {
    estudio(c) {
      c.fillStyle = '#0b0605'; c.fillRect(0, 0, L, A);
      let g = c.createRadialGradient(70, 190, 10, 70, 190, 460); g.addColorStop(0, '#ff7a2a'); g.addColorStop(.35, '#a33404'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, L, A);
      g = c.createRadialGradient(420, 420, 10, 420, 420, 300); g.addColorStop(0, '#5a1a02'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, L, A);
      c.filter = 'blur(5px)'; c.fillStyle = '#ffd9ba'; [18, 44, 392].forEach((x, i) => c.fillRect(x, 40 + i * 34, 9, 300)); c.filter = 'none';
    },
    noite(c) {
      const g = c.createLinearGradient(0, 0, 0, A); g.addColorStop(0, '#050a1f'); g.addColorStop(.6, '#14224f'); g.addColorStop(1, '#0a0f24'); c.fillStyle = g; c.fillRect(0, 0, L, A);
      let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) { c.globalAlpha = .12 + r() * .5; c.fillStyle = ['#ffc46b', '#ff7d4d', '#7db4ff', '#fff2d6'][i % 4]; c.beginPath(); c.arc(r() * L, 110 + r() * 440, 5 + r() * 24, 0, 7); c.fill(); }
      c.globalAlpha = 1;
    },
    texto(c) {
      c.fillStyle = '#ff6a1a'; c.fillRect(0, 0, L, A); c.fillStyle = '#160700'; c.textAlign = 'center';
      c.font = '700 118px "Instrument Sans",sans-serif'; c.letterSpacing = '-6px';
      for (let i = 0; i < 7; i++) { c.globalAlpha = i % 2 ? .25 : 1; c.fillText('look do dia', L / 2 + (i % 2 ? 70 : -50), 112 + i * 108); }
      c.globalAlpha = 1;
    },
    claro(c) {
      const g = c.createRadialGradient(216, 250, 20, 216, 250, 620); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9c2cf'); c.fillStyle = g; c.fillRect(0, 0, L, A);
    }
  };
  const fundos = {};
  const fundo = (n) => { if (!fundos[n]) { const k = document.createElement('canvas'); k.width = L; k.height = A; pintar[n](k.getContext('2d')); fundos[n] = k; } return fundos[n]; };

  /* ---------- Recorte ao vivo: o arquivo traz o vídeo à esquerda e o contorno da pessoa à direita ---------- */
  const fonte = $('#fonte'), VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 u;uniform sampler2D v,b;uniform float w,z;
    void main(){vec3 c=texture2D(v,vec2(clamp(u.x,.004,.996)*.5,u.y)).rgb;vec2 q=vec2(u.x,u.y-z);float x=clamp(q.x,.004,.996);
    vec3 k=texture2D(v,vec2(x*.5,q.y)).rgb;float a=smoothstep(.1,.9,texture2D(v,vec2(.5+x*.5,q.y)).r)*step(0.,q.y);
    k.g=mix(min(k.g,max(k.r,k.b)),k.g,smoothstep(.9,1.,a));vec3 n=mix(texture2D(b,u).rgb,k,a);gl_FragColor=vec4(u.x<w?n:c,1.);}`;
  class Palco {
    constructor(tela) {
      this.tela = tela; this.w = 0; this.alvo = 0; this.nome = ''; this.vivo = false;
      const g = this.g = tela.getContext('webgl', { antialias: false, alpha: false });
      this.capa = new Image(); this.capa.onload = () => { if (!this.temQuadro) this.parado(); }; this.capa.src = 'midia/eu/fundo.webp';
      if (!g) return;
      const pr = g.createProgram();
      [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); });
      g.linkProgram(pr); g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const p = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
      this.uw = g.getUniformLocation(pr, 'w'); this.uz = g.getUniformLocation(pr, 'z'); g.uniform1f(this.uz, 0);
      this.tx = ['v', 'b'].map((n, i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.uniform1i(g.getUniformLocation(pr, n), i); return t; });
    }
    subir(i, img) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.tx[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); }
    /* Antes de o vídeo chegar: a capa, sem recorte */
    parado() {
      if (!this.g) return this.semRecorte();
      const k = document.createElement('canvas'); k.width = L * 2; k.height = A; k.getContext('2d').drawImage(this.capa, 0, 0, L, A);
      try { this.subir(0, k); } catch { this.g = null; return this.semRecorte(); }
      this.g.uniform1f(this.uw, 0); this.g.drawArrays(this.g.TRIANGLES, 0, 3);
    }
    /* Sem WebGL, ou com a página aberta direto da pasta: mostra só a foto */
    semRecorte() { this.tela.style.opacity = 0; this.tela.parentElement.style.background = 'url(midia/eu/fundo.webp) center/cover'; }
    trocar(n, desce = 0) { this.nome = n; if (this.g) { this.subir(1, fundo(n)); this.g.uniform1f(this.uz, desce); } }
    desenhar() {
      if (!this.g || fonte.readyState < 2) return;
      this.temQuadro = true;
      this.w += (this.alvo - this.w) * (calmo ? 1 : this.passo || .09);
      try { this.subir(0, fonte); } catch { this.g = null; return this.semRecorte(); }
      this.g.uniform1f(this.uw, this.w); this.g.drawArrays(this.g.TRIANGLES, 0, 3);
    }
  }
  const pFu = new Palco($('#palcoFundo'));
  document.fonts.load('700 150px "Instrument Sans"').catch(() => {}).then(() => { delete fundos.texto; pFu.trocar('estudio'); });
  let rodando = false;
  const laco = () => { if (rodando) return; rodando = true; (function anda() { if (!pFu.vivo) { rodando = false; return; } requestAnimationFrame(anda); pFu.desenhar(); })(); };
  new IntersectionObserver(([e]) => {
    pFu.vivo = e.isIntersecting;
    if (!pFu.vivo) return fonte.pause();
    if (!fonte.src) fonte.src = 'midia/eu/fundo.mp4';
    calmo ? fonte.load() : fonte.play().catch(() => {}); laco();
  }, { rootMargin: '60px' }).observe(pFu.tela);

  /* ---------- Editor: gravação bruta, cortes, legenda e vídeo pronto. Tempos reais, em segundos ---------- */
  const DUR = 22.7, CORTES = [[5.47, 9.15], [10.65, 13.98], [18.15, 20.5]], FICA = DUR - CORTES.reduce((a, [i, f]) => a + f - i, 0);
  const PASSOS = [
    ['A gravação bruta.', 'Do jeito que saiu do celular, com pausa e erro.'],
    ['Achei 4 trechos para tirar.', '2 pausas, 1 fala repetida e 1 interrupção.'],
    ['Cortei. Ficou só a fala boa.', 'De 23 para 13 segundos, sem perder nada importante.'],
    ['Legendei palavra por palavra.', 'Na letra, no tamanho e na cor que você escolheu uma vez.'],
    ['Coloquei a animação. Pronto.', 'Cada desenho entra quando você fala dele.']
  ];
  const FRASES = `0.16 Combina|0.4 tanto > 0.66;0.68 com|0.86 o|0.92 linho, > 1.05;1.06 tanto|1.44 com|1.62 a|1.72 blusa. > 2.12;2.14 Nem|2.54 lembrava > 3.16;3.18 desse|3.54 relógio > 3.94;3.96 do|4.08 meu|4.12 guarda-roupa > 4.74;4.76 e|4.8 ele|4.92 me|5 recomendou. > 5.46;9.2 Pode|9.5 faltar|9.88 o|10.08 skincare. > 10.64;14.04 Protetor|14.44 solar > 14.64;14.66 que|14.8 não|14.92 pode|15.22 faltar > 15.56;15.58 nesse|15.76 Rio|15.92 de|16.02 Janeiro. > 16.6;16.72 Que|17 seca|17.14 rapidinho > 17.56;17.58 na|17.68 minha|17.8 pele. > 18.14;20.55 Tava|20.82 quase|21.06 esquecendo, > 21.68;21.7 não|21.75 pode|21.84 faltar > 22.08;22.1 o|22.2 perfume. > 22.68`
    .split(';').map((l) => { const [ps, f] = l.split(' > '), w = ps.split('|').map((x) => { const k = x.indexOf(' '); return [+x.slice(0, k), x.slice(k + 1)]; }); return { i: w[0][0], f: +f, w }; });
  const CENAS = [[.1, 2.12, 'Roupa'], [2.14, 5.46, 'Relógio'], [14, 18.15, 'Protetor solar'], [20.5, 22.7, 'Perfume']];
  const ONDA = '458683564237654146257989754748957967645546546663555544430000010000100100014389542342011111111100049965532113321154479547666534354533432432333221000013311100000110027794738575785247';
  const ed = $('.ed'), passos = $('.ed-passos'), agulha = $('.agulha i'), legenda = $('#legenda'), titulo = $('.ed-txt h3'), apoio = $('.ed-txt p'), vB = $('#vBruto'), vP = $('#vPronto');
  /* tempo da gravação -> tempo do vídeo já cortado */
  const cortado = (t) => t - CORTES.reduce((a, [i, f]) => a + lim(t - i, 0, f - i), 0);
  const pedacos = [0, ...CORTES.flat(), DUR].slice(0, -1).map((i, k, a) => ({ i, f: a[k + 1] ?? DUR, c: k % 2 === 1 }));
  $('.filme').innerHTML = pedacos.map(({ i, f, c }) => `<span class="${c ? 'c' : ''}" style="--d:${f - i};background-size:${DUR / (f - i) * 100}% 100%;background-position:${i / (DUR - (f - i)) * 100}% 0"></span>`).join('');
  const barras = (o) => [...o].map((n) => `<u style="height:${6 + n * 9}%"></u>`).join('');
  $('.onda').innerHTML = pedacos.map(({ i, f, c }) => `<span class="${c ? 'c' : ''}" style="--d:${f - i}">${barras(ONDA.slice(Math.round(i / DUR * 180), Math.round(f / DUR * 180)))}</span>`).join('');
  const lugar = (i, f, k) => `style="--l:${cortado(i) / FICA * 100}%;--w:${(cortado(f) - cortado(i)) / FICA * 100}%;--i:${k}"`;
  const falas = FRASES.reduce((a, l) => { const u = a.at(-1); if (u && !u.fim) { u.f = l.f; u.t += ' ' + l.w.map((x) => x[1]).join(' '); } else a.push({ i: l.i, f: l.f, t: l.w.map((x) => x[1]).join(' ') }); a.at(-1).fim = /[.]$/.test(l.w.at(-1)[1]); return a; }, []);
  $('.leg').innerHTML = falas.map((l, k) => `<i ${lugar(l.i, l.f, k)}>${l.t}</i>`).join('');
  $('.ani').innerHTML = CENAS.map(([i, f, n], k) => `<i ${lugar(i, f, k)}>${n}</i>`).join('');
  passos.innerHTML = PASSOS.map(([t], i) => `<button type="button" aria-label="Passo ${i + 1}: ${t}"><i></i></button>`).join('');
  const blocos = $$('.leg i'), botoesVer = $$('[data-ver]'), btSom = $('#edSom');
  let passo = -1, frase = -1, edVivo = false, comSom = false;
  const ativo = () => passo === 4 ? vP : vB;
  function tocarEd() {
    const v = ativo(), o = v === vP ? vB : vP; o.pause(); o.muted = true;
    if (!edVivo) return v.pause();
    if (!v.src) v.src = v === vP ? 'midia/eu/pronto.mp4' : 'midia/eu/bruto.mp4';
    v.muted = !comSom; if (!calmo || comSom) v.play().catch(() => {}); lacoEd();
  }
  function ir(n, doInicio) {
    if (n === passo && !doInicio) return;
    const antes = passo; passo = n; ed.dataset.p = n; frase = -1; legenda.textContent = '';
    titulo.textContent = PASSOS[n][0]; apoio.textContent = PASSOS[n][1];
    $$('button', passos).forEach((b, i) => { b.classList.toggle('foi', i <= n); i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    botoesVer.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.ver === n));
    if (antes >= 0 && antes !== n && !calmo) titulo.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
    tocarEd();
    const v = ativo(); if ((doInicio || n >= 3) && v.readyState) v.currentTime = 0;
  }
  function quadroEditor() {
    if (passo === 4) { const x = vP.currentTime; agulha.style.left = lim(x / FICA) * 100 + '%'; blocos.forEach((b, k) => b.classList.toggle('on', x >= cortado(falas[k].i) && x < cortado(falas[k].f))); return; }
    const t = vB.currentTime;
    if (passo >= 2) { const c = CORTES.find(([i, f]) => t >= i - .02 && t < f - .05); if (c && !vB.seeking) { vB.currentTime = c[1]; return; } }
    agulha.style.left = lim(passo >= 2 ? cortado(t) / FICA : t / DUR) * 100 + '%';
    if (passo < 3) return;
    const n = FRASES.findIndex((l) => t >= l.i && t < l.f);
    if (n !== frase) { frase = n; legenda.innerHTML = n < 0 ? '' : FRASES[n].w.map(([, p]) => `<b>${p}</b>`).join(' '); blocos.forEach((b, k) => b.classList.toggle('on', t >= falas[k].i && t < falas[k].f)); }
    if (n >= 0) { const w = FRASES[n].w, q = w.findLastIndex(([i]) => t >= i); [...legenda.children].forEach((b, i) => b.classList.toggle('on', i === q)); }
  }
  let edRoda = false;
  function lacoEd() { if (edRoda) return; edRoda = true; (function anda() { if (!edVivo) { edRoda = false; return; } requestAnimationFrame(anda); quadroEditor(); })(); }
  ir(0);

  /* No celular a edição anda sozinha; no computador, com a rolagem. Quem escolhe um vídeo fica nele até rolar de novo */
  let relogio = 0, preso = null;
  const seguir = () => { clearTimeout(relogio); if (!pinos() && passo < 4 && !calmo && preso === null) relogio = setTimeout(() => { ir(passo + 1); seguir(); }, 4200); };
  new IntersectionObserver(([e]) => { edVivo = e.isIntersecting; tocarEd(); edVivo ? seguir() : clearTimeout(relogio); }, { threshold: .5 }).observe($('.ed-fone'));
  passos.addEventListener('click', (e) => {
    const n = $$('button', passos).indexOf(e.target.closest('button')); if (n < 0) return;
    preso = null;
    if (pinos()) { const c = medidas.get($('.editor')); scrollTo({ top: c.y + c.curso * (n + .5) / 5, behavior: 'smooth' }); } else { preso = scrollY; clearTimeout(relogio); ir(n); }
  });
  botoesVer.forEach((b) => b.addEventListener('click', () => { preso = scrollY; clearTimeout(relogio); ir(+b.dataset.ver, true); }));
  const somEd = (liga) => { comSom = liga; btSom.setAttribute('aria-pressed', liga); $('use', btSom).setAttribute('href', liga ? '#i-som' : '#i-mudo'); vB.muted = vP.muted = true; ativo().muted = !liga; };
  btSom.addEventListener('click', () => { const liga = !comSom; if (liga) assumirSom(() => somEd(false)); somEd(liga); if (liga) ativo().play().catch(() => {}); });

  /* Celular em economia de bateria só toca depois de um toque */
  addEventListener('pointerdown', () => { if (calmo) return; if (pFu.vivo && fonte.paused) fonte.play().catch(() => {}); if (edVivo && ativo().paused) tocarEd(); }, { passive: true });

  /* ---------- Vozes: palavras e tempos de cada áudio ---------- */
  const VOZES = {"locutor":{"p":["No","fundo","do","mar","existe","um","lugar","que","ninguém","nunca","viu."],"t":[0.1,0.3,0.68,0.81,1.02,1.45,1.54,1.95,2.1,2.5,2.98],"o":"0386176698872735778943895766868656100","d":3.53},"mulher":{"p":["Três","ingredientes,","uma","panela","e","dez","minutos.","Só","isso."],"t":[0.1,0.3,1.29,1.45,1.91,1.97,2.24,3.1,3.37],"o":"068496477520386666738498521000079732100","d":4.06},"jovem":{"p":["Para","tudo!","Esse","atalho","do","celular","vai","mudar","o","seu","dia."],"t":[0.09,0.4,0.97,1.19,1.53,1.62,2.11,2.25,2.59,2.65,2.85],"o":"04980673200857297536669677668557355100","d":3.42},"noticia":{"p":["Urgente:","homem","posta","todo","dia","e","não","abre","um","editor","há","um","mês."],"t":[0.09,0.86,1.1,1.43,1.67,1.89,1.94,2.13,2.33,2.44,2.82,2.88,3.01],"o":"05948420077768357638976856753976684100","d":3.57},"calma":{"p":["Respira","fundo.","Hoje","você","não","precisa","dar","conta","de","tudo."],"t":[0.11,0.77,1.66,2.06,2.41,2.61,3.17,3.45,3.84,4.02],"o":"01717966863003985618965547935674174300","d":4.77}};
  VOZES.sua = { p: FRASES.slice(0, 7).flatMap((l) => l.w.map((x) => x[1])), t: FRASES.slice(0, 7).flatMap((l) => l.w.map((x) => x[0])), o: ONDA.slice(0, 44), d: 5.47 };
  const NOMES = { locutor: ['Locutor', 'Documentário'], mulher: ['Mulher', 'Receita'], jovem: ['Jovem', 'Dica rápida'], noticia: ['Jornal', 'Notícia'], calma: ['Calma', 'Bem-estar'], sua: ['A sua', 'Você gravando'] };
  const lista = $('.vz-lista'), tela = $('.vz-tela'), vSua = $('video', tela), som = new Audio(); som.preload = 'none';
  lista.innerHTML = Object.entries(NOMES).map(([k, [n, e]]) => `<button type="button" data-voz="${k}" aria-pressed="false" aria-label="Ouvir: ${n}, ${e}"><em></em><span><strong>${n}</strong><small>${e}</small></span><span class="bar" aria-hidden="true">${barras(VOZES[k].o)}</span></button>`).join('');
  let voz = '', midia = null;
  function mostrarVoz(k) { voz = k; tela.dataset.v = k; $('.vz-rot', tela).textContent = k === 'sua' ? '' : NOMES[k][1]; $('.vz-frase', tela).innerHTML = (k === 'sua' ? [] : VOZES[k].p).map((p) => `<span>${p}</span>`).join(' '); }
  function pararVoz() { if (midia) midia.pause(); midia = null; tela.classList.remove('lendo'); $$('button', lista).forEach((b) => { b.classList.remove('toca'); b.setAttribute('aria-pressed', false); }); $$('.f', lista).forEach((u) => u.classList.remove('f')); }
  function tocarVoz(b) {
    const k = b.dataset.voz, mesma = midia && voz === k; pararVoz(); if (mesma) return;
    assumirSom(pararVoz); mostrarVoz(k);
    const m = midia = k === 'sua' ? vSua : som; if (k !== 'sua') m.src = `midia/vozes/${k}.mp3`; else if (!m.src) m.src = 'midia/eu/bruto.mp4';
    m.currentTime = 0; b.classList.add('toca'); b.setAttribute('aria-pressed', true); tela.classList.add('lendo');
    m.play().catch(() => { if (midia === m) pararVoz(); });
    const us = $$('u', b), ps = $$('.vz-frase span', tela), V = VOZES[k];
    (function anda() {
      if (midia !== m || voz !== k) return;
      const x = m.currentTime; if (m.ended || x >= V.d - .03) return pararVoz();
      us.forEach((u, i) => u.classList.toggle('f', i / us.length <= x / V.d)); ps.forEach((p, i) => p.classList.toggle('on', x >= V.t[i])); requestAnimationFrame(anda);
    })();
  }
  mostrarVoz('locutor');
  lista.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) tocarVoz(b); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && midia) pararVoz(); }).observe($('.vozes'));

  /* ---------- Antes e depois ---------- */
  const rec = $('.recorte'), barra = $('input', rec); pFu.passo = .35;
  const mover = () => { rec.style.setProperty('--x', barra.value + '%'); pFu.alvo = barra.value / 100; };
  barra.addEventListener('input', mover); mover(); pFu.w = pFu.alvo;
  $('.cenarios').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('.cenarios button').forEach((x) => x.setAttribute('aria-pressed', x === b)); pFu.trocar(b.dataset.f); if (+barra.value < 30) { barra.value = 60; mover(); } });

  /* ---------- Direct e números: uma vez, quando aparecem ---------- */
  const uma = (e, f, t = .4) => new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); f(); } }, { threshold: t }).observe(e);
  $$('.ct').forEach((c) => uma(c, () => {
    c.classList.add('on');
    const r = $('.risco', c); if (r && !calmo) r.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 0' }], { duration: 1500, easing: 'cubic-bezier(.4,0,.2,1)' });
  }));
  uma($('.dm-fone'), () => $('.conversa').classList.add('on'));
  if (!calmo) $$('[data-n]').forEach((b) => {
    const fim = +b.dataset.n; if (fim < 2) return;
    b.style.minWidth = b.offsetWidth + 'px'; b.textContent = '0';
    uma(b, () => { const t0 = performance.now(), d = Math.min(1800, 700 + fim * 18); (function sobe(t) { const k = lim((t - t0) / d); b.textContent = Math.round(suave(k) * fim).toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(sobe); })(t0); });
  });

  /* ---------- Rolagem ---------- */
  const heroi = $('.heroi'), editor = $('.editor'), estilos = $('.estilos'), filas = $$('.fila'), tampa = $('#macHeroi .tampa'), foneH = $('#foneHeroi'), txtH = $('.heroi-txt'), apar = $('.aparelhos'), medidas = new Map();
  let sobra = 0, subida = 0, inicio = 0;
  function medir() {
    document.documentElement.classList.toggle('pinos', pinos());
    [apar, tampa, foneH, txtH, ...filas].forEach((e) => { e.style.transform = ''; e.style.opacity = ''; });
    [heroi, editor, estilos, fala].forEach((e) => { const r = e.getBoundingClientRect(); medidas.set(e, { y: r.top + scrollY, h: r.height, curso: Math.max(1, r.height - innerHeight) }); });
    sobra = Math.max(0, filas[0].offsetWidth - innerWidth);
    /* quanto os aparelhos sobem para ficar no centro da tela */
    const a = apar.getBoundingClientRect(), c = heroi.firstElementChild.getBoundingClientRect();
    subida = (a.top - c.top) - Math.max(80, (innerHeight - a.height) / 2 + 20);
    /* fechado, o Mac ocupa quase metade da altura: começa mais alto para aparecer já na primeira tela */
    inicio = a.height * .36;
    rolar();
  }
  const andou = (e) => { const m = medidas.get(e); return lim((scrollY - m.y) / m.curso); };
  function rolar() {
    pedido = false;
    const f = medidas.get(fala), k = (scrollY + innerHeight * .78 - f.y) / (f.h + innerHeight * .22) * palavras.length;
    palavras.forEach((p, i) => p.classList.toggle('on', i < k || calmo));
    if (!pinos()) return;
    const y = scrollY, vh = innerHeight;
    if (y < medidas.get(heroi).h + vh) {
      const p = andou(heroi), a = suave(faixa(p, .03, .62)), sai = faixa(p, 0, .13);
      tampa.style.transform = `rotateX(${-58 * (1 - a)}deg)`;
      apar.style.transform = `translateY(${-inicio + (inicio - subida) * a}px) scale(${.86 + .14 * a})`;
      txtH.style.transform = `translateY(${-90 * sai}px)`; txtH.style.opacity = 1 - sai; txtH.style.visibility = sai === 1 ? 'hidden' : '';
      const g = suave(faixa(p, .5, .86)); foneH.style.transform = `translate(${(1 - g) * 60}%,${(1 - g) * 40}%) rotate(${(1 - g) * 9}deg)`; foneH.style.opacity = g;
    }
    if (Math.abs(y - medidas.get(editor).y) < medidas.get(editor).h + vh) {
      if (preso !== null && Math.abs(y - preso) > vh * .4) preso = null;
      if (preso === null) ir(Math.min(4, Math.floor(andou(editor) * 5)));
    }
    const m = medidas.get(estilos), g = lim((y + vh - m.y) / (m.h + vh)); filas[0].style.transform = `translateX(${-sobra * g}px)`; filas[1].style.transform = `translateX(${-sobra * (1 - g)}px)`;
  }
  let pedido = false;
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(rolar); } }, { passive: true });
  let larg = 0; const refazer = () => { if (innerWidth !== larg || pinos()) { larg = innerWidth; medir(); } };
  addEventListener('resize', refazer); addEventListener('load', medir); document.fonts.ready.then(medir); medir();
  new ResizeObserver(() => { const m = medidas.get(estilos); if (m && Math.abs(estilos.getBoundingClientRect().top + scrollY - m.y) > 4) medir(); }).observe(document.body);
})();
