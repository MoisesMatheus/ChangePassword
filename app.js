// Arquivo: js/app.js
(function(){
  const qs = sel => document.querySelector(sel);

  // ---------- LOGIN PAGE (mantido como estava) ----------
  if(qs('#loginForm')){
    const loginForm = qs('#loginForm');
    const loginUser = qs('#loginUser');
    const loginPass = qs('#loginPass');
    const loginBtn = qs('#loginBtn');
    const loginError = qs('#loginError');
    const toggleLoginPass = qs('#toggleLoginPass');
    const capsLockLogin = qs('#capsLockLogin');

    function checkRequiredLogin() {
      const userEmpty = !loginUser.value.trim();
      const passEmpty = !loginPass.value.trim();

      loginUser.classList.toggle('is-invalid', userEmpty);
      loginPass.classList.toggle('is-invalid', passEmpty);

      if (userEmpty || passEmpty) {
        loginError.textContent = 'Preencha todos os campos obrigatórios.';
        loginError.classList.remove('visually-hidden');
      } else {
        loginError.classList.add('visually-hidden');
      }

      loginBtn.disabled = userEmpty || passEmpty;
      return !(userEmpty || passEmpty);
    }

    function showCaps(e) {
      if (!capsLockLogin) return;
      const isOn = e.getModifierState && e.getModifierState('CapsLock');
      capsLockLogin.classList.toggle('visually-hidden', !isOn);
    }

    [loginUser, loginPass].forEach(i => {
      if (!i) return;
      i.addEventListener('input', () => {
        checkRequiredLogin();
        if (loginError) loginError.classList.add('visually-hidden');
      });
    });

    if (loginPass) {
      loginPass.addEventListener('keydown', showCaps);
      loginPass.addEventListener('keyup', showCaps);
    }

    if (toggleLoginPass && loginPass) {
      toggleLoginPass.addEventListener('click', () => {
        loginPass.type = loginPass.type === 'password' ? 'text' : 'password';
        toggleLoginPass.setAttribute('aria-pressed', loginPass.type === 'text');
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', e => {
        e.preventDefault();

        if (!checkRequiredLogin()) return;

        const user = loginUser.value.trim();
        const pass = loginPass.value.trim();

        if (user === 'admin' && pass === 'admin') {
          location.href = 'change.html';
        } else {
          loginError.textContent = 'Usuário ou senha inválidos.';
          loginError.classList.remove('visually-hidden');
          [loginUser, loginPass].forEach(i => {
            if (i) i.classList.add('is-invalid');
          });
        }
      });
    }
  }

  // ---------- CHANGE PAGE (adaptado para IDs em português / suporte a fallbacks) ----------
  if(qs('#changeForm')){
    const SESSION_SECONDS = 180;
    let remaining = SESSION_SECONDS;
    let timerInterval = null;

    // timer: prefer the span id used in HTML (time-remaining), otherwise fallbacks
    const elTimer = qs('#time-remaining') || qs('#session-timer') || qs('#sessionTimer');
    const startTimer = () => {
      if (!elTimer) return; // se não existir, não tentar atualizar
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
        elTimer.textContent = `${m}:${s}`;
        elTimer.classList.toggle('text-danger', remaining <= 10);
        elTimer.classList.toggle('text-success', remaining > 10);
      }
      tick();
      timerInterval = setInterval(tick, 1000);
    };
    startTimer();

    // Seletores: usar IDs em português do HTML; aceitar fallbacks em inglês
    const fullName = qs('#nomeCompleto') || qs('#fullName');
    const userName = qs('#usuario') || qs('#userName');
    const newPass = qs('#novaSenha') || qs('#newPass');
    const confirmPass = qs('#confirmaSenha') || qs('#confirmPass');
    const changeBtn = qs('#btnAlterar') || qs('#changeBtn');
    const cancelBtn = qs('#cancelBtn');
    const capsLockChange = qs('#capsAlert') || qs('#capsLockChange');

    // barras de progresso - IDs presentes em change.html
    const barLength = qs('#crit-minimo') || qs('#barLength');
    const barNoName = qs('#crit-nomeuser') || qs('#barNoName');
    const barGroups = qs('#crit-grupos') || qs('#barGroups');
    const barChars = qs('#crit-invalido') || qs('#barChars');

    // mensagens de erro existentes no HTML
    const erroSenha = qs('#erroSenha');
    const erroConfirma = qs('#erroConfirma');

    function hasInvalidChars(p) {
      for (let i = 0; i < p.length; i++) {
        const code = p.charCodeAt(i);
        if (code < 32 || code === 127) return true;
      }
      return false;
    }

    function countGroups(p) {
      let upper = /[A-Z]/.test(p);
      let lower = /[a-z]/.test(p);
      let digit = /[0-9]/.test(p);
      let special = /[^A-Za-z0-9\s]/.test(p);
      return [upper, lower, digit, special].filter(Boolean).length;
    }

    function containsUserParts(p) {
      const uname = (userName && userName.value) ? userName.value.trim().toLowerCase() : '';
      const nameParts = (fullName && fullName.value) ? fullName.value.split(/\s+/).map(x => x.toLowerCase()).filter(Boolean) : [];
      const pwd = p.toLowerCase();
      if (uname && uname.length >= 3 && pwd.includes(uname)) return true;
      for (const part of nameParts) {
        if (part.length >= 3 && pwd.includes(part)) return true;
      }
      return false;
    }

    function noLeadingTrailingSpaces(p) {
      return p === p.trim();
    }

    function checkRequiredChange() {
      if (!newPass || !confirmPass) return false;
      const newEmpty = !newPass.value.trim();
      const confEmpty = !confirmPass.value.trim();

      newPass.classList.toggle('is-invalid', newEmpty);
      confirmPass.classList.toggle('is-invalid', confEmpty);

      return !(newEmpty || confEmpty);
    }

    function validateAll() {
      if (!checkRequiredChange()) {
        if (changeBtn) changeBtn.disabled = true;
        return false;
      }

      const p = newPass.value || '';
      const okLength = p.length >= 12;
      if (barLength) {
        barLength.style.width = Math.min(100, (p.length / 12) * 100) + '%';
        barLength.className = 'progress-bar ' + (okLength ? 'bg-success' : 'bg-danger');
      }

      const okNoName = !containsUserParts(p);
      if (barNoName) {
        barNoName.style.width = okNoName ? '100%' : '0%';
        barNoName.className = 'progress-bar ' + (okNoName ? 'bg-success' : 'bg-danger');
      }

      const groups = countGroups(p);
      const okGroups = groups >= 3;
      if (barGroups) {
        barGroups.style.width = Math.min(100, (groups / 4) * 100) + '%';
        barGroups.className = 'progress-bar ' + (okGroups ? 'bg-success' : 'bg-danger');
      }

      const okChars = noLeadingTrailingSpaces(p) && !hasInvalidChars(p);
      if (barChars) {
        barChars.style.width = okChars ? '100%' : '0%';
        barChars.className = 'progress-bar ' + (okChars ? 'bg-success' : 'bg-danger');
      }

      const okConfirm = p.length > 0 && p === (confirmPass.value || '');
      if (erroConfirma) {
        // mostrar/ocultar texto de validação de confirmação
        erroConfirma.classList.toggle('d-none', okConfirm || !confirmPass.value);
      }

      const allOk = okLength && okNoName && okGroups && okChars && okConfirm;
      if (changeBtn) changeBtn.disabled = !allOk;
      return allOk;
    }

    if (newPass && confirmPass) {
      [newPass, confirmPass].forEach(i => i.addEventListener('input', validateAll));

      newPass.addEventListener('keydown', e => {
        if (!capsLockChange) return;
        const isOn = e.getModifierState && e.getModifierState('CapsLock');
        capsLockChange.classList.toggle('d-none', !isOn);
      });
      newPass.addEventListener('keyup', e => {
        if (!capsLockChange) return;
        const isOn = e.getModifierState && e.getModifierState('CapsLock');
        capsLockChange.classList.toggle('d-none', !isOn);
      });
    }

    // botões de alternância: usar os botões com classe .toggle-password (existem no HTML)
    const toggleBtns = document.querySelectorAll('.toggle-password');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetSel = btn.dataset.target;
        if (!targetSel) return;
        const target = qs(targetSel) || document.querySelector(targetSel);
        if (!target) return;
        target.type = target.type === 'password' ? 'text' : 'password';
        btn.setAttribute('aria-pressed', target.type === 'text');
      });
    });

    if (cancelBtn) cancelBtn.addEventListener('click', () => location.href = 'login.html');

    const form = qs('#changeForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        if (!checkRequiredChange()) {
          alert('Preencha todos os campos obrigatórios.');
          return;
        }
        if (validateAll()) {
          alert('Senha alterada com sucesso. Redirecionando...');
          location.href = 'success.html';
        }
      });
    }
  }
})();
