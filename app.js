// Gaya halaman login/daftar ada di login.css; dimuat otomatis agar style.css tidak perlu diubah.
(function loadLoginStyles() {
    if (document.querySelector('link[href^="login.css"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'login.css?v=20261218';
    document.head.appendChild(link);
})();
const KEY = 'unsulbar_pengaduan_v1';
const seed = {
   users: [
      { id: 1, name: 'Mahasiswa Demo', username: 'mahasiswa', password: '123456', role: 'mahasiswa' },
      { id: 2, name: 'Admin Kampus', username: 'admin', password: 'admin123', role: 'admin' },
      { id: 3, name: 'Petugas Fasilitas', username: 'petugas', password: 'petugas123', role: 'petugas' }
   ],
   categories: ['Ruang kelas', 'Laboratorium', 'Toilet', 'Jaringan internet', 'Proyektor', 'Kursi dan meja', 'Listrik dan lampu', 'Lainnya'],
   complaints: [], updates: []
};
let db = loadDB(), user = null, page = 'dashboard', selectedId = null, publicPage = 'landing';

function loadDB() {  try { const saved = JSON.parse(localStorage.getItem(KEY));  if (!saved) {return structuredClone(seed);}const users = Array.isArray(saved.users) ? saved.users : []; seed.users.forEach(defaultUser => { const exists = users.some( u => u.username === defaultUser.username ); if (!exists) {users.push(defaultUser);} }); return {...structuredClone(seed), ...saved, users: users }; } catch (e) { return structuredClone(seed);}}
function save() { /* Data utama tersimpan di MySQL melalui API PHP. */ }
async function apiRequest(url, options = {}) { const response = await fetch(url, { credentials: 'same-origin', ...options }); let result; try { result = await response.json(); } catch { throw new Error('Respons server tidak valid.'); } if (!response.ok || result.success === false) throw new Error(result.message || 'Permintaan gagal.'); return result; }
async function refreshData() { const result = await apiRequest('backend/api/data.php'); db.categories = result.categories || []; db.complaints = result.complaints || []; db.updates = result.updates || []; db.users = result.users || []; }
function esc(s = '') { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) }
function date(v) { return new Date(v).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) }
function code() { return 'PGD-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6) }
function badge(s) { return `<span class="badge s-${s.toLowerCase().replaceAll(' ', '-')}">${esc(s)}</span>` }
function render() { if (!user) { publicPage === 'login' ? login() : landing(); return } if (user.role === 'mahasiswa') { studentApp() } else { adminApp() } }

function landing() {
   document.getElementById('app').innerHTML = `
 <div class="landing-page">
  <header class="landing-nav">
   <a class="landing-brand" href="#" aria-label="Beranda">
    <img src="logo-unsulbar.jpg" alt="Logo Universitas Sulawesi Barat">
    <span><strong>UNSULBAR</strong><small>Sistem Pengaduan Fasilitas Kampus</small></span>
   </a>
   <nav class="landing-links"><a href="#tentang">Tentang</a><a href="#alur">Alur Pengaduan</a><a href="#" id="openRegister">Daftar</a><button class="btn nav-login" id="openLogin">Masuk Aplikasi <span>→</span></button></nav>
  </header>
  <main>
   <section class="hero">
    <div class="hero-copy">
     <span class="eyebrow"><i></i> LAYANAN DIGITAL KAMPUS</span>
     <h1>Fasilitas kampus yang baik, dimulai dari <em>laporan Anda.</em></h1>
     <p class="hero-desc">Sampaikan kendala fasilitas kampus dengan mudah, pantau proses penanganannya, dan bantu wujudkan lingkungan belajar yang lebih nyaman untuk seluruh civitas akademika.</p>
     <div class="hero-actions"><button class="btn hero-btn" id="startReport">Buat Pengaduan <span>↗</span></button><a class="text-link" href="#alur">Pelajari alurnya <span>↓</span></a></div>
     <div class="hero-note"><span class="note-icon">✓</span><span>Pelaporan terarah <b>·</b> Status transparan <b>·</b> Tindak lanjut tercatat</span></div>
    </div>
    <div class="hero-art" aria-label="Ilustrasi layanan pengaduan kampus">
     <div class="art-glow"></div><div class="art-card">
      <div class="art-top"><span class="art-dot"></span><span>PORTAL PENGADUAN</span><span class="art-menu">•••</span></div>
      <div class="art-icon">⌂</div><h3>Fasilitas Kampus</h3><p>Laporkan masalah fasilitas di sekitar Anda.</p>
      <div class="art-row"><span class="art-check">✓</span><div><b>Laporan diterima</b><small>Pengaduan berhasil dicatat</small></div><span class="art-status">Baru</span></div>
      <div class="art-row"><span class="art-check gold">↗</span><div><b>Proses terpantau</b><small>Perkembangan dapat dilihat</small></div></div>
      <div class="art-progress"><span></span></div><small class="progress-caption">ALUR PENANGANAN LAPORAN</small>
     </div>
     <div class="floating-tag"><span>✦</span> Aspirasi Anda berarti</div>
     <div class="art-stamp"><img src="logo-unsulbar.jpg" alt=""><span>UNIVERSITAS<br><b>SULAWESI BARAT</b></span></div>
    </div>
   </section>
   <section class="feature-strip" id="tentang">
    <div><span class="feature-no">01</span><b>Laporkan</b><p>Sampaikan kerusakan dengan informasi yang jelas.</p></div>
    <div><span class="feature-no">02</span><b>Pantau</b><p>Lihat status laporan tanpa harus bertanya berulang kali.</p></div>
    <div><span class="feature-no">03</span><b>Tindak lanjuti</b><p>Petugas mencatat proses penanganan secara teratur.</p></div>
   </section>
   <section class="how-section" id="alur"><div><span class="eyebrow dark">MUDAH DAN TERARAH</span><h2>Pengaduan dalam tiga langkah.</h2></div><p>Gunakan portal ini sebagai saluran pelaporan fasilitas kampus. Setiap laporan memuat lokasi, kategori, dan uraian masalah agar lebih mudah diperiksa oleh petugas.</p></section>
   <section class="cta-band"><div><span>BERSAMA MENJAGA FASILITAS KAMPUS</span><h2>Temukan masalahnya. Laporkan. Pantau penyelesaiannya.</h2></div><button class="btn cta-btn" id="ctaLogin">Masuk ke Portal <span>→</span></button></section>
  </main>
  <footer class="landing-footer"><span>© 2026 Universitas Sulawesi Barat</span><span>Portal Pengaduan Fasilitas Kampus</span></footer>
 </div>`;
}


let authMode = 'login', authNotice = '', authPrefillEmail = '';

function authMessage(el, text, type) {
    const p = document.createElement('p');
    p.className = type === 'ok' ? 'auth-msg auth-ok' : 'auth-msg auth-error';
    p.setAttribute('role', type === 'ok' ? 'status' : 'alert');
    p.textContent = text;
    el.replaceChildren(p);
}

function login() {
    const isRegister = authMode === 'register';
    const loginFields = `
                <label>Login sebagai</label>
                <select name="role" required>
                    <option value="">Pilih peran pengguna</option>
                    <option value="mahasiswa" ${authPrefillEmail ? 'selected' : ''}>Mahasiswa</option>
                    <option value="petugas">Petugas</option>
                    <option value="admin">Admin</option>
                </select>

                <label>Email aktif</label>
                <input name="email" type="email" autocomplete="username" required placeholder="nama@email.com" value="${esc(authPrefillEmail)}">

                <label>Kata sandi</label>
                <input name="password" type="password" autocomplete="current-password" required placeholder="Masukkan kata sandi">

                <button class="btn full">Masuk</button>`;
    const registerFields = `
                <label>Nama lengkap</label>
                <input name="nama" type="text" autocomplete="name" required minlength="3" maxlength="100" placeholder="Nama sesuai identitas">

                <label>Email aktif</label>
                <input name="email" type="email" autocomplete="email" required placeholder="nama@email.com">

                <label>Kata sandi</label>
                <input name="password" type="password" autocomplete="new-password" required minlength="8" maxlength="72" placeholder="Minimal 8 karakter, huruf dan angka">

                <label>Ulangi kata sandi</label>
                <input name="password_confirm" type="password" autocomplete="new-password" required minlength="8" maxlength="72" placeholder="Ketik ulang kata sandi">

                <p class="hint auth-role-note">Akun baru terdaftar sebagai <b>Mahasiswa</b>. Akun petugas dan admin dibuat oleh administrator.</p>

                <button class="btn full">Daftar</button>`;

    document.getElementById('app').innerHTML = `
    <div class="login-page">
        <div class="login-wrap">
            <img class="login-logo" src="logo-unsulbar.jpg" alt="Logo Universitas Sulawesi Barat">
            <h1>Universitas Sulawesi Barat</h1>
            <p>Sistem Pengaduan Fasilitas Kampus</p>

            <div class="auth-tabs" role="tablist" aria-label="Pilih masuk atau daftar">
                <button type="button" role="tab" class="auth-tab ${isRegister ? '' : 'active'}" data-auth="login" aria-selected="${!isRegister}">Masuk</button>
                <button type="button" role="tab" class="auth-tab ${isRegister ? 'active' : ''}" data-auth="register" aria-selected="${isRegister}">Daftar</button>
            </div>

            <form class="login-card" id="${isRegister ? 'registerForm' : 'loginForm'}" novalidate>
                <h2>${isRegister ? 'Buat akun baru' : 'Masuk'}</h2>
                <p class="hint">${isRegister ? 'Daftar untuk mengirim dan memantau pengaduan Anda.' : 'Masuk menggunakan akun yang telah terdaftar.'}</p>
                <div id="authNotice"></div>
                ${isRegister ? registerFields : loginFields}
                <div id="loginError"></div>
                <p class="auth-switch">${isRegister
                    ? 'Sudah punya akun? <button type="button" class="link-btn" data-auth="login">Masuk</button>'
                    : 'Belum punya akun? <button type="button" class="link-btn" data-auth="register">Daftar sekarang</button>'}</p>
            </form>

            <p class="footer-note">Majene, Sulawesi Barat</p>
            <button class="landing-back" id="backLanding">
                ← Kembali ke halaman beranda
            </button>
        </div>
    </div>`;

    document.querySelectorAll('[data-auth]').forEach(b => {
        b.onclick = () => { authMode = b.dataset.auth; authNotice = ''; authPrefillEmail = ''; login(); };
    });
    if (authNotice) {
        authMessage(document.getElementById('authNotice'), authNotice, 'ok');
        authNotice = '';
    }

    const loginError = document.getElementById('loginError');

    if (isRegister) {
        document.getElementById('registerForm').onsubmit = async e => {
            e.preventDefault();
            const form = new FormData(e.target);
            const nama = String(form.get('nama') || '').trim();
            const email = String(form.get('email') || '').trim().toLowerCase();
            const password = String(form.get('password') || '');
            const password_confirm = String(form.get('password_confirm') || '');
            const submitButton = e.target.querySelector('button.full');

            loginError.textContent = '';
            if (nama.length < 3) return authMessage(loginError, 'Nama lengkap minimal 3 karakter.', 'error');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return authMessage(loginError, 'Masukkan alamat email yang valid.', 'error');
            if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return authMessage(loginError, 'Kata sandi minimal 8 karakter dan mengandung huruf serta angka.', 'error');
            if (password !== password_confirm) return authMessage(loginError, 'Konfirmasi kata sandi tidak sama.', 'error');

            submitButton.disabled = true;
            submitButton.textContent = 'Mendaftarkan...';
            try {
                const response = await fetch('backend/api/register.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({ nama, email, password, password_confirm })
                });
                const result = await response.json();
                if (!response.ok || !result.success) {
                    authMessage(loginError, result.message || 'Pendaftaran gagal. Silakan coba kembali.', 'error');
                    return;
                }
                authMode = 'login';
                authPrefillEmail = email;
                authNotice = result.message || 'Pendaftaran berhasil. Silakan masuk.';
                login();
            } catch (error) {
                authMessage(loginError, 'Tidak dapat terhubung ke server. Periksa Apache, MySQL, dan file API pendaftaran.', 'error');
                console.error('Register error:', error);
            } finally {
                const btn = document.querySelector('#registerForm button.full');
                if (btn) { btn.disabled = false; btn.textContent = 'Daftar'; }
            }
        };
        return;
    }

    document.getElementById('loginForm').onsubmit = async e => {
        e.preventDefault();

        const form = new FormData(e.target);
        const email = String(form.get('email') || '').trim().toLowerCase();
        const role = String(form.get('role') || '').trim();
        const password = String(form.get('password') || '');
        const submitButton = e.target.querySelector('button.full');

        loginError.textContent = '';
        if (!role || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
            return authMessage(loginError, 'Pilih peran, masukkan email yang valid, dan isi kata sandi.', 'error');
        }

        submitButton.disabled = true;
        submitButton.textContent = 'Memeriksa...';

        try {
            const response = await fetch('backend/api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ email, role, password })
            });
            const result = await response.json();

            if (!response.ok || !result.success) {
                authMessage(loginError, result.message || 'Login gagal. Silakan coba kembali.', 'error');
                return;
            }

            user = {
                id: Number(result.user.id),
                name: result.user.nama,
                username: result.user.email,
                email: result.user.email,
                role: result.user.role
            };
            page = 'dashboard';
            await refreshData();
            render();
        } catch (error) {
            authMessage(loginError, 'Tidak dapat terhubung ke server. Periksa Apache, MySQL, dan file API login.', 'error');
            console.error('Login error:', error);
        } finally {
            const btn = document.querySelector('#loginForm button.full');
            if (btn) { btn.disabled = false; btn.textContent = 'Masuk'; }
        }
    };
}

function iconFor(key) {
   const icons = { dashboard: '⌂', create: '＋', history: '◷', complaints: '▤', updates: '↻', categories: '▦', users: '♟' };
   return icons[key] || '•';
}
function layout(content, active) {
   let links = user.role === 'mahasiswa' ? [['dashboard', 'Dashboard'], ['create', 'Buat pengaduan'], ['history', 'Riwayat saya']] : (user.role === 'admin' ? [['dashboard', 'Dashboard'], ['categories', 'Kategori fasilitas'], ['complaints', 'Pengaduan'], ['updates', 'Riwayat tindak lanjut'], ['users', 'Data pengguna']] : [['dashboard', 'Dashboard'], ['complaints', 'Pengaduan'], ['updates', 'Riwayat tindak lanjut']]);
   document.getElementById('app').innerHTML = `<div class="shell">
 <aside class="sidebar"><div class="sidebar-photo" aria-hidden="true"></div>
 <div class="brand"><img src="logo-unsulbar.jpg" alt="Logo Universitas Sulawesi Barat"><span><b>Sistem Pengaduan</b><small>Fasilitas Kampus</small><small class="brand-campus">UNIVERSITAS SULAWESI BARAT</small></span></div>
 <nav class="nav">${links.map(([p, l]) => `<button class="${active === p ? 'active' : ''}" data-page="${p}"><span class="nav-icon">${iconFor(p)}</span><span>${l}</span></button>`).join('')}
 <button class="logout-nav" id="logout"><span class="nav-icon">⇥</span><span>Logout</span></button></nav>
 <div class="side-motto">Bersama Mewujudkan<br>Kampus yang Lebih Baik<span></span></div>
 </aside>
 <section class="workspace"><header class="app-topbar"><button class="hamburger" id="toggleSidebar" aria-label="Tutup atau buka menu">☰</button><div class="profile-area"><button class="profile-button" id="profileToggle"><span class="profile-avatar">${esc((user.name || 'U').charAt(0).toUpperCase())}</span><span class="profile-name">${esc(user.name)}</span><span class="profile-role">${user.role === 'admin' ? 'Admin' : user.role === 'petugas' ? 'Petugas' : 'Mahasiswa'}</span><span class="profile-chevron">⌄</span></button><div class="profile-menu" id="profileMenu"><b>${esc(user.name)}</b><small>${esc(user.username)} · ${esc(user.role)}</small><button id="profileLogout">Keluar dari aplikasi</button></div></div></header><main class="main">${content}</main></section>
 </div>`;
   document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => { page = b.dataset.page; selectedId = null; render() });
   const logout = async () => {
        try {
            await fetch('backend/api/logout.php', {
                method: 'POST',
                credentials: 'same-origin'
            });
        } catch (error) {
            console.error('Logout error:', error);
        }
        user = null;
        db = structuredClone(seed);
        page = 'dashboard';
        publicPage = 'landing';
        render();
    };
   document.getElementById('logout').onclick = logout;
   document.getElementById('profileLogout').onclick = logout;
   document.getElementById('profileToggle').onclick = () => document.getElementById('profileMenu').classList.toggle('show');
   document.getElementById('toggleSidebar').onclick = () => document.querySelector('.shell').classList.toggle('sidebar-collapsed');
}
function stat(label, n) { return `<div class="stat"><span>${label}</span><strong>${n}</strong></div>` }
function studentApp() {
   let mine = db.complaints.filter(c => c.userId === user.id), total = mine.length, process = mine.filter(c => c.status !== 'Selesai').length, done = mine.filter(c => c.status === 'Selesai').length;
   let body = page === 'create' ? studentCreate() : page === 'history' ? studentHistory(mine) : page === 'show' ? studentDetail() : `<div class="top"><div><h1>Halo, ${esc(user.name)}</h1><p class="subtitle">Dashboard mahasiswa · Universitas Sulawesi Barat</p></div><button class="btn" id="newComplaint">+ Buat pengaduan</button></div><div class="stats">${stat('Total pengaduan', total)}${stat('Belum selesai', process)}${stat('Selesai', done)}</div><section class="card"><h3>Laporan terbaru</h3>${studentTable(mine.slice().reverse().slice(0, 5))}</section>`;
   layout(body, page)
}
function studentTable(rows) { return `<div class="table-wrap"><table><thead><tr><th>No. laporan</th><th>Judul</th><th>Kategori</th><th>Tanggal</th><th>Status</th><th></th></tr></thead><tbody>${rows.length ? rows.map(c => `<tr><td>${esc(c.code)}</td><td>${esc(c.title)}</td><td>${esc(c.category)}</td><td>${date(c.createdAt)}</td><td>${badge(c.status)}</td><td><button class="btn small" data-detail="${c.id}">Detail</button></td></tr>`).join('') : `<tr><td colspan="6" class="empty">Belum ada laporan. Silakan buat pengaduan pertama Anda.</td></tr>`}</tbody></table></div>` }
function studentCreate() { return `<div class="top"><div><h1>Buat pengaduan</h1><p class="subtitle">Jelaskan kerusakan fasilitas agar petugas dapat menindaklanjuti.</p></div></div><form class="card" id="complaintForm"><div class="form-grid"><div><label>Kategori fasilitas *</label><select name="category" required><option value="">Pilih kategori</option>${db.categories.map(c => `<option>${esc(c)}</option>`).join('')}</select></div><div><label>Lokasi *</label><input name="location" required placeholder="Contoh: Gedung B, ruang 204"></div><div class="span2"><label>Judul pengaduan *</label><input name="title" required placeholder="Contoh: Proyektor tidak menyala"></div><div class="span2"><label>Uraian masalah *</label><textarea name="description" required placeholder="Jelaskan kondisi, sejak kapan terjadi, dan dampaknya"></textarea></div><div class="span2"><label>Lampiran foto (opsional)</label><input type="file" name="photo" accept="image/*"><p class="footer-note">Foto disimpan ke server. Format JPG, PNG, atau WEBP; maksimal 2 MB.</p></div></div><div class="actions"><button class="btn">Kirim pengaduan</button><button type="button" class="btn secondary" id="cancel">Batal</button></div></form>` }
function studentHistory(mine) { return `<div class="top"><div><h1>Riwayat pengaduan saya</h1><p class="subtitle">Daftar laporan yang pernah dikirim.</p></div></div><section class="card">${studentTable(mine.slice().reverse())}</section>` }
function studentDetail() { let c = db.complaints.find(x => x.id === selectedId && x.userId === user.id); if (!c) return '<p>Pengaduan tidak ditemukan.</p>'; return `<div class="top"><div><h1>${esc(c.code)} · ${esc(c.title)}</h1><p class="subtitle">Dikirim ${date(c.createdAt)}</p></div>${badge(c.status)}</div><div class="detail-grid"><section class="card">${info('Kategori', c.category)}${info('Lokasi', c.location)}${info('Uraian masalah', c.description)}${c.photo ? `<div class="info-row"><small>Foto bukti</small><img src="${c.photo}" style="max-width:100%;border-radius:9px"></div>` : ''}<button class="btn secondary" id="back">Kembali</button></section><section class="card"><h3>Riwayat tindak lanjut</h3>${timeline(c.id)}</section></div>` }
function info(k, v) { return `<div class="info-row"><small>${k}</small><p>${esc(v || '-')}</p></div>` }
function timeline(id) { let ups = db.updates.filter(u => u.complaintId === id).sort((a, b) => new Date(b.at) - new Date(a.at)); return ups.length ? `<div class="timeline">${ups.map(u => `<div class="timeline-item">${badge(u.status)}<p>${esc(u.note)}</p><small>${esc(u.by)} · ${date(u.at)}</small></div>`).join('')}</div>` : '<p class="muted">Belum ada tindak lanjut.</p>' }
function adminApp() { let body = page === 'complaints' ? adminComplaints() : page === 'updates' ? adminUpdates() : page === 'categories' ? adminCategories() : page === 'users' ? adminUsers() : page === 'detail' ? adminDetail() : adminDashboard(); layout(body, page === 'detail' ? 'complaints' : page) }
function adminDashboard() {
   const total = db.complaints.length;
   const count = status => db.complaints.filter(c => c.status === status).length;
   const cards = [
      ['Total Pengaduan', total, '▤', 'red', 'Seluruh laporan tercatat'],
      ['Dalam Proses', count('Diproses') + count('Ditindaklanjuti'), '◷', 'green', 'Sedang ditangani petugas'],
      ['Menunggu Verifikasi', count('Baru'), '⬟', 'gold', 'Laporan yang baru masuk'],
      ['Selesai', count('Selesai'), '✓', 'rose', 'Laporan telah diselesaikan']
   ];
   const categoryCounts = db.categories.map(name => ({ name, value: db.complaints.filter(c => c.category === name).length })).sort((a, b) => b.value - a.value).slice(0, 6);
   const maxCat = Math.max(1, ...categoryCounts.map(x => x.value));
   const recent = db.complaints.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
   const incoming = db.complaints.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
   return `<div class="dashboard-heading"><h1>Dashboard</h1></div>
 <section class="welcome-banner"><div><h2>Selamat Datang, ${esc(user.name)}!</h2><p>Kelola pengaduan fasilitas kampus dengan mudah dan cepat.</p></div><div class="welcome-art"><img src="gedung-unsulbar.jpg" alt=""></div></section>
 <section class="dashboard-stats">${cards.map(([label, n, ic, color, desc]) => `<article class="metric-card metric-${color}"><span class="metric-icon">${ic}</span><div class="metric-copy"><small>${label}</small><strong>${n}</strong><em>${desc}</em></div></article>`).join('')}</section>
 <div class="dashboard-middle">
  <section class="panel category-panel"><div class="panel-heading"><h3><span class="heading-icon">▥</span> Pengaduan per Kategori</h3><span class="period-label">Semua Data</span></div>
   <div class="category-chart">${categoryCounts.length && total ? categoryCounts.map(x => `<div class="bar-item"><div class="bar-value">${x.value}</div><div class="bar-track"><span style="height:${Math.max(5, (x.value / maxCat) * 100)}%"></span></div><small>${esc(x.name)}</small></div>`).join('') : '<p class="empty">Belum ada data pengaduan untuk ditampilkan.</p>'}</div>
  </section>
  <section class="panel recent-panel"><div class="panel-heading"><h3><span class="heading-icon">▤</span> Pengaduan Terbaru</h3><button class="text-action" data-page="complaints">Lihat Semua →</button></div>
   <div class="table-wrap"><table class="compact-table"><thead><tr><th>No</th><th>Judul Pengaduan</th><th>Kategori</th><th>Status</th><th>Tanggal</th></tr></thead><tbody>${recent.length ? recent.map((c, i) => `<tr><td>${i + 1}</td><td>${esc(c.title)}</td><td>${esc(c.category)}</td><td>${badge(c.status)}</td><td>${new Date(c.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td></tr>`).join('') : '<tr><td colspan="5" class="empty">Belum ada pengaduan terbaru.</td></tr>'}</tbody></table></div>
  </section>
 </div>
 <section class="panel incoming-panel"><div class="panel-heading"><h3><span class="heading-icon">⚑</span> Pengaduan Masuk</h3><button class="btn small" id="goComplaints">＋ Pengajuan Baru</button></div>
 <div class="table-wrap"><table class="compact-table incoming-table"><thead><tr><th>No</th><th>Nama Pelapor</th><th>Judul Pengaduan</th><th>Kategori</th><th>Lokasi</th><th>Status</th><th>Tanggal Pengajuan</th><th>Aksi</th></tr></thead><tbody>${incoming.length ? incoming.map((c, i) => `<tr><td>${i + 1}</td><td>${esc(c.reporter)}</td><td>${esc(c.title)}</td><td>${esc(c.category)}</td><td>${esc(c.location)}</td><td>${badge(c.status)}</td><td>${new Date(c.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td><td><button class="btn small" data-admin-detail="${c.id}">Detail</button></td></tr>`).join('') : '<tr><td colspan="8" class="empty">Belum ada pengaduan masuk.</td></tr>'}</tbody></table></div>
 <div class="table-foot"><span>Menampilkan ${incoming.length ? 1 : 0}–${incoming.length} dari ${total} data</span><button class="pagination-link" data-page="complaints">Lihat seluruh pengaduan →</button></div></section>`;
}
function adminTable(rows) { return `<div class="table-wrap"><table><thead><tr><th>No. laporan</th><th>Judul / lokasi</th><th>Pelapor</th><th>Kategori</th><th>Status</th><th>Tanggal</th><th></th></tr></thead><tbody>${rows.length ? rows.map(c => `<tr><td>${esc(c.code)}</td><td><b>${esc(c.title)}</b><br><span class="muted">${esc(c.location)}</span></td><td>${esc(c.reporter)}</td><td>${esc(c.category)}</td><td>${badge(c.status)}</td><td>${date(c.createdAt)}</td><td><button class="btn small" data-admin-detail="${c.id}">Detail</button></td></tr>`).join('') : `<tr><td colspan="7" class="empty">Belum ada pengaduan masuk.</td></tr>`}</tbody></table></div>` }
function adminComplaints() { return `<div class="top"><div><h1>Kelola pengaduan</h1><p class="subtitle">Cari laporan dan perbarui status penanganannya.</p></div></div><section class="card"><div class="filters"><div><label>Cari laporan</label><input id="search" placeholder="Nomor, judul, lokasi, pelapor"></div><div><label>Status</label><select id="filterStatus"><option value="">Semua</option>${['Baru', 'Diproses', 'Ditindaklanjuti', 'Selesai'].map(s => `<option>${s}</option>`).join('')}</select></div><div><label>Kategori</label><select id="filterCategory"><option value="">Semua</option>${db.categories.map(c => `<option>${esc(c)}</option>`).join('')}</select></div><button class="btn" id="resetFilter">Reset</button></div></section><section class="card" id="adminRows">${adminTable(db.complaints.slice().reverse())}</section>` }
function adminDetail() { let c = db.complaints.find(x => x.id === selectedId); if (!c) return '<p>Pengaduan tidak ditemukan.</p>'; return `<div class="top"><div><h1>${esc(c.code)} · ${esc(c.title)}</h1><p class="subtitle">Pelapor: ${esc(c.reporter)} · ${date(c.createdAt)}</p></div>${badge(c.status)}</div><div class="detail-grid"><div><section class="card">${info('Kategori', c.category)}${info('Lokasi', c.location)}${info('Uraian masalah', c.description)}${c.photo ? `<img src="${c.photo}" style="max-width:100%;border-radius:9px">` : ''}</section><form class="card" id="statusForm"><h3>Perbarui status pengaduan</h3><label>Status baru</label><select name="status">${['Baru', 'Diproses', 'Ditindaklanjuti', 'Selesai'].map(s => `<option ${s === c.status ? 'selected' : ''}>${s}</option>`).join('')}</select><label>Catatan tindak lanjut *</label><textarea name="note" required placeholder="Tuliskan tindakan yang dilakukan atau rencana tindak lanjut"></textarea><div class="actions"><button class="btn">Simpan perubahan</button><button type="button" class="btn secondary" id="back">Kembali</button></div></form></div><section class="card"><h3>Riwayat tindak lanjut</h3>${timeline(c.id)}</section></div>` }
function adminUpdates() { let ups = db.updates.slice().reverse(); return `<div class="top"><div><h1>Riwayat tindak lanjut</h1><p class="subtitle">Catatan perubahan status seluruh pengaduan.</p></div></div><section class="card">${ups.length ? `<div class="table-wrap"><table><tr><th>No. laporan</th><th>Status</th><th>Catatan</th><th>Petugas</th><th>Waktu</th></tr>${ups.map(u => { let c = db.complaints.find(c => c.id === u.complaintId); return `<tr><td>${esc(c?.code || '-')}</td><td>${badge(u.status)}</td><td>${esc(u.note)}</td><td>${esc(u.by)}</td><td>${date(u.at)}</td></tr>` }).join('')}</table></div>` : '<p class="empty">Belum ada tindak lanjut.</p>'}</section>` }
function adminCategories() { return `<div class="top"><div><h1>Kategori fasilitas</h1><p class="subtitle">Kelola pilihan kategori pada formulir pengaduan.</p></div></div><form class="card" id="categoryForm"><label>Tambah kategori baru</label><div class="actions"><input name="category" required placeholder="Nama kategori" style="max-width:350px"><button class="btn">Tambah</button></div></form><section class="card"><h3>Daftar kategori</h3>${db.categories.map((c, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)"><span>${esc(c)}</span><button class="btn danger small" data-remove-category="${i}">Hapus</button></div>`).join('')}</section>` }
function adminUsers() { return `<div class="top"><div><h1>Data pengguna</h1><p class="subtitle">Daftar akun yang terdaftar pada sistem.</p></div></div><section class="card"><div class="table-wrap"><table><tr><th>Nama</th><th>Email</th><th>Peran</th></tr>${db.users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email || '-')}</td><td>${esc(u.role)}</td></tr>`).join('')}</table></div></section>` }
document.addEventListener('click', e => { if (e.target.closest('#openRegister')) { e.preventDefault(); authMode = 'register'; authNotice = ''; authPrefillEmail = ''; publicPage = 'login'; render(); return } if (e.target.closest('#openLogin,#startReport,#ctaLogin')) { authMode = 'login'; publicPage = 'login'; render(); return } if (e.target.closest('#backLanding')) { publicPage = 'landing'; render(); return } if (e.target.id === 'goComplaints') { page = 'complaints'; render(); return } let d = e.target.closest('[data-detail]'); if (d) { selectedId = Number(d.dataset.detail); page = 'show'; render() } let a = e.target.closest('[data-admin-detail]'); if (a) { selectedId = Number(a.dataset.adminDetail); page = 'detail'; render() } if (e.target.id === 'newComplaint') { page = 'create'; render() } if (e.target.id === 'cancel') { page = 'dashboard'; render() } if (e.target.id === 'back') { page = user.role === 'mahasiswa' ? 'history' : 'complaints'; render() } let rm = e.target.closest('[data-remove-category]'); if (rm) { let i = Number(rm.dataset.removeCategory); if (confirm('Hapus kategori ini?')) { apiRequest('backend/api/categories.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',category:db.categories[i]})}).then(async()=>{await refreshData();render()}).catch(err=>alert(err.message)); } } });
document.addEventListener('submit', async e => {
   if (e.target.id === 'complaintForm') {
      e.preventDefault(); const form=e.target; const button=form.querySelector('button[type=submit],button:not([type])');
      if(button){button.disabled=true;button.textContent='Mengirim...';}
      try { const fd=new FormData(form); const result=await apiRequest('backend/api/complaints.php',{method:'POST',body:fd}); await refreshData(); page='history'; render(); alert(result.message || 'Pengaduan berhasil dikirim.'); }
      catch(err){alert(err.message || 'Pengaduan gagal dikirim.'); if(button){button.disabled=false;button.textContent='Kirim pengaduan';}}
   }
   if (e.target.id === 'statusForm') {
      e.preventDefault(); const fd=new FormData(e.target); const button=e.target.querySelector('button[type=submit],button:not([type])');
      if(button){button.disabled=true;button.textContent='Menyimpan...';}
      try { await apiRequest('backend/api/update.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({complaintId:selectedId,status:fd.get('status'),note:fd.get('note')})}); await refreshData(); page='detail'; render(); alert('Status pengaduan berhasil diperbarui.'); }
      catch(err){alert(err.message || 'Gagal memperbarui status.');if(button){button.disabled=false;button.textContent='Simpan perubahan';}}
   }
   if (e.target.id === 'categoryForm') {
      e.preventDefault(); const name=String(new FormData(e.target).get('category')||'').trim();
      try { await apiRequest('backend/api/categories.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'add',category:name})}); await refreshData(); render(); }
      catch(err){alert(err.message || 'Kategori gagal ditambahkan.');}
   }
});
document.addEventListener('input', e => { if (['search', 'filterStatus', 'filterCategory'].includes(e.target.id)) filterAdmin() }); document.addEventListener('change', e => { if (['filterStatus', 'filterCategory'].includes(e.target.id)) filterAdmin() });
function filterAdmin() { let q = (document.getElementById('search')?.value || '').toLowerCase(), s = document.getElementById('filterStatus')?.value || '', cat = document.getElementById('filterCategory')?.value || ''; let rows = db.complaints.filter(c => (!q || [c.code, c.title, c.location, c.reporter].join(' ').toLowerCase().includes(q)) && (!s || c.status === s) && (!cat || c.category === cat)).reverse(); document.getElementById('adminRows').innerHTML = adminTable(rows) }
document.addEventListener('click', e => { if (e.target.id === 'resetFilter') { render() } });
async function initializeApp() {
    try {
        const response = await fetch('backend/api/session.php', {
            method: 'GET',
            credentials: 'same-origin'
        });
        const result = await response.json();

        if (response.ok && result.success && result.user) {
            user = {
                id: Number(result.user.id),
                name: result.user.nama,
                username: result.user.email,
                email: result.user.email,
                role: result.user.role
            };
            await refreshData();
        }
    } catch (error) {
        console.error('Session/data check error:', error);
    }
    render();
}

initializeApp();
