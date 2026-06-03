const API = 'http://localhost:4000/api';
const state = {
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
};

function setAuth(token, user) {
  state.token = token; state.user = user;
  if (token) { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); }
  else { localStorage.removeItem('token'); localStorage.removeItem('user'); }
  renderNav();
}

async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(API + path, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function renderNav() {
  const nav = document.getElementById('nav');
  if (state.user) {
    nav.innerHTML = `<span class="user">Hi, ${esc(state.user.username)}</span>
      <button onclick="showNewPost()">+ New Post</button>
      <button onclick="logout()">Logout</button>`;
  } else {
    nav.innerHTML = `<button onclick="showLogin()">Login</button>
      <button onclick="showRegister()">Register</button>`;
  }
}

function logout() { setAuth(null, null); showList(); }

async function showList() {
  const posts = await api('/posts');
  document.getElementById('app').innerHTML = posts.length
    ? posts.map(p => `
      <div class="card">
        <h2 onclick="showPost(${p.id})">${esc(p.title)}</h2>
        <div class="meta">by ${esc(p.username)} · ${new Date(p.created_at).toLocaleDateString()} · ${p.comment_count} comment(s)</div>
        <div class="content">${esc(p.content.slice(0, 200))}${p.content.length > 200 ? '...' : ''}</div>
      </div>`).join('')
    : '<div class="card"><p>No posts yet. Be the first to write one!</p></div>';
}

async function showPost(id) {
  const p = await api('/posts/' + id);
  const isOwner = state.user && state.user.id === p.user_id;
  document.getElementById('app').innerHTML = `
    <div class="card">
      <h2>${esc(p.title)}</h2>
      <div class="meta">by ${esc(p.username)} · ${new Date(p.created_at).toLocaleString()}</div>
      <div class="content">${esc(p.content)}</div>
      ${isOwner ? `<div class="actions">
        <button class="link" onclick="showEdit(${p.id})">Edit</button>
        <button class="danger" onclick="delPost(${p.id})">Delete</button>
      </div>` : ''}
    </div>
    <div class="card">
      <h3>Comments (${p.comments.length})</h3>
      ${state.user ? `
        <form onsubmit="addComment(event, ${p.id})" style="margin-top:1rem">
          <textarea name="content" placeholder="Write a comment..." required></textarea>
          <button class="primary" type="submit">Post Comment</button>
        </form>` : '<p class="meta">Login to comment.</p>'}
      ${p.comments.map(c => `
        <div class="comment">
          <div class="meta"><strong>${esc(c.username)}</strong> · ${new Date(c.created_at).toLocaleString()}</div>
          <div class="content">${esc(c.content)}</div>
          ${state.user && state.user.id === c.user_id ? `<button class="link" onclick="delComment(${c.id}, ${p.id})">Delete</button>` : ''}
        </div>`).join('')}
    </div>`;
}

function showNewPost() {
  if (!state.user) return showLogin();
  document.getElementById('app').innerHTML = `
    <div class="card">
      <h2>New Post</h2>
      <form onsubmit="createPost(event)">
        <input name="title" placeholder="Title" required />
        <textarea name="content" placeholder="Write your post..." required></textarea>
        <button class="primary" type="submit">Publish</button>
      </form>
    </div>`;
}

async function createPost(e) {
  e.preventDefault();
  const f = e.target;
  try {
    const { id } = await api('/posts', { method: 'POST', body: JSON.stringify({ title: f.title.value, content: f.content.value }) });
    showPost(id);
  } catch (err) { alert(err.message); }
}

async function showEdit(id) {
  const p = await api('/posts/' + id);
  document.getElementById('app').innerHTML = `
    <div class="card">
      <h2>Edit Post</h2>
      <form onsubmit="updatePost(event, ${id})">
        <input name="title" value="${esc(p.title)}" required />
        <textarea name="content" required>${esc(p.content)}</textarea>
        <button class="primary" type="submit">Save</button>
      </form>
    </div>`;
}

async function updatePost(e, id) {
  e.preventDefault();
  const f = e.target;
  await api('/posts/' + id, { method: 'PUT', body: JSON.stringify({ title: f.title.value, content: f.content.value }) });
  showPost(id);
}

async function delPost(id) {
  if (!confirm('Delete this post?')) return;
  await api('/posts/' + id, { method: 'DELETE' });
  showList();
}

async function addComment(e, postId) {
  e.preventDefault();
  await api(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ content: e.target.content.value }) });
  showPost(postId);
}

async function delComment(id, postId) {
  if (!confirm('Delete this comment?')) return;
  await api('/comments/' + id, { method: 'DELETE' });
  showPost(postId);
}

function showLogin() {
  document.getElementById('app').innerHTML = `
    <div class="card">
      <h2>Login</h2>
      <form onsubmit="doLogin(event)">
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required />
        <button class="primary" type="submit">Login</button>
      </form>
    </div>`;
}

async function doLogin(e) {
  e.preventDefault();
  const f = e.target;
  try {
    const { token, user } = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: f.email.value, password: f.password.value }) });
    setAuth(token, user); showList();
  } catch (err) { alert(err.message); }
}

function showRegister() {
  document.getElementById('app').innerHTML = `
    <div class="card">
      <h2>Register</h2>
      <form onsubmit="doRegister(event)">
        <input name="username" placeholder="Username" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password (6+ chars)" required />
        <button class="primary" type="submit">Create Account</button>
      </form>
    </div>`;
}

async function doRegister(e) {
  e.preventDefault();
  const f = e.target;
  try {
    const { token, user } = await api('/auth/register', { method: 'POST', body: JSON.stringify({ username: f.username.value, email: f.email.value, password: f.password.value }) });
    setAuth(token, user); showList();
  } catch (err) { alert(err.message); }
}

renderNav();
showList();
