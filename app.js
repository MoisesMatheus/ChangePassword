document.addEventListener("DOMContentLoaded", () => {

  // -------------------- LOGIN --------------------
  const loginForm = document.getElementById('loginForm');
  const loginUsuario = document.getElementById('loginUsuario');
  const loginSenha = document.getElementById('loginSenha');
  const loginBtn = document.getElementById('loginBtn');
  const erroLogin = document.getElementById('erroLogin');
  const capsLockLogin = document.getElementById('capsLockLogin');

  // Função que valida campos obrigatórios e atualiza estado do botão
  function camposObrig() {
    if (!loginUsuario || !loginSenha || !loginBtn) return false;

    const usuarioVazio = !loginUsuario.value.trim();
    const senhaVazio = !loginSenha.value.trim();

    loginUsuario.classList.toggle('is-invalid', usuarioVazio);
    loginSenha.classList.toggle('is-invalid', senhaVazio);

    if (usuarioVazio || senhaVazio) {
      if (erroLogin) {
        erroLogin.textContent = 'Preencha todos os campos obrigatórios.';
        erroLogin.classList.remove('visually-hidden');
      }
    } else {
      if (erroLogin) erroLogin.classList.add('visually-hidden');
    }

    loginBtn.disabled = usuarioVazio || senhaVazio;
    return !(usuarioVazio || senhaVazio);
  }

  // Listeners para atualizar botão quando usuário digita ou quando o browser autofill altera o campo
  if (loginUsuario && loginSenha) {
    ['input', 'change', 'paste'].forEach(evt => {
      loginUsuario.addEventListener(evt, () => {
        camposObrig();
        if (erroLogin) erroLogin.classList.add('visually-hidden');
      });
      loginSenha.addEventListener(evt, () => {
        camposObrig();
        if (erroLogin) erroLogin.classList.add('visually-hidden');
      });
    });

    // CapsLock (mostra/oculta indicação)
    loginSenha.addEventListener('keydown', e => {
      if (!capsLockLogin) return;
      const isOn = e.getModifierState && e.getModifierState('CapsLock');
      capsLockLogin.classList.toggle('visually-hidden', !isOn);
    });
    loginSenha.addEventListener('keyup', e => { // também no keyup para maior confiabilidade
      if (!capsLockLogin) return;
      const isOn = e.getModifierState && e.getModifierState('CapsLock');
      capsLockLogin.classList.toggle('visually-hidden', !isOn);
    });
  }

  // chamada inicial para lidar com autofill / estado inicial
  camposObrig();

  // Submit do formulário de login
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!camposObrig()) return;

      const user = (loginUsuario.value || '').trim();
      const pass = (loginSenha.value || '').trim();

      // Exemplo simples de validação local (substitua por sua lógica real)
      if (user === 'admin' && pass === 'admin') {
        // redireciona para change.html
        location.href = 'change.html';
        return;
      }

      // Falha no login
      if (erroLogin) {
        erroLogin.textContent = 'Usuário ou senha inválidos.';
        erroLogin.classList.remove('visually-hidden');
      }
      [loginUsuario, loginSenha].forEach(i => {
        if (i) i.classList.add('is-invalid');
      });
    });
  }

  // -------------------- BOTÕES TOGGLE DE SENHA (olho) --------------------
  // Suporta data-target="#id" ou data-target="id" — atualiza também o ícone (bi-eye <-> bi-eye-slash)
  const toggleBtns = document.querySelectorAll('.toggle-password');
  toggleBtns.forEach(btn => {
    const rawTarget = btn.dataset.target;
    if (!rawTarget) return;

    // normaliza: aceita "#loginSenha" ou "loginSenha"
    const targetId = rawTarget.startsWith('#') ? rawTarget.slice(1) : rawTarget;
    const target = document.getElementById(targetId) || document.querySelector(rawTarget);
    if (!target) return;

    // acessa o <i> interno (se existir) para trocar o ícone
    const icon = btn.querySelector('i');

    btn.addEventListener('click', () => {
      // alterna tipo
      const nowText = target.type === 'text';
      target.type = nowText ? 'password' : 'text';

      // atualiza atributo aria-pressed
      btn.setAttribute('aria-pressed', String(!nowText));

      // atualiza o ícone (bootstrap-icons)
      if (icon) {
        icon.classList.toggle('bi-eye', nowText);        // se estava text -> mostra olho
        icon.classList.toggle('bi-eye-slash', !nowText); // se estava password -> mostra olho com traço
      }
    });
  });


  // -------------------- RESTANTE (change.html e validações de senha) --------------------
  // A seguir: roda somente se elementos de change.html existirem.
  // Assim o script não explode quando estamos apenas em login.html.
  const tempoRestanteEl = document.getElementById('tempoRestante');
  if (tempoRestanteEl) {
    const SESSION_SECONDS = 60;
    let remaining = SESSION_SECONDS;
    let timerInterval = null;
    const timer = tempoRestanteEl;

    function startTimer() {
      function tick() {
        remaining--;
        if (remaining < 0) {
          clearInterval(timerInterval);
          alert('Sessão expirada. Você será redirecionado para a página inicial.');
          location.href = 'login.html';
          return;
        }
        const m = String(Math.floor(remaining / 60)).padStart(2, '0');
        const s = String(remaining % 60).padStart(2, '0');
        timer.textContent = `${m}:${s}`;
      }
      tick();
      timerInterval = setInterval(tick, 1000);
    }
    startTimer();

    // elementos de change.html (verificar existência)
    const nomeCompleto = document.getElementById('nomeCompleto');
    const usuario = document.getElementById('usuario');
    const novaSenha = document.getElementById('novaSenha');
    const confirmaSenha = document.getElementById('confirmaSenha');
    const changeBtn = document.getElementById('btnAlterar');
    const capsLockChange = document.getElementById('capsLockChange');

    const critMinimo = document.getElementById('critMinimo');
    const critNomeUsuario = document.getElementById('critNomeUsuario');
    const critCaracter = document.getElementById('critCaracter');
    const critInvalido = document.getElementById('critInvalido');

    const erroSenha = document.getElementById('erroSenha');
    const erroConfirma = document.getElementById('erroConfirma');

    function contemInvalChar(p) {
      for (let i = 0; i < p.length; i++) {
        const code = p.charCodeAt(i);
        if (code < 32 || code === 127) return true;
      }
      return false;
    }

    function tiposCaracteres(p) {
      let maiusculo = /[A-Z]/.test(p);
      let minusculo = /[a-z]/.test(p);
      let numerico = /[0-9]/.test(p);
      let especial = /[^A-Za-z0-9\s]/.test(p);
      return [maiusculo, minusculo, numerico, especial].filter(Boolean).length;
    }

    function contemParteUsuario(p) {
      const partUser = (usuario && usuario.value) ? usuario.value.trim().toLowerCase() : '';
      const partNome = (nomeCompleto && nomeCompleto.value) ? nomeCompleto.value.split(/\s+/).map(x => x.toLowerCase()).filter(Boolean) : [];
      const senhaTest = p.toLowerCase();
      if (partUser.length >= 3 && senhaTest.includes(partUser)) return true;
      for (const part of partNome) {
        if (part.length >= 3 && senhaTest.includes(part)) return true;
      }
      return false;
    }

    function semEspaco(p) {
      return p === p.trim();
    }

    function checaSenhaVazia() {
      if (!novaSenha || !confirmaSenha) return false;

      const senhaVazia = !novaSenha.value.trim();
      const confirmVazia = !confirmaSenha.value.trim();

      novaSenha.classList.toggle('is-invalid', senhaVazia);
      confirmaSenha.classList.toggle('is-invalid', confirmVazia);

      return !(senhaVazia || confirmVazia);
    }

    function validaSenha() {
      if (!checaSenhaVazia()) {
        if (changeBtn) changeBtn.disabled = true;
        return false;
      }

      const p = novaSenha.value || '';
      const tamanhoOk = p.length >= 12;
      if (critMinimo) {
        critMinimo.style.width = Math.min(100, (p.length / 12) * 100) + '%';
        critMinimo.className = 'progress-bar ' + (tamanhoOk ? 'bg-success' : 'bg-danger');
      }

      const semNomeOk = !contemParteUsuario(p);
      if (critNomeUsuario) {
        critNomeUsuario.style.width = semNomeOk ? '100%' : '0%';
        critNomeUsuario.className = 'progress-bar ' + (semNomeOk ? 'bg-success' : 'bg-danger');
      }

      const qtTipos = tiposCaracteres(p);
      const tipoCharOk = qtTipos >= 3;
      if (critCaracter) {
        critCaracter.style.width = Math.min(100, (qtTipos / 4) * 100) + '%';
        critCaracter.className = 'progress-bar ' + (tipoCharOk ? 'bg-success' : 'bg-danger');
      }

      const charsOk = semEspaco(p) && !contemInvalChar(p);
      if (critInvalido) {
        critInvalido.style.width = charsOk ? '100%' : '0%';
        critInvalido.className = 'progress-bar ' + (charsOk ? 'bg-success' : 'bg-danger');
      }

      const confirmOk = p.length > 0 && p === (confirmaSenha.value || '');
      if (erroConfirma) {
        // mostrar/ocultar texto de validação de confirmação
        erroConfirma.classList.toggle('invalid-feedback', confirmOk || !confirmaSenha.value);
      }

      const tudoOk = tamanhoOk && semNomeOk && tipoCharOk && charsOk && confirmOk;
      if (changeBtn) changeBtn.disabled = !tudoOk;
      return tudoOk;
    }

    if (novaSenha && confirmaSenha) {
      [novaSenha, confirmaSenha].forEach(i => i.addEventListener('input', validaSenha));

      novaSenha.addEventListener('keydown', e => {
        if (!capsLockChange) return;
        const isOn = e.getModifierState && e.getModifierState('CapsLock');
        capsLockChange.classList.toggle('visually-hidden', !isOn);
      });
      confirmaSenha.addEventListener('keydown', e => {
        if (!capsLockChange) return;
        const isOn = e.getModifierState && e.getModifierState('CapsLock');
        capsLockChange.classList.toggle('visually-hidden', !isOn);
      });
    }

    const changeForm = document.getElementById('changeForm');
    if (changeForm) {
      changeForm.addEventListener('submit', e => {
        e.preventDefault();
        if (!checaSenhaVazia()) {
          alert('Preencha todos os campos obrigatórios.');
          return;
        }
        if (validaSenha()) {
          alert('Senha alterada com sucesso. Redirecionando...');
          location.href = 'success.html';
        }
      });
    }
  } // fim bloco change.html

}); // fim DOMContentLoaded
