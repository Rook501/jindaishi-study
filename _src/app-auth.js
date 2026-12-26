/* ============================================================
   登录门禁（演示用）
   ------------------------------------------------------------
   · 仅一个固定账户：admin / admin，不开放注册。
   · 账户不带任何权限区别，只作为“进入研学空间”的门禁提示。
   · 登录状态记在 localStorage，刷新/下次打开仍保持；可主动退出。
   · 说明：这是纯前端演示门禁，凭据写在代码里，不能作为真实鉴权使用。
   ============================================================ */

const AUTH_KEY = 'shigang_auth_v1';
const AUTH_USER = 'admin';
const AUTH_PASS = 'admin';

function getAuthSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.user === AUTH_USER ? s : null;
  } catch (err) {
    return null;
  }
}
function isLoggedIn() {
  return !!getAuthSession();
}
function saveAuthSession() {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ user: AUTH_USER, at: Date.now() }));
  } catch (err) {}
}
function clearAuthSession() {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch (err) {}
}

/* 显示登录页：隐藏主视图与底部导航 */
function showLoginScreen(message) {
  const view = document.getElementById('loginView');
  if (!view) return;
  view.hidden = false;
  document.body.classList.add('is-logged-out');
  const main = document.getElementById('mainView');
  if (main) main.innerHTML = '';
  const err = document.getElementById('loginErr');
  if (err) {
    err.textContent = message || '';
    err.classList.toggle('is-on', !!message);
  }
  const pwd = document.getElementById('loginPass');
  if (pwd) pwd.value = '';
  const form = document.getElementById('loginForm');
  if (form) form.reset();
  setTimeout(() => {
    const user = document.getElementById('loginUser');
    if (user) user.focus({ preventScroll: true });
  }, 120);
}

/* 登录成功后进入应用 */
function enterApp() {
  const view = document.getElementById('loginView');
  if (view) view.hidden = true;
  document.body.classList.remove('is-logged-out');
  if (!location.hash || location.hash === '#/login') {
    history.replaceState(null, '', '#/');
  }
  renderRoute({});
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* 校验并登录 */
function submitLogin() {
  const userEl = document.getElementById('loginUser');
  const passEl = document.getElementById('loginPass');
  const errEl = document.getElementById('loginErr');
  const card = document.querySelector('.login-card');
  const user = userEl ? userEl.value.trim() : '';
  const pass = passEl ? passEl.value : '';
  if (!user || !pass) {
    if (errEl) {
      errEl.textContent = '请输入账户与密码';
      errEl.classList.add('is-on');
    }
    return;
  }
  if (user === AUTH_USER && pass === AUTH_PASS) {
    saveAuthSession();
    enterApp();
    setTimeout(() => showToast('已进入研学空间，欢迎回来', 'success', 2000), 260);
    return;
  }
  if (errEl) {
    errEl.textContent = '账户或密码不正确，请重试';
    errEl.classList.add('is-on');
  }
  if (card) {
    card.classList.remove('is-shake');
    void card.offsetWidth;
    card.classList.add('is-shake');
  }
  if (passEl) {
    passEl.value = '';
    passEl.focus({ preventScroll: true });
  }
}

/* 退出登录 */
function logoutApp() {
  showConfirm({
    title: '退出登录？',
    message: '退出后需要重新输入账户密码；本机研学进度不会被删除。',
    confirmText: '退出登录',
    onConfirm() {
      clearAuthSession();
      showLoginScreen('已退出登录，可重新登录');
      showToast('已退出登录', '', 1800);
    }
  });
}

function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (form && !form.dataset.bound) {
    form.dataset.bound = '1';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitLogin();
    });
  }
}
