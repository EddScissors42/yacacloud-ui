// Cole TODO este conteúdo na caixinha JS do CodePen (codepen.io/pen)
(() => {
  const JOGOS = [
    {
      id: 'gta',
      nome: 'GTA VI',
      sigla: 'GV',
      consoles: ['ps5', 'xbox'],
    },
    {
      id: 'rdr2',
      nome: 'Red Dead Redemption 2',
      sigla: 'RD',
      consoles: ['ps5', 'ps4'],
    },
    {
      id: 'fc26',
      nome: 'EA FC 26',
      sigla: 'EF',
      consoles: ['ps4', 'xbox'],
    },
  ];

  const CONSOLES = {
    ps5: {
      id: 'ps5',
      nome: 'PS5 da Sala',
      tipo: 'PS5',
      ping: 14,
      ativo: null,
      fila: [],
      mensagens: [
        { nome: 'admin', admin: true, texto: 'Salve galera! Bem-vindos à nova sala do YacaCloud.', hora: '3 min' },
        { nome: 'Marina', texto: 'Ficou muito mais limpo sem aquele monte de bloco embaixo!', hora: '2 min' },
        { nome: 'Davi', texto: 'Curti demais o balãozinho no canto do player com o círculo carregando', hora: '1 min' },
      ],
    },
    ps4: {
      id: 'ps4',
      nome: 'PS4 do Edd',
      tipo: 'PS4',
      ping: 19,
      ativo: { nome: 'Marina', jogo: 'Red Dead Redemption 2', ha: '12 min', viewers: 4 },
      fila: [{ nome: 'Lucas', tempo: '~15 min' }],
      mensagens: [
        { nome: 'Marina', texto: 'Rodando lisinho no PS4 do Edd!', hora: '5 min' },
        { nome: 'Lucas', texto: 'Já tô na fila pra próxima!', hora: '1 min' },
      ],
    },
    xbox: {
      id: 'xbox',
      nome: 'Xbox Series S',
      tipo: 'Xbox',
      ping: 16,
      ativo: null,
      fila: [],
      mensagens: [
        { nome: 'Davi', texto: 'Xbox Series S liberado pra jogar agora!', hora: '4 min' },
      ],
    },
  };

  const ANUNCIOS = [
    {
      id: 'gratis',
      selo: 'Teste grátis',
      titulo: 'Quem tem conta grátis tem 8 minutos por semana',
      texto: 'Quem tem horas passa na frente de quem está no teste. Chame os amigos para conhecer.',
      cta: 'Divulgar',
    },
    {
      id: 'pacotes',
      selo: 'Pacotes',
      titulo: 'Pacotes de horas a partir de R$ 6,90/h',
      texto: 'Com ou sem save próprio. No Pix, pacotes maiores ganham horas grátis.',
      cta: 'Comprar horas',
    },
    {
      id: 'seguir',
      selo: 'Bônus',
      titulo: 'Ganhe minutos seguindo nas redes',
      texto: 'Siga o YacaCloud nas redes sociais e resgate minutos extras pra jogar.',
      cta: 'Ver redes',
    },
    {
      id: 'discord',
      selo: 'Discord',
      titulo: 'Entre no servidor do Discord',
      texto: 'Avisos da fila, novidades dos consoles e papo direto com a comunidade.',
      cta: 'Entrar no Discord',
    },
  ];

  const CONTROLES = [
    { label: 'Teclado/Mouse', ok: false },
    { label: 'DualSense Wireless', ok: true },
    { label: 'Celular', ok: false },
  ];

  const state = {
    jogoId: 'gta',
    consoleId: 'ps5',
    isAdmin: true,
    controleIdx: 0,
    avisoIdx: 0,
    avisoMini: false,
    avisoPausado: false,
    cinema: false,
    naFilaEm: null,
  };

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (el.hidden = true), 2600);
  }

  function estadoConsole(c) {
    return c.ativo ? 'aoVivo' : 'livre';
  }

  function estadoJogo(j) {
    const lista = j.consoles.map((id) => CONSOLES[id]);
    const live = lista.find((c) => c.ativo && c.ativo.jogo === j.nome);
    if (live) return { k: 'aoVivo', texto: `Ao vivo, ${live.ativo.viewers} assistindo` };
    if (lista.some((c) => !c.ativo)) return { k: 'livre', texto: 'Livre agora' };
    return { k: 'fila', texto: 'Em uso' };
  }

  function renderEstante() {
    const ul = $('estante-jogos-lista');
    ul.innerHTML = '';
    for (const j of JOGOS) {
      const est = estadoJogo(j);
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cartao-jogo';
      btn.dataset.estado = est.k;
      btn.setAttribute('aria-pressed', String(j.id === state.jogoId));
      btn.innerHTML = `
        <span class="cartao-jogo-capa"><span class="cartao-jogo-sigla">${j.sigla}</span></span>
        <span class="cartao-jogo-meta">
          <span class="cartao-jogo-nome">${j.nome}</span>
          <span class="cartao-jogo-estado"><span class="cartao-jogo-ponto"></span>${est.texto}</span>
        </span>
      `;
      btn.onclick = () => {
        state.jogoId = j.id;
        if (!j.consoles.includes(state.consoleId)) state.consoleId = j.consoles[0];
        renderTudo();
      };
      li.appendChild(btn);
      ul.appendChild(li);
    }

    const jogoAtual = JOGOS.find((j) => j.id === state.jogoId);
    $('estante-consoles-rotulo').textContent = jogoAtual.consoles.length > 1 ? 'Console' : 'Rodando em';
    const box = $('estante-consoles-lista');
    box.innerHTML = '';
    for (const cid of jogoAtual.consoles) {
      const c = CONSOLES[cid];
      const est = estadoConsole(c);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-videogame';
      btn.dataset.estado = est;
      btn.setAttribute('aria-pressed', String(cid === state.consoleId));
      btn.innerHTML = `<span class="chip-videogame-ponto"></span><span>${c.nome}</span>`;
      btn.onclick = () => {
        state.consoleId = cid;
        renderTudo();
      };
      box.appendChild(btn);
    }
  }

  function renderPalco() {
    const jogo = JOGOS.find((j) => j.id === state.jogoId);
    const c = CONSOLES[state.consoleId];
    const cena = $('tela-cena');
    const pilula = $('tela-pilula');
    const linha = $('tp-linha');
    const sub = $('stage-sub');
    const btnJogar = $('btn-jogar');
    const btnEncerrar = $('btn-encerrar');

    if (c.ativo) {
      cena.className = 'tela-cena tela-cena-live';
      cena.innerHTML = `<div><h2>${c.ativo.jogo}</h2><p>Transmissão ao vivo · ${c.ativo.nome} jogando no ${c.nome}</p></div>`;
      pilula.hidden = false;
      $('tela-viewers').textContent = `${c.ativo.viewers} assistindo`;
      linha.setAttribute('data-ao-vivo', '');
      $('tp-status').textContent = 'Ao vivo · 1080p60';
      $('stage-title').innerHTML = `<span class="pulseira-1">${c.ativo.nome}</span>`;
      sub.hidden = false;
      sub.textContent = `jogando ${c.ativo.jogo} há ${c.ativo.ha} no ${c.nome}`;
      btnJogar.textContent = state.naFilaEm === c.id ? 'Você está na fila' : 'Entrar na fila';
      btnJogar.disabled = state.naFilaEm === c.id;
      $('stage-hint').textContent = 'Entre na fila e avisamos quando chegar a sua vez.';
    } else {
      cena.className = 'tela-cena';
      cena.innerHTML = `<div><h2>${jogo.nome}</h2><p>${c.nome} pronto para iniciar</p></div>`;
      pilula.hidden = true;
      linha.removeAttribute('data-ao-vivo');
      $('tp-status').textContent = 'Transmissão em espera';
      $('stage-title').textContent = `O ${c.tipo} está livre.`;
      sub.hidden = true;
      btnJogar.textContent = 'Jogar agora';
      btnJogar.disabled = false;
      $('stage-hint').textContent = 'Ninguém na frente: o jogo abre aqui no navegador.';
    }

    $('stage-ping').textContent = `${c.ping} ms até o servidor`;
    $('stage-game-note').textContent = `Jogo: ${jogo.nome}`;

    btnEncerrar.hidden = !state.isAdmin;
    btnEncerrar.disabled = !c.ativo;

    const ctrl = CONTROLES[state.controleIdx];
    const ctrlEl = $('controle-valor');
    ctrlEl.textContent = ctrl.label;
    if (ctrl.ok) ctrlEl.setAttribute('data-ok', 'true');
    else ctrlEl.removeAttribute('data-ok');
  }

  function renderFila() {
    const c = CONSOLES[state.consoleId];
    const naFilaAqui = state.naFilaEm === c.id;
    const filaCompleta = [...c.fila, ...(naFilaAqui ? [{ nome: 'Você', eu: true, tempo: 'próximo' }] : [])];

    $('fila-eu').hidden = !naFilaAqui;
    $('btn-sair-fila').hidden = !naFilaAqui;
    if (naFilaAqui) {
      const pos = filaCompleta.length;
      $('fila-pos').innerHTML = `${pos}<span class="ord">o</span>`;
      $('fila-pos-texto').textContent = pos === 1 ? 'Você é o próximo.' : `Faltam ${pos - 1} pessoa(s) antes de você.`;
    }

    const vazia = $('fila-vazia');
    vazia.hidden = naFilaAqui;
    if (!naFilaAqui) {
      vazia.textContent =
        filaCompleta.length === 0
          ? c.ativo
            ? 'Ninguém esperando. Entre na fila e seja o próximo.'
            : 'Ninguém esperando.'
          : `${filaCompleta.length} pessoa(s) esperando.`;
    }

    const ol = $('fila-lista');
    ol.innerHTML = '';
    const temItens = !!c.ativo || filaCompleta.length > 0;
    ol.hidden = !temItens;
    if (c.ativo) {
      const li = document.createElement('li');
      li.innerHTML = `<span><span class="ponto-vivo"></span></span><span class="pulseira-1">${c.ativo.nome}</span><span class="estado">jogando</span>`;
      ol.appendChild(li);
    }
    filaCompleta.forEach((q, idx) => {
      const li = document.createElement('li');
      if (q.eu) li.className = 'eu';
      li.innerHTML = `<span>${idx + 1}</span><span>${q.nome}</span><span class="estado">${q.tempo}</span>`;
      ol.appendChild(li);
    });
  }

  function renderChat() {
    const c = CONSOLES[state.consoleId];
    $('chat-titulo').textContent = `Chat · ${c.nome}`;
    const ol = $('chat-lista');
    ol.innerHTML = '';
    for (const m of c.mensagens) {
      const li = document.createElement('li');
      li.className = 'chat-msg';
      if (m.admin) li.setAttribute('data-admin', '');
      li.innerHTML = `<p><b class="chat-nome">${m.nome}</b>${m.admin ? '<span class="chat-dono">dono</span>' : ''}<span>${m.texto}</span></p><span class="chat-hora">${m.hora}</span>`;
      ol.appendChild(li);
    }
    ol.scrollTop = ol.scrollHeight;
  }

  function reiniciarAnel(el) {
    el.style.animation = 'none';
    void el.getBoundingClientRect();
    el.style.animation = '';
  }

  function renderAviso() {
    const a = ANUNCIOS[state.avisoIdx];
    const box = $('palco-aviso');
    box.dataset.tipo = a.id;
    if (state.avisoMini) box.setAttribute('data-minimizado', '');
    else box.removeAttribute('data-minimizado');
    if (state.avisoPausado) box.setAttribute('data-pausado', '');
    else box.removeAttribute('data-pausado');

    $('aviso-full').hidden = state.avisoMini;
    $('aviso-mini').hidden = !state.avisoMini;

    $('aviso-selo').textContent = a.selo;
    $('aviso-titulo').textContent = a.titulo;
    $('aviso-texto').textContent = a.texto;
    $('aviso-cta').textContent = a.cta;
    $('aviso-mini-titulo').textContent = a.titulo;

    reiniciarAnel(state.avisoMini ? $('aviso-ring-mini') : $('aviso-ring'));
  }

  function proximoAviso() {
    state.avisoIdx = (state.avisoIdx + 1) % ANUNCIOS.length;
    renderAviso();
  }

  function renderHeader() {
    $('user-name').textContent = state.isAdmin ? 'admin' : 'jogador';
    $('wallet-text').textContent = state.isAdmin ? 'Ilimitado' : '3 h 00 min';
    $('nav-admin').hidden = !state.isAdmin;
    $('toggle-role-label').textContent = state.isAdmin ? 'Ver como jogador' : 'Ver como admin';
  }

  function renderTudo() {
    renderHeader();
    renderEstante();
    renderPalco();
    renderFila();
    renderChat();
  }

  // Eventos do balão de anúncios da casa
  $('aviso-next').onclick = proximoAviso;
  $('aviso-next-mini').onclick = proximoAviso;
  $('aviso-ring').addEventListener('animationend', proximoAviso);
  $('aviso-ring-mini').addEventListener('animationend', proximoAviso);
  $('aviso-min').onclick = () => {
    state.avisoMini = true;
    renderAviso();
  };
  $('aviso-expand').onclick = () => {
    state.avisoMini = false;
    renderAviso();
  };
  $('palco-aviso').addEventListener('mouseenter', () => {
    state.avisoPausado = true;
    $('palco-aviso').setAttribute('data-pausado', '');
  });
  $('palco-aviso').addEventListener('mouseleave', () => {
    state.avisoPausado = false;
    $('palco-aviso').removeAttribute('data-pausado');
  });
  $('aviso-cta').onclick = () => {
    const a = ANUNCIOS[state.avisoIdx];
    if (a.id === 'seguir') $('modal-redes').hidden = false;
    else toast(`Ação: ${a.cta}`);
  };
  $('modal-redes-fechar').onclick = () => ($('modal-redes').hidden = true);
  $('modal-redes').onclick = (e) => {
    if (e.target === $('modal-redes')) $('modal-redes').hidden = true;
  };

  // Controle, Jogar, Encerrar sessão, Fila, Modo cinema
  $('btn-controle').onclick = () => {
    state.controleIdx = (state.controleIdx + 1) % CONTROLES.length;
    renderPalco();
    toast(`Controle simulado: ${CONTROLES[state.controleIdx].label}`);
  };
  $('btn-jogar').onclick = () => {
    const c = CONSOLES[state.consoleId];
    if (c.ativo) {
      state.naFilaEm = c.id;
      renderPalco();
      renderFila();
      toast(`Você entrou na fila do ${c.nome}!`);
    } else {
      const jogo = JOGOS.find((j) => j.id === state.jogoId);
      c.ativo = { nome: state.isAdmin ? 'admin' : 'jogador', jogo: jogo.nome, ha: 'agora', viewers: 1 };
      renderTudo();
      toast(`Iniciando ${jogo.nome} no ${c.nome}!`);
    }
  };
  $('btn-encerrar').onclick = () => {
    const c = CONSOLES[state.consoleId];
    if (!c.ativo) return;
    const quem = c.ativo.nome;
    c.ativo = null;
    if (state.naFilaEm === c.id) state.naFilaEm = null;
    renderTudo();
    toast(`Sessão de ${quem} encerrada pelo admin.`);
  };
  $('btn-sair-fila').onclick = () => {
    state.naFilaEm = null;
    renderPalco();
    renderFila();
    toast('Você saiu da fila.');
  };
  $('btn-cinema').onclick = () => {
    state.cinema = !state.cinema;
    if (state.cinema) $('sala-root').setAttribute('data-cinema', '');
    else $('sala-root').removeAttribute('data-cinema');
    $('btn-cinema').textContent = state.cinema ? 'Sair do modo cinema' : 'Modo cinema';
  };
  $('btn-copiar-convite').onclick = () => toast('Link de convite copiado!');

  // Chat interativo
  $('chat-form').onsubmit = (e) => {
    e.preventDefault();
    const input = $('chat-input');
    const texto = input.value.trim();
    if (!texto) return;
    CONSOLES[state.consoleId].mensagens.push({
      nome: state.isAdmin ? 'admin' : 'jogador',
      admin: state.isAdmin,
      texto,
      hora: 'agora',
    });
    input.value = '';
    renderChat();
  };

  // Menus do topo (Perfil + Tema)
  function toggleMenu(btnId, menuId, otherBtnId, otherMenuId) {
    const btn = $(btnId);
    const menu = $(menuId);
    const willOpen = menu.hidden;
    $(otherMenuId).hidden = true;
    $(otherBtnId).setAttribute('aria-expanded', 'false');
    menu.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
  }
  $('user-menu-btn').onclick = () => toggleMenu('user-menu-btn', 'user-menu-dropdown', 'theme-menu-btn', 'theme-menu-dropdown');
  $('theme-menu-btn').onclick = () => toggleMenu('theme-menu-btn', 'theme-menu-dropdown', 'user-menu-btn', 'user-menu-dropdown');

  document.addEventListener('pointerdown', (e) => {
    if (!$('user-menu-wrap').contains(e.target)) {
      $('user-menu-dropdown').hidden = true;
      $('user-menu-btn').setAttribute('aria-expanded', 'false');
    }
    if (!$('theme-menu-wrap').contains(e.target)) {
      $('theme-menu-dropdown').hidden = true;
      $('theme-menu-btn').setAttribute('aria-expanded', 'false');
    }
  });

  $('user-menu-dropdown').onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const act = btn.dataset.userAction;
    $('user-menu-dropdown').hidden = true;
    $('user-menu-btn').setAttribute('aria-expanded', 'false');
    if (act === 'toggle-role') {
      state.isAdmin = !state.isAdmin;
      renderTudo();
      toast(state.isAdmin ? 'Modo Admin ativo (mostra Encerrar sessão)' : 'Modo Jogador ativo');
    } else if (act === 'conta') {
      toast('Abrindo Minha conta...');
    } else if (act === 'sair') {
      toast('Sessão encerrada (simulação).');
    }
  };

  $('theme-menu-dropdown').onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const theme = btn.dataset.themeChoice;
    document.documentElement.setAttribute('data-theme', theme);
    for (const b of $('theme-menu-dropdown').querySelectorAll('button')) {
      b.setAttribute('aria-checked', String(b.dataset.themeChoice === theme));
    }
    $('theme-icon').innerHTML =
      theme === 'light'
        ? '<circle cx="12" cy="12" r="4.6" fill="currentColor" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" />'
        : '<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z" fill="currentColor" /><path d="M17.5 3l.7 1.8L20 5.5l-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" />';
    $('theme-menu-dropdown').hidden = true;
    $('theme-menu-btn').setAttribute('aria-expanded', 'false');
  };

  renderTudo();
  renderAviso();
})();
