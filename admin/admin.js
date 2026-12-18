/* =====================================================================
   ACEA Portal Asesmen — Dashboard Admin / Psikolog
   ===================================================================== */
(function () {
  'use strict';
  var C = window.ACEA_CONFIG, api = window.ACEA_API, R = window.ACEA_REPORT, esc = R.esc;
  var app = document.getElementById('app');
  var ST = { pkgs: {}, user: null, filter: 'all', q: '', tests: null, psys: null };
  var LOGO = '../assets/logo.png';

  /* ------------------------------------------------------------ util */
  var I = {
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/></svg>',
    test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    psy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.7-1.5 1.7-2 3-2s2.3.5 3 2M14 10h4M14 13h3"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.71.22 1.36.19 1.88.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.2-4.24 9.43-9.45 9.43M20.1 3.9A11.3 11.3 0 0 0 12.05.6C5.77.6.66 5.7.66 11.98c0 2 .53 3.96 1.52 5.69L.57 23.4l5.87-1.54a11.4 11.4 0 0 0 5.6 1.43c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2M8 18.5h2M14 18.5h2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };
  var STATUS = {
    issued: ['Belum mulai', 'n'], in_progress: ['Sedang mengerjakan', ''], submitted: ['Perlu ditinjau', 'a'],
    released: ['Disetujui', 'd'], cancelled: ['Dibatalkan', 'r']
  };
  function badge(st) { var s = STATUS[st] || [st, 'n']; return '<span class="badge ' + s[1] + '">' + esc(s[0]) + '</span>'; }
  function toast(t) { var el = document.getElementById('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 2800); }
  function fail(e) { console.error(e); toast(api.errorText(e)); }
  function fmtDT(d) { if (!d) return '-'; var x = new Date(d); if (isNaN(x)) return '-'; return x.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + x.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); }
  function fmtD(d) { return d ? R.fmtDate(d) : '-'; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function waNum(p) { p = String(p || '').replace(/[^0-9+]/g, ''); if (p.indexOf('+') === 0) p = p.slice(1); if (p.indexOf('0') === 0) p = '62' + p.slice(1); return p; }
  function waLink(phone, text) { return 'https://wa.me/' + waNum(phone) + '?text=' + encodeURIComponent(text); }
  function gmail(to, su, body) { return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to || '') + '&su=' + encodeURIComponent(su) + '&body=' + encodeURIComponent(body); }
  function copy(t) {
    function done() { toast('Tersalin ke clipboard'); }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(done, fallback);
    fallback();
    function fallback() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { prompt('Salin manual:', t); } a.remove(); }
  }
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(sel) === String(v) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, p, v) { var ks = p.split('.'), last = ks.pop(); var t = ks.reduce(function (a, k) { return a[k]; }, o); t[last] = v; }
  function modal(html, wide) {
    var m = document.createElement('div'); m.className = 'modal'; m.innerHTML = '<div class="mc' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(m);
    function close() { m.remove(); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('mousedown', function (e) { if (e.target === m) close(); });
    document.addEventListener('keydown', key);
    m.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
    var f = m.querySelector('input,select,textarea'); if (f) setTimeout(function () { f.focus(); }, 30);
    return { el: m, close: close };
  }
  function portal() { return (C.PORTAL_URL || location.origin + location.pathname.replace(/admin\/?.*$/, '')).replace(/\/$/, ''); }
  function isPh(s) { return /Peserta \d+$/.test(s.client_name || ''); }
  function kchartBlk(K, title) { return { type: 'kraepelin_chart', title: title, classic: !!K.classic, reg: K.classic ? [K.stat.y0, K.stat.b] : null, cols: K.cols.map(function (c) { return K.classic ? [c.correct, c.err] : [c.n, c.err]; }) }; }
  function dName(s) { var i = s.identity || {}; return i.nama || s.client_name; }
  function dPhone(s) { return s.client_phone || (s.identity || {}).no_hp || ''; }
  function dEmail(s) { return s.client_email || (s.identity || {}).email || ''; }
  function groupOf(s) { var m = String(s.client_name || '').match(/^(.*) — Peserta \d+$/); if (m) return m[1]; var n = String(s.note || '').match(/Kelompok: ([^·]+)/); return n ? n[1].trim() : ''; }
  async function loadPkgs() { ST.pkgs = {}; try { (await api.listPackages()).forEach(function (p) { ST.pkgs[p.id] = p; }); } catch (e) {} }
  function accToken(s) { var p = s.package_id && ST.pkgs[s.package_id]; return p ? p.token : s.token; }
  function pkgMsg(pk, names) {
    var nm = pk.client_name && !/^peserta/i.test(pk.client_name) ? ' ' + pk.client_name : '';
    return 'Halo' + nm + ',\n\nBerikut akses asesmen dari ACEA Psychology Center. Anda akan mengerjakan ' + names.length + ' tes dengan SATU token, secara berurutan:\n' + names.map(function (n, i) { return (i + 1) + '. ' + n; }).join('\n') +
      '\n\nToken: *' + pk.token + '*\nLink: ' + portal() + '/?t=' + pk.token + (pk.expires_at ? '\nBerlaku sampai: ' + R.fmtDate(pk.expires_at) : '') +
      '\n\nUrutan pengerjaan sudah diatur oleh psikolog; setelah satu tes selesai, tes berikutnya akan terbuka otomatis. Saat pertama masuk, Anda diminta mengisi data diri satu kali saja. Mohon kerjakan di tempat yang tenang dengan koneksi internet stabil. Token bersifat rahasia dan hanya untuk Anda.\n\nTerima kasih,\nACEA Psychology Center';
  }
  function tokenMsg(s, testName) {
    var nm = (s.identity && s.identity.nama) || (isPh(s) ? '' : s.client_name);
    return 'Halo' + (nm ? ' ' + nm : '') + ',\n\nBerikut akses asesmen *' + testName + '* dari ACEA Psychology Center.\n\nToken: *' + s.token + '*\nLink: ' + portal() + '/?t=' + s.token +
      (s.expires_at ? '\nBerlaku sampai: ' + R.fmtDate(s.expires_at) : '') +
      '\n\nSaat masuk, Anda akan diminta mengisi data diri (nama, No. WhatsApp, dan email) untuk pengiriman laporan. Mohon kerjakan di tempat yang tenang dengan koneksi internet yang stabil. Token bersifat rahasia dan hanya untuk Anda.\n\nTerima kasih,\nACEA Psychology Center';
  }
  function reportMsg(s, testName) {
    return 'Halo ' + dName(s) + ',\n\nLaporan hasil asesmen *' + testName + '* Anda telah selesai ditinjau oleh psikolog ACEA Psychology Center dan dapat diakses melalui tautan berikut:\n' +
      portal() + '/laporan.html?t=' + s.token + '\n\nLaporan dapat diunduh dalam format PDF. Dokumen ini bersifat rahasia. Jika ada pertanyaan atau ingin menjadwalkan sesi penjelasan hasil (feedback), silakan hubungi kami.\n\nTerima kasih,\nACEA Psychology Center';
  }
  async function refs(force) {
    if (force || !ST.tests) ST.tests = await api.listTests();
    if (force || !ST.psys) ST.psys = await api.listPsychologists();
  }

  /* ------------------------------------------------------------ shell */
  var guard = null;
  function shell(key, html) {
    var nav = [['sesi', 'Sesi & Token', I.users], ['skoring', 'Skoring', I.calc], ['tes', 'Bank Tes', I.test], ['psikolog', 'Psikolog', I.psy], ['panduan', 'Panduan', I.book]];
    app.innerHTML = '<div class="layout"><aside class="side"><img src="../assets/logo-putih.png" alt="ACEA Psychology Center">' +
      nav.map(function (n) { return '<a class="nv' + (n[0] === key ? ' on' : '') + '" href="#/' + n[0] + '">' + n[2] + '<span class="t">' + n[1] + '</span>' + (n[0] === 'sesi' ? '<span class="cnt hidden" id="cntRev"></span>' : '') + '</a>'; }).join('') +
      '<div class="me"><b>' + esc(ST.user.email) + '</b><button id="logout">Keluar</button></div></aside><main class="main" id="main">' + html + '</main></div>';
    document.getElementById('logout').onclick = async function () { await api.signOut(); ST.user = null; route(); };
    return document.getElementById('main');
  }
  function setReviewCount(list) {
    var n = list.filter(function (s) { return s.status === 'submitted'; }).length, el = document.getElementById('cntRev');
    if (el) { el.textContent = n; el.classList.toggle('hidden', !n); }
  }

  /* ------------------------------------------------------------ router */
  async function route() {
    if (api.isDemo) document.getElementById('demoBar').classList.remove('hidden');
    if (api.mode === 'error') { app.innerHTML = '<div class="login"><h1>Tidak dapat terhubung</h1><p class="alert err">' + esc(api.error.message) + '</p></div>'; return; }
    if (!ST.user) { try { ST.user = await api.getUser(); } catch (e) { ST.user = null; } }
    if (!ST.user || !ST.user.isAdmin) return viewLogin();
    var h = location.hash.replace(/^#\/?/, '').split('/');
    try {
      if (h[0] === 'tes' && h[1]) return await viewTestEditor(h[1]);
      if (h[0] === 'tes') return await viewTests();
      if (h[0] === 'psikolog') return await viewPsy();
      if (h[0] === 'skoring') return await viewScoring(h[1]);
      if (h[0] === 'panduan') return viewGuide();
      if (h[0] === 'sesi' && h[1]) return await viewSession(h[1]);
      return await viewSessions();
    } catch (e) { fail(e); }
  }
  var lastHash = location.hash;
  window.addEventListener('hashchange', function () {
    if (guard && guard() && !confirm('Ada perubahan yang belum disimpan. Tinggalkan halaman ini?')) { history.replaceState(null, '', lastHash); return; }
    guard = null; lastHash = location.hash; route();
  });
  window.addEventListener('beforeunload', function (e) { if (guard && guard()) { e.preventDefault(); e.returnValue = ''; } });

  /* ------------------------------------------------------------ login */
  function viewLogin() {
    app.innerHTML = '<div class="login"><img src="' + LOGO + '" alt="ACEA Psychology Center"><h1>Dashboard Asesmen</h1><p class="muted" style="margin-bottom:18px">Masuk dengan akun psikolog/admin ACEA.</p>' +
      (api.isDemo ? '<p class="alert ok" style="margin-bottom:14px">Mode demo: isi email &amp; password bebas.</p>' : '') +
      '<form id="lf"><div class="field"><label class="f" for="le">Email</label><input class="inp" id="le" type="email" autocomplete="username" required></div>' +
      '<div class="field"><label class="f" for="lp">Password</label><input class="inp" id="lp" type="password" autocomplete="current-password" required></div>' +
      '<p class="alert err hidden" id="lm"></p><button class="btn btn-block" style="margin-top:6px">Masuk</button></form>' +
      (api.isDemo ? '' : '<p class="small" style="margin-top:14px;text-align:center"><a href="#" id="lr">Lupa password?</a></p>') + '</div>';
    document.getElementById('lf').onsubmit = async function (e) {
      e.preventDefault(); var b = this.querySelector('button'), m = document.getElementById('lm'); b.disabled = true; m.classList.add('hidden');
      try { ST.user = await api.signIn(document.getElementById('le').value.trim(), document.getElementById('lp').value); route(); }
      catch (err) { m.textContent = /invalid login/i.test(err.message) ? 'Email atau password salah.' : api.errorText(err); m.classList.remove('hidden'); }
      finally { b.disabled = false; }
    };
    var lr = document.getElementById('lr');
    if (lr) lr.onclick = async function (e) { e.preventDefault(); var em = document.getElementById('le').value.trim(); if (!em) return toast('Isi email dulu.'); try { await api.resetPassword(em); toast('Link reset password dikirim ke ' + em); } catch (err) { fail(err); } };
  }

  /* ============================================================ SESI */
  async function viewSessions() {
    var main = shell('sesi', '<div style="text-align:center;padding:60px"><span class="spinner"></span></div>');
    var list = await api.listSessions(); await refs(); await loadPkgs();
    setReviewCount(list);
    ST.sel = ST.sel || {}; ST.page = ST.page || 0; ST.ft = ST.ft || ''; ST.fg = ST.fg || ''; ST.d1 = ST.d1 || ''; ST.d2 = ST.d2 || ''; ST.per = ST.per || 50;
    var ids = {}; list.forEach(function (s) { ids[s.id] = 1; }); Object.keys(ST.sel).forEach(function (k) { if (!ids[k]) delete ST.sel[k]; });
    var F = [['all', 'Semua'], ['issued', 'Belum mulai'], ['in_progress', 'Sedang mengerjakan'], ['submitted', 'Perlu ditinjau'], ['released', 'Disetujui'], ['cancelled', 'Dibatalkan']];
    var tests = {}, groups = {};
    list.forEach(function (s) { if (s.test_id) tests[s.test_id] = s.test.name || '-'; var g = groupOf(s); if (g) groups[g] = (groups[g] || 0) + 1; });
    main.innerHTML = '<div class="ph"><div><h1>Sesi &amp; Token</h1><p>Buat token untuk klien, pantau pengerjaan, tinjau hasil, dan kirim laporan.</p></div><div class="acts"><button class="btn btn-ghost" id="paperS">Input Hasil Tes Kertas</button><button class="btn btn-ghost" id="newP">Buat Paket (1 token, banyak tes)</button><button class="btn" id="newS">' + I.plus + 'Buat Sesi Baru</button></div></div>' +
      '<div class="box"><div class="chips" id="chips" style="margin-bottom:12px"></div>' +
      '<div class="fbar"><input class="inp" id="qs" placeholder="Cari nama, token, no. WA, email…" value="' + esc(ST.q) + '">' +
      '<select class="inp" id="ft" aria-label="Filter tes"><option value="">Semua tes</option>' + Object.keys(tests).map(function (k) { return opt(k, tests[k], ST.ft); }).join('') + '</select>' +
      '<select class="inp" id="fg" aria-label="Filter kelompok"><option value="">Semua kelompok/instansi</option>' + Object.keys(groups).sort().map(function (g) { return opt(g, g + ' (' + groups[g] + ')', ST.fg); }).join('') + '</select>' +
      '<label class="fd">Dari <input class="inp" type="date" id="d1" value="' + esc(ST.d1) + '"></label><label class="fd">s.d. <input class="inp" type="date" id="d2" value="' + esc(ST.d2) + '"></label>' +
      '<button class="btn btn-ghost btn-sm" id="freset">Reset filter</button></div>' +
      '<div class="bulkbar hidden" id="bulkbar"><b id="selN"></b><button class="btn btn-sm btn-ghost" data-b="csv">Unduh CSV</button><button class="btn btn-sm btn-ghost" data-b="copy">' + I.copy + 'Salin token</button><button class="btn btn-sm btn-ghost" data-b="cancel">Batalkan token</button><button class="btn btn-sm btn-danger" data-b="del">Hapus</button><button class="btn btn-sm btn-ghost" data-b="clear">Batal pilih</button></div>' +
      '<div id="tblWrap"></div><div class="pager" id="pager"></div></div>';
    function match(s, skipStatus) {
      var q = ST.q.toLowerCase(), d = (s.created_at || '').slice(0, 10);
      if (!skipStatus && ST.filter !== 'all' && s.status !== ST.filter) return false;
      if (ST.ft && s.test_id !== ST.ft) return false;
      if (ST.fg && groupOf(s) !== ST.fg) return false;
      if (ST.d1 && d < ST.d1) return false;
      if (ST.d2 && d > ST.d2) return false;
      if (q && (dName(s) + ' ' + s.client_name + ' ' + s.token + ' ' + accToken(s) + ' ' + (s.test.name || '') + ' ' + (s.note || '') + ' ' + dPhone(s) + ' ' + dEmail(s) + ' ' + (s.report_no || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }
    var rows = [];
    function selIds() { return Object.keys(ST.sel); }
    function draw() {
      var base = list.filter(function (s) { return match(s, true); });
      document.getElementById('chips').innerHTML = F.map(function (f) { var n = f[0] === 'all' ? base.length : base.filter(function (s) { return s.status === f[0]; }).length; return '<button class="chip' + (ST.filter === f[0] ? ' on' : '') + '" data-f="' + f[0] + '">' + f[1] + ' (' + n + ')</button>'; }).join('');
      rows = base.filter(function (s) { return ST.filter === 'all' || s.status === ST.filter; });
      var pages = Math.max(1, Math.ceil(rows.length / ST.per)); if (ST.page >= pages) ST.page = pages - 1;
      var view = rows.slice(ST.page * ST.per, ST.page * ST.per + ST.per);
      var allOn = rows.length && rows.every(function (s) { return ST.sel[s.id]; });
      document.getElementById('tblWrap').innerHTML = rows.length ? '<table class="tbl resp"><thead><tr><th class="ck"><input type="checkbox" id="ckAll" aria-label="Pilih semua hasil filter (' + rows.length + ')"' + (allOn ? ' checked' : '') + '></th><th>Klien</th><th>Tes</th><th>Token</th><th>Status</th><th>Jawaban</th><th>Dibuat</th></tr></thead><tbody>' +
        view.map(function (s) {
          return '<tr class="click' + (ST.sel[s.id] ? ' sel' : '') + '" data-id="' + s.id + '"><td class="ck"><input type="checkbox" data-ck="' + s.id + '" aria-label="Pilih ' + esc(dName(s)) + '"' + (ST.sel[s.id] ? ' checked' : '') + '></td><td><b>' + esc(dName(s)) + '</b><small>' + esc((s.identity ? (dPhone(s) || dEmail(s)) : (isPh(s) ? 'Belum isi identitas' : (dPhone(s) || dEmail(s)))) + (groupOf(s) && (s.identity || !isPh(s)) ? ' · ' + groupOf(s) : '')) + '</small></td><td>' + esc(s.test.name || '-') + '</td><td class="mono">' + esc(accToken(s)) + (s.package_id ? '<small>Paket · tes ke-' + (s.position || '?') + '</small>' : '') + '</td><td>' + badge(s.status) + (s.sent_at ? '<small>Laporan terkirim</small>' : '') + '</td><td>' + (s.answered || 0) + '</td><td>' + fmtDT(s.created_at) + '</td></tr>';
        }).join('') + '</tbody></table>' : '<div class="empty">Belum ada sesi' + (list.length ? ' yang cocok dengan filter.' : '. Klik <b>Buat Sesi Baru</b> untuk membuat token pertama.') + '</div>';
      document.getElementById('pager').innerHTML = rows.length > 10 ? '<span class="muted small">Menampilkan ' + (ST.page * ST.per + 1) + '–' + Math.min(rows.length, ST.page * ST.per + ST.per) + ' dari ' + rows.length + '</span>' +
        '<select class="inp" id="per" aria-label="Baris per halaman">' + [25, 50, 100, 250].map(function (n) { return opt(n, n + ' / halaman', ST.per); }).join('') + '</select>' +
        '<button class="btn btn-ghost btn-sm" id="pp"' + (ST.page ? '' : ' disabled') + '>‹ Sebelumnya</button><button class="btn btn-ghost btn-sm" id="pn"' + (ST.page < pages - 1 ? '' : ' disabled') + '>Berikutnya ›</button>' : '';
      var n = selIds().length, bb = document.getElementById('bulkbar');
      bb.classList.toggle('hidden', !n); document.getElementById('selN').textContent = n + ' sesi dipilih';
    }
    draw();
    function refilter() { ST.page = 0; draw(); }
    main.addEventListener('click', async function (e) {
      var f = e.target.closest('[data-f]'); if (f) { ST.filter = f.dataset.f; return refilter(); }
      if (e.target.id === 'pp') { ST.page--; return draw(); }
      if (e.target.id === 'pn') { ST.page++; return draw(); }
      if (e.target.id === 'freset') { ST.q = ''; ST.ft = ''; ST.fg = ''; ST.d1 = ''; ST.d2 = ''; ST.filter = 'all'; return viewSessions(); }
      var ck = e.target.closest('[data-ck]'); if (ck) { if (ck.checked) ST.sel[ck.dataset.ck] = 1; else delete ST.sel[ck.dataset.ck]; return draw(); }
      if (e.target.id === 'ckAll') { var on = e.target.checked; rows.forEach(function (s) { if (on) ST.sel[s.id] = 1; else delete ST.sel[s.id]; }); return draw(); }
      if (e.target.closest('td.ck')) return;
      var bt = e.target.closest('[data-b]');
      if (bt) {
        var chosen = list.filter(function (s) { return ST.sel[s.id]; }), act = bt.dataset.b;
        if (act === 'clear') { ST.sel = {}; return draw(); }
        if (act === 'copy') return copy(chosen.map(function (s) { return dName(s) + '\t' + accToken(s); }).join('\n'));
        if (act === 'csv') return exportCsv(chosen);
        if (act === 'cancel') {
          var can = chosen.filter(function (s) { return s.status === 'issued' || s.status === 'in_progress'; });
          if (!can.length) return toast('Hanya token yang belum selesai yang bisa dibatalkan.');
          if (!confirm('Batalkan ' + can.length + ' token? Peserta tidak bisa lagi masuk dengan token tersebut.')) return;
          try { await api.updateSessions(can.map(function (s) { return s.id; }), { status: 'cancelled' }); toast(can.length + ' token dibatalkan'); ST.sel = {}; viewSessions(); } catch (err) { fail(err); }
          return;
        }
        if (act === 'del') {
          var rel = chosen.filter(function (s) { return s.status === 'released' || s.status === 'submitted'; }).length;
          if (!confirm('Hapus permanen ' + chosen.length + ' sesi beserta jawabannya?' + (rel ? '\n\nPerhatian: ' + rel + ' di antaranya sudah selesai/ber-laporan. Data yang dihapus tidak bisa dikembalikan.' : ''))) return;
          if (chosen.length >= 20 && prompt('Ketik HAPUS untuk mengonfirmasi penghapusan ' + chosen.length + ' sesi.') !== 'HAPUS') return toast('Penghapusan dibatalkan.');
          try { await api.deleteSessions(chosen.map(function (s) { return s.id; })); toast(chosen.length + ' sesi dihapus'); ST.sel = {}; viewSessions(); } catch (err) { fail(err); }
          return;
        }
      }
      var tr = e.target.closest('tr[data-id]'); if (tr) location.hash = '#/sesi/' + tr.dataset.id;
    });
    main.addEventListener('change', function (e) {
      var t = e.target;
      if (t.id === 'ft') { ST.ft = t.value; refilter(); } else if (t.id === 'fg') { ST.fg = t.value; refilter(); }
      else if (t.id === 'd1') { ST.d1 = t.value; refilter(); } else if (t.id === 'd2') { ST.d2 = t.value; refilter(); }
      else if (t.id === 'per') { ST.per = +t.value; refilter(); }
    });
    document.getElementById('qs').oninput = function () { ST.q = this.value; refilter(); };
    document.getElementById('newS').onclick = newSession;
    document.getElementById('newP').onclick = newPackage;
    document.getElementById('paperS').onclick = function () { location.hash = '#/skoring'; };
  }
  function exportCsv(arr) {
    var head = ['Nama', 'Token', 'Tes', 'Status', 'Kelompok', 'Tanggal lahir', 'Jenis kelamin', 'Pendidikan', 'Pekerjaan', 'Instansi', 'No. WA', 'Email', 'Jawaban', 'Dibuat', 'Selesai', 'No. laporan'];
    var rows = [head].concat(arr.map(function (s) { var i = s.identity || {}; return [dName(s), s.token, s.test.name || '', (STATUS[s.status] || [s.status])[0], groupOf(s), i.tanggal_lahir || '', i.jenis_kelamin || '', i.pendidikan || '', i.pekerjaan || '', i.instansi || '', dPhone(s), dEmail(s), s.answered || 0, (s.created_at || '').slice(0, 10), (s.submitted_at || '').slice(0, 10), s.report_no || '']; }));
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var csv = '﻿' + rows.map(function (r) { return r.map(q).join(';'); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'sesi-acea-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); toast(arr.length + ' baris diunduh');
  }

  function newSession() {
    var tests = ST.tests.filter(function (t) { return t.active !== false; });
    if (!tests.length) return toast('Belum ada tes aktif. Buat tes di menu Bank Tes.');
    var exp = new Date(Date.now() + (C.TOKEN_DAYS || 7) * 864e5).toISOString().slice(0, 10);
    var m = modal('<h3>Buat Sesi Asesmen</h3><form id="nf">' +
      '<div class="chips" style="margin-bottom:14px"><button type="button" class="chip on" data-mode="count">Jumlah peserta</button><button type="button" class="chip" data-mode="names">Daftar nama dari instansi</button></div>' +
      '<div class="grid2"><div class="field"><label class="f" for="n4">Tes <span class="req">*</span></label><select class="inp" id="n4">' + tests.map(function (t) { return opt(t.id, t.name); }).join('') + '</select></div>' +
      '<div class="field" id="cntBox"><label class="f" for="n0">Jumlah peserta <span class="req">*</span></label><input class="inp" id="n0" type="number" min="1" max="200" value="1"></div></div>' +
      '<p class="small muted" id="cntHint" style="margin:-6px 0 12px">Setiap peserta mendapat token unik. Nama, No. WhatsApp, dan email akan <b>diisi sendiri oleh peserta</b> saat masuk portal.</p>' +
      '<div class="field hidden" id="namesBox"><label class="f" for="nl">Daftar peserta <span class="req">*</span></label><textarea class="inp" id="nl" rows="7" placeholder="Satu orang per baris. Bisa tempel langsung dari Excel/Google Sheets:\nBudi Santoso\nSiti Aminah, 081234567890, siti@gmail.com\nAndi Wijaya\t081298765432"></textarea><p class="small muted" style="margin-top:6px">Format per baris: <b>Nama</b>, lalu (opsional) <b>No. WA</b> dan <b>email</b>. Pemisah boleh koma, titik koma, atau kolom Excel. <b id="nlCount"></b></p></div>' +
      '<div class="field"><label class="f" for="n1" id="n1l">Nama klien (opsional)</label><input class="inp" id="n1" placeholder="Kosongkan bila peserta mengisi sendiri"></div>' +
      '<div class="grid2" id="oneOnly"><div class="field"><label class="f" for="n2">No. WhatsApp (opsional)</label><input class="inp" id="n2" type="tel" placeholder="08xxxxxxxxxx"></div><div class="field"><label class="f" for="n3">Email (opsional)</label><input class="inp" id="n3" type="email"></div></div>' +
      '<div class="grid2"><div class="field"><label class="f" for="n5">Psikolog penanggung jawab</label><select class="inp" id="n5">' + ST.psys.filter(function (p) { return p.active !== false; }).map(function (p) { return opt(p.id, p.name); }).join('') + '</select></div>' +
      '<div class="field"><label class="f" for="n6">Token berlaku sampai</label><input class="inp" id="n6" type="date" value="' + exp + '"></div></div>' +
      '<div class="field"><label class="f" for="n7">Catatan internal</label><input class="inp" id="n7" placeholder="mis. Paket Potential Review, batch Desember"></div>' +
      '<div class="ft"><button type="button" class="btn btn-ghost" data-close>Batal</button><button class="btn" id="nbtn">Buat Token</button></div></form>');
    var g = function (i) { return m.el.querySelector('#n' + i).value.trim(); };
    var mode = 'count';
    function parseNames() {
      var out = [];
      m.el.querySelector('#nl').value.split(/\r?\n/).forEach(function (line, idx) {
        line = line.trim(); if (!line) return;
        var parts = (line.indexOf('\t') >= 0 ? line.split('\t') : line.split(/\s*[;,]\s*/)).map(function (x) { return x.trim(); }).filter(Boolean);
        if (!parts.length) return;
        if (idx === 0 && /^(no\.?|nama)/i.test(parts[0]) && parts.length > 1 && !/\d{6,}/.test(line)) return; // baris judul
        if (/^\d+\.?$/.test(parts[0]) && parts.length > 1) parts.shift(); // kolom nomor urut
        var r = { name: parts[0].replace(/^\d+\s*[.)\-]\s*/, '').trim(), phone: '', email: '' };
        parts.slice(1).forEach(function (x) { if (/@/.test(x)) r.email = x; else if (/^[+\d][\d\s\-]{7,}$/.test(x)) r.phone = x.replace(/[\s\-]/g, ''); });
        if (r.name) out.push(r);
      });
      return out;
    }
    function sync() {
      var n = Math.max(1, Math.min(200, parseInt(g(0), 10) || 1)), names = mode === 'names';
      m.el.querySelector('#cntBox').classList.toggle('hidden', names);
      m.el.querySelector('#cntHint').classList.toggle('hidden', names);
      m.el.querySelector('#namesBox').classList.toggle('hidden', !names);
      m.el.querySelector('#oneOnly').style.display = (!names && n === 1) ? '' : 'none';
      var lbl = m.el.querySelector('#n1l'), inp = m.el.querySelector('#n1');
      if (names || n > 1) { lbl.textContent = 'Nama kelompok / instansi (opsional)'; inp.placeholder = 'mis. SMA N 1 Surakarta — Kelas 12 / PT Contoh'; }
      else { lbl.textContent = 'Nama klien (opsional)'; inp.placeholder = 'Kosongkan bila peserta mengisi sendiri'; }
      var k = names ? parseNames().length : n;
      if (names) m.el.querySelector('#nlCount').textContent = k ? 'Terdeteksi ' + k + ' nama.' : '';
      m.el.querySelector('#nbtn').textContent = k > 1 ? 'Buat ' + k + ' Token' : 'Buat Token';
    }
    m.el.querySelectorAll('[data-mode]').forEach(function (bt) { bt.onclick = function () { mode = bt.dataset.mode; m.el.querySelectorAll('[data-mode]').forEach(function (x) { x.classList.toggle('on', x === bt); }); sync(); }; });
    m.el.querySelector('#n0').addEventListener('input', sync);
    m.el.querySelector('#nl').addEventListener('input', sync);
    m.el.querySelector('#nf').onsubmit = async function (e) {
      e.preventDefault();
      var b = m.el.querySelector('#nbtn');
      var base = { test_id: g(4), psychologist_id: g(5) || null, expires_at: g(6) ? new Date(g(6) + 'T23:59:59').toISOString() : null };
      var label = g(1);
      try {
        if (mode === 'names') {
          var ppl = parseNames();
          if (!ppl.length) return toast('Tempel minimal satu nama peserta.');
          if (ppl.length > 300) return toast('Maksimal 300 nama sekali buat.');
          b.disabled = true; b.textContent = 'Membuat token…';
          var note = [label ? 'Kelompok: ' + label : '', g(7)].filter(Boolean).join(' · ') || null;
          var made = await api.createSessions(ppl.map(function (p) { return Object.assign({ client_name: p.name, client_phone: p.phone || null, client_email: p.email || null, note: note }, base); }));
          var order = {}; ppl.forEach(function (p, i) { order[p.name + '|' + (p.phone || '')] = order[p.name + '|' + (p.phone || '')] != null ? order[p.name + '|' + (p.phone || '')] : i; });
          made.sort(function (x, y) { return (order[x.client_name + '|' + (x.client_phone || '')] || 0) - (order[y.client_name + '|' + (y.client_phone || '')] || 0); });
          m.close(); return bulkModal(made, label, true);
        }
        var n = parseInt(g(0), 10);
        if (!(n >= 1 && n <= 200)) return toast('Jumlah peserta antara 1 sampai 200.');
        b.disabled = true; b.textContent = 'Membuat token…';
        base.note = g(7) || null;
        if (n === 1) {
          var s = await api.createSession(Object.assign({ client_name: g(1) || 'Peserta 1', client_phone: g(2) || null, client_email: g(3) || null }, base));
          m.close(); tokenModal(s);
        } else {
          var rows = [];
          for (var i = 1; i <= n; i++) rows.push(Object.assign({ client_name: (label ? label + ' — ' : '') + 'Peserta ' + i, client_phone: null, client_email: null }, base));
          var list = await api.createSessions(rows);
          list.sort(function (a, b) { return (parseInt(a.client_name.match(/\d+$/), 10) || 0) - (parseInt(b.client_name.match(/\d+$/), 10) || 0); });
          m.close(); bulkModal(list, label, false);
        }
      } catch (err) { fail(err); b.disabled = false; sync(); }
    };
  }
  function newPackage() {
    var tests = ST.tests.filter(function (t) { return t.active !== false; });
    if (!tests.length) return toast('Belum ada tes aktif. Buat tes di menu Bank Tes.');
    var exp = new Date(Date.now() + (C.TOKEN_DAYS || 7) * 864e5).toISOString().slice(0, 10);
    var order = []; // id tes terpilih, urutan = urutan pengerjaan
    var m = modal('<h3>Buat Paket Tes (1 token)</h3><form id="pf">' +
      '<p class="small muted" style="margin-bottom:12px">Satu klien mendapat <b>satu token</b> untuk beberapa tes. Klien mengerjakan sesuai urutan yang Anda tentukan di bawah dan tidak bisa memilih sendiri. Data diri cukup diisi sekali.</p>' +
      '<div class="field"><label class="f">Tes dalam paket &amp; urutan pengerjaan <span class="req">*</span></label><div id="pkSel"></div></div>' +
      '<div class="field"><label class="f">Tambah tes</label><select class="inp" id="pkAdd"></select></div>' +
      '<div class="chips" style="margin:6px 0 14px"><button type="button" class="chip on" data-pm="count">Jumlah peserta</button><button type="button" class="chip" data-pm="names">Daftar nama</button></div>' +
      '<div class="field" id="pCnt"><label class="f" for="pn">Jumlah peserta (jumlah token paket) <span class="req">*</span></label><input class="inp" id="pn" type="number" min="1" max="200" value="1"><p class="small muted" style="margin-top:6px">Setiap peserta mendapat <b>satu token</b> yang berisi semua tes di atas. Nama, No. WhatsApp, dan email diisi sendiri oleh peserta.</p></div>' +
      '<div class="field hidden" id="pNames"><label class="f" for="pl">Daftar peserta <span class="req">*</span></label><textarea class="inp" id="pl" rows="6" placeholder="Satu orang per baris. Bisa tempel dari Excel:\nBudi Santoso\nSiti Aminah, 081234567890, siti@gmail.com"></textarea><p class="small muted" style="margin-top:6px">Format: <b>Nama</b>, lalu (opsional) <b>No. WA</b> dan <b>email</b>. <b id="plCount"></b></p></div>' +
      '<div class="field"><label class="f" for="p1" id="p1l">Nama klien (opsional)</label><input class="inp" id="p1" placeholder="Kosongkan bila klien mengisi sendiri"></div>' +
      '<div class="grid2" id="pOne"><div class="field"><label class="f" for="p2">No. WhatsApp (opsional)</label><input class="inp" id="p2" type="tel" placeholder="08xxxxxxxxxx"></div><div class="field"><label class="f" for="p3">Email (opsional)</label><input class="inp" id="p3" type="email"></div></div>' +
      '<div class="grid2"><div class="field"><label class="f" for="p5">Psikolog penanggung jawab</label><select class="inp" id="p5">' + ST.psys.filter(function (p) { return p.active !== false; }).map(function (p) { return opt(p.id, p.name); }).join('') + '</select></div>' +
      '<div class="field"><label class="f" for="p6">Token berlaku sampai</label><input class="inp" id="p6" type="date" value="' + exp + '"></div></div>' +
      '<div class="field"><label class="f" for="p7">Catatan internal</label><input class="inp" id="p7" placeholder="mis. Rekrutmen PT Contoh, batch Desember"></div>' +
      '<div class="ft"><button type="button" class="btn btn-ghost" data-close>Batal</button><button class="btn" id="pbtn">Buat Token Paket</button></div></form>');
    var g = function (i) { return m.el.querySelector('#p' + i).value.trim(); };
    var nameOf = function (id) { return (tests.find(function (t) { return t.id === id; }) || {}).name || id; };
    function draw() {
      m.el.querySelector('#pkSel').innerHTML = order.length ? '<ol style="margin:0;padding:0;list-style:none;display:grid;gap:6px">' + order.map(function (id, i) {
        return '<li style="display:flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:#fff"><b style="width:22px">' + (i + 1) + '.</b><span style="flex:1">' + esc(nameOf(id)) + '</span>' +
          '<button type="button" class="btn btn-ghost btn-xs" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naikkan">↑</button><button type="button" class="btn btn-ghost btn-xs" data-dn="' + i + '"' + (i < order.length - 1 ? '' : ' disabled') + ' aria-label="Turunkan">↓</button><button type="button" class="btn btn-ghost btn-xs" data-rm="' + i + '" aria-label="Hapus">✕</button></li>';
      }).join('') + '</ol>' : '<p class="small muted">Belum ada tes. Pilih dari daftar “Tambah tes” di bawah.</p>';
      var left = tests.filter(function (t) { return order.indexOf(t.id) < 0; });
      m.el.querySelector('#pkAdd').innerHTML = '<option value="">' + (left.length ? '— pilih tes untuk ditambahkan —' : 'Semua tes aktif sudah masuk paket') + '</option>' + left.map(function (t) { return opt(t.id, t.name); }).join('');
      if (m.el.querySelector('#pn')) psync();
    }
    var pmode = 'count';
    function parsePeople() {
      var out = [];
      m.el.querySelector('#pl').value.split(/\r?\n/).forEach(function (line, idx) {
        line = line.trim(); if (!line) return;
        var parts = (line.indexOf('\t') >= 0 ? line.split('\t') : line.split(/\s*[;,]\s*/)).map(function (x) { return x.trim(); }).filter(Boolean);
        if (!parts.length) return;
        if (idx === 0 && /^(no\.?|nama)/i.test(parts[0]) && parts.length > 1 && !/\d{6,}/.test(line)) return;
        if (/^\d+\.?$/.test(parts[0]) && parts.length > 1) parts.shift();
        var r = { name: parts[0].replace(/^\d+\s*[.)\-]\s*/, '').trim(), phone: '', email: '' };
        parts.slice(1).forEach(function (x) { if (/@/.test(x)) r.email = x; else if (/^[+\d][\d\s\-]{7,}$/.test(x)) r.phone = x.replace(/[\s\-]/g, ''); });
        if (r.name) out.push(r);
      });
      return out;
    }
    function psync() {
      var names = pmode === 'names', n = Math.max(1, Math.min(200, parseInt(m.el.querySelector('#pn').value, 10) || 1));
      m.el.querySelector('#pCnt').classList.toggle('hidden', names); m.el.querySelector('#pNames').classList.toggle('hidden', !names);
      m.el.querySelector('#pOne').style.display = (!names && n === 1) ? '' : 'none';
      var multi = names || n > 1; m.el.querySelector('#p1l').textContent = multi ? 'Nama kelompok / instansi (opsional)' : 'Nama klien (opsional)';
      m.el.querySelector('#p1').placeholder = multi ? 'mis. PT Contoh — Rekrutmen Desember' : 'Kosongkan bila klien mengisi sendiri';
      var k = names ? parsePeople().length : n;
      if (names) m.el.querySelector('#plCount').textContent = k ? 'Terdeteksi ' + k + ' nama.' : '';
      m.el.querySelector('#pbtn').textContent = (k > 1 ? 'Buat ' + k + ' Token Paket' : 'Buat Token Paket') + (order.length > 1 ? ' (' + order.length + ' tes)' : '');
    }
    m.el.querySelectorAll('[data-pm]').forEach(function (bt) { bt.onclick = function () { pmode = bt.dataset.pm; m.el.querySelectorAll('[data-pm]').forEach(function (x) { x.classList.toggle('on', x === bt); }); psync(); }; });
    m.el.querySelector('#pn').addEventListener('input', psync); m.el.querySelector('#pl').addEventListener('input', psync);
    draw(); psync();
    m.el.querySelector('#pkAdd').onchange = function () { if (this.value) { order.push(this.value); draw(); } };
    m.el.querySelector('#pkSel').onclick = function (e) {
      var u = e.target.closest('[data-up]'), d = e.target.closest('[data-dn]'), r = e.target.closest('[data-rm]');
      if (u) { var i = +u.dataset.up; order.splice(i - 1, 0, order.splice(i, 1)[0]); }
      else if (d) { var j = +d.dataset.dn; order.splice(j + 1, 0, order.splice(j, 1)[0]); }
      else if (r) order.splice(+r.dataset.rm, 1); else return;
      draw();
    };
    m.el.querySelector('#pf').onsubmit = async function (e) {
      e.preventDefault();
      if (!order.length) return toast('Pilih minimal satu tes.');
      var b = m.el.querySelector('#pbtn'); b.disabled = true; b.textContent = 'Membuat token…';
      var common = { psychologist_id: g(5) || null, expires_at: g(6) ? new Date(g(6) + 'T23:59:59').toISOString() : null }, label = g(1);
      try {
        if (pmode === 'names') {
          var ppl = parsePeople(); if (!ppl.length) { b.disabled = false; psync(); return toast('Tempel minimal satu nama peserta.'); }
          if (ppl.length > 200) { b.disabled = false; psync(); return toast('Maksimal 200 nama sekali buat.'); }
          var note = [label ? 'Kelompok: ' + label : '', g(7)].filter(Boolean).join(' · ') || null;
          var made = await api.createPackages(ppl.map(function (x) { return Object.assign({ client_name: x.name, client_phone: x.phone || null, client_email: x.email || null, note: note }, common); }), order.slice());
          made.forEach(function (x) { ST.pkgs[x.pkg.id] = x.pkg; }); m.close(); viewSessions(); return pkgBulkModal(made, order.map(nameOf), label, true);
        }
        var n = parseInt(m.el.querySelector('#pn').value, 10);
        if (!(n >= 1 && n <= 200)) { b.disabled = false; psync(); return toast('Jumlah peserta antara 1 sampai 200.'); }
        if (n === 1) {
          var r = await api.createPackage(Object.assign({ client_name: label || 'Peserta 1', client_phone: g(2) || null, client_email: g(3) || null, note: g(7) || null }, common), order.slice());
          m.close(); ST.pkgs[r.pkg.id] = r.pkg; viewSessions(); return pkgModal(r.pkg, order.map(nameOf));
        }
        var rows = []; for (var i = 1; i <= n; i++) rows.push(Object.assign({ client_name: (label ? label + ' — ' : '') + 'Peserta ' + i, client_phone: null, client_email: null, note: g(7) || null }, common));
        var made2 = await api.createPackages(rows, order.slice());
        made2.sort(function (a, b2) { return (parseInt(a.pkg.client_name.match(/\d+$/), 10) || 0) - (parseInt(b2.pkg.client_name.match(/\d+$/), 10) || 0); });
        made2.forEach(function (x) { ST.pkgs[x.pkg.id] = x.pkg; }); m.close(); viewSessions(); pkgBulkModal(made2, order.map(nameOf), label, false);
      } catch (err) { fail(err); b.disabled = false; psync(); }
    };
  }
  function pkgBulkModal(made, names, label, named) {
    var exp = made[0].pkg.expires_at ? R.fmtDate(made[0].pkg.expires_at) : '';
    var listTxt = made.map(function (x, i) { return (i + 1) + '. ' + (named ? x.pkg.client_name + ' — ' : '') + x.pkg.token; }).join('\n');
    var groupMsg = 'Halo semuanya,\n\nBerikut akses asesmen dari ACEA Psychology Center' + (label ? ' untuk ' + label : '') + '. Setiap orang mengerjakan ' + names.length + ' tes dengan SATU token, berurutan:\n' + names.map(function (n, i) { return (i + 1) + '. ' + n; }).join('\n') + '\n\nBuka: ' + portal() + '\nlalu masukkan token ' + (named ? 'sesuai nama Anda' : 'berikut (SATU token untuk satu orang, jangan dipakai bersama)') + ':\n\n' + listTxt + (exp ? '\n\nBerlaku sampai: ' + exp : '') + '\n\nUrutan tes sudah diatur psikolog; tes berikutnya terbuka otomatis setelah tes sebelumnya selesai. Data diri cukup diisi sekali.\n\nTerima kasih,\nACEA Psychology Center';
    var m = modal('<h3>' + made.length + ' token paket berhasil dibuat</h3><p class="muted" style="margin-bottom:8px">' + names.length + ' tes per token' + (label ? ' · ' + esc(label) : '') + (exp ? ' · berlaku sampai ' + esc(exp) : '') + '</p>' +
      '<ol style="margin:0 0 12px 18px">' + names.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol>' +
      '<div class="row-acts" style="margin-bottom:12px"><button class="btn btn-sm" id="bcsv">Unduh Excel (CSV)</button><button class="btn btn-ghost btn-sm" id="bcopy">' + I.copy + 'Salin daftar token</button><button class="btn btn-ghost btn-sm" id="bgrp">' + I.copy + 'Salin pesan untuk grup</button></div>' +
      '<div style="max-height:44vh;overflow:auto;border:1px solid var(--line);border-radius:14px;background:#fff"><table class="tbl"><thead><tr><th>#</th>' + (named ? '<th>Nama</th><th>No. WA</th>' : '') + '<th>Token paket</th><th></th></tr></thead><tbody>' +
      made.map(function (x, i) { var pk = x.pkg, msg = pkgMsg(pk, names); return '<tr><td>' + (i + 1) + '</td>' + (named ? '<td><b>' + esc(pk.client_name) + '</b></td><td>' + esc(pk.client_phone || '-') + '</td>' : '') + '<td class="mono">' + esc(pk.token) + '</td><td style="text-align:right;white-space:nowrap"><button class="btn btn-ghost btn-xs" data-ct="' + esc(pk.token) + '">Salin</button> <a class="btn btn-ghost btn-xs" target="_blank" rel="noopener" href="' + esc(pk.client_phone ? waLink(pk.client_phone, msg) : 'https://wa.me/?text=' + encodeURIComponent(msg.replace(/\*/g, ''))) + '">' + I.wa + 'WA</a></td></tr>'; }).join('') +
      '</tbody></table></div><div class="ft"><button class="btn" data-close>Selesai</button></div>', true);
    m.el.querySelector('#bcopy').onclick = function () { copy(listTxt); };
    m.el.querySelector('#bgrp').onclick = function () { copy(groupMsg); };
    m.el.querySelector('#bcsv').onclick = function () {
      var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
      var rows = [['No', 'Nama', 'No. WA', 'Email', 'Token paket', 'Link', 'Tes (urut)', 'Kelompok', 'Berlaku sampai']].concat(made.map(function (x, i) { var pk = x.pkg; return [i + 1, named ? pk.client_name : '', pk.client_phone || '', pk.client_email || '', pk.token, portal() + '/?t=' + pk.token, names.join(' > '), label || '', exp]; }));
      var csv = '\ufeff' + rows.map(function (r) { return r.map(q).join(';'); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'token-paket-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
    };
    m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-ct]'); if (b) copy(b.dataset.ct); });
  }
  function pkgModal(pk, names) {
    var msg = pkgMsg(pk, names);
    var m = modal('<h3>Token paket berhasil dibuat</h3><p class="muted" style="margin-bottom:12px">' + names.length + ' tes · satu token</p>' +
      '<div class="box" style="margin:0 0 12px;text-align:center"><div class="mono" style="font-size:22px;letter-spacing:.04em">' + esc(pk.token) + '</div></div>' +
      '<ol style="margin:0 0 14px 18px">' + names.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol>' +
      '<div class="row-acts"><button class="btn btn-sm" id="pc">' + I.copy + 'Salin token</button><button class="btn btn-ghost btn-sm" id="pm">' + I.copy + 'Salin pesan</button>' +
      '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + esc(pk.client_phone ? waLink(pk.client_phone, msg) : 'https://wa.me/?text=' + encodeURIComponent(msg)) + '">' + I.wa + (pk.client_phone ? 'Kirim via WA' : 'Bagikan via WA') + '</a></div>' +
      '<div class="ft"><button class="btn" data-close>Selesai</button></div>');
    m.el.querySelector('#pc').onclick = function () { copy(pk.token); };
    m.el.querySelector('#pm').onclick = function () { copy(msg.replace(/\*/g, '')); };
  }
  function bulkModal(list, label, named) {
    var t = ST.tests.find(function (x) { return x.id === list[0].test_id; }) || {}, tn = t.name || 'asesmen';
    var exp = list[0].expires_at ? R.fmtDate(list[0].expires_at) : '';
    function plain(s) { return tokenMsg(s, tn).replace(/\*/g, ''); }
    var listTxt = list.map(function (s, i) { return (i + 1) + '. ' + (named ? s.client_name + ' — ' : '') + s.token; }).join('\n');
    var groupMsg = 'Halo semuanya,\n\nBerikut akses asesmen ' + tn + ' dari ACEA Psychology Center' + (label ? ' untuk ' + label : '') + '.\n\nBuka: ' + portal() + '\nlalu masukkan token ' + (named ? 'sesuai nama Anda' : 'berikut (SATU token untuk satu orang, jangan dipakai bersama)') + ':\n\n' + listTxt +
      (exp ? '\n\nBerlaku sampai: ' + exp : '') + '\n\nSaat masuk, isi data diri Anda (nama, No. WhatsApp, email) untuk pengiriman laporan.\n\nTerima kasih,\nACEA Psychology Center';
    var m = modal('<h3>' + list.length + ' token berhasil dibuat</h3><p class="muted" style="margin-bottom:12px">' + esc(tn) + (label ? ' · ' + esc(label) : '') + (exp ? ' · berlaku sampai ' + esc(exp) : '') + '</p>' +
      '<div class="row-acts" style="margin-bottom:12px"><button class="btn btn-sm" id="bcsv">Unduh Excel (CSV)</button><button class="btn btn-ghost btn-sm" id="bcopy">' + I.copy + 'Salin daftar token</button><button class="btn btn-ghost btn-sm" id="bgrp">' + I.copy + 'Salin pesan untuk grup</button></div>' +
      '<p class="small muted" style="margin-bottom:8px">' + (named ? 'Klik <b>WA</b> untuk mengirim token langsung ke nomor peserta (bila nomornya ada), atau unduh Excel untuk dibagikan lewat instansi.' : 'Bagikan satu token ke satu orang. Klik <b>WA</b> untuk mengirim pesan ke peserta tertentu (pilih kontaknya di WhatsApp).') + '</p>' +
      '<div style="max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:14px;background:#fff"><table class="tbl"><thead><tr><th>#</th>' + (named ? '<th>Nama</th><th>No. WA</th>' : '') + '<th>Token</th><th></th></tr></thead><tbody>' +
      list.map(function (s, i) { return '<tr><td>' + (i + 1) + '</td>' + (named ? '<td><b>' + esc(s.client_name) + '</b>' + (s.client_email ? '<small>' + esc(s.client_email) + '</small>' : '') + '</td><td>' + esc(s.client_phone || '-') + '</td>' : '') + '<td class="mono">' + esc(s.token) + '</td><td style="text-align:right;white-space:nowrap"><button class="btn btn-ghost btn-xs" data-ct="' + esc(s.token) + '">Salin</button> <a class="btn btn-ghost btn-xs" target="_blank" rel="noopener" href="' + esc(s.client_phone ? waLink(s.client_phone, tokenMsg(s, tn)) : 'https://wa.me/?text=' + encodeURIComponent(plain(s))) + '">' + I.wa + 'WA</a></td></tr>'; }).join('') +
      '</tbody></table></div><div class="ft"><button class="btn" data-close>Selesai</button></div>', true);
    m.el.querySelector('#bcopy').onclick = function () { copy(listTxt); };
    m.el.querySelector('#bgrp').onclick = function () { copy(groupMsg); };
    m.el.querySelector('#bcsv').onclick = function () {
      var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
      var rows = named
        ? [['No', 'Nama', 'No. WA', 'Email', 'Token', 'Link', 'Tes', 'Kelompok', 'Berlaku sampai']].concat(list.map(function (s, i) { return [i + 1, s.client_name, s.client_phone || '', s.client_email || '', s.token, portal() + '/?t=' + s.token, tn, label || '', exp]; }))
        : [['No', 'Token', 'Link', 'Tes', 'Kelompok', 'Berlaku sampai', 'Nama peserta (diisi peserta)']].concat(list.map(function (s, i) { return [i + 1, s.token, portal() + '/?t=' + s.token, tn, label || '', exp, '']; }));
      var csv = '﻿' + rows.map(function (r) { return r.map(q).join(';'); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'token-' + (t.code || 'asesmen') + '-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
    };
    m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-ct]'); if (b) copy(b.dataset.ct); });
    viewSessions();
  }
  function tokenModal(s) {
    var t = ST.tests.find(function (x) { return x.id === s.test_id; }) || {}, msg = tokenMsg(s, t.name || 'asesmen');
    var m = modal('<h3>Token berhasil dibuat</h3><p class="muted">' + (isPh(s) && !s.identity ? 'Peserta akan mengisi nama &amp; kontaknya sendiri' : 'Untuk <b>' + esc(dName(s)) + '</b>') + ' — ' + esc(t.name || '') + '</p><div class="tokbig">' + esc(s.token) + '</div>' +
      '<div class="row-acts" style="justify-content:center"><button class="btn btn-ghost btn-sm" id="tc">' + I.copy + 'Salin token</button><button class="btn btn-ghost btn-sm" id="tm">' + I.copy + 'Salin pesan</button>' +
      '<a class="btn btn-sm" target="_blank" rel="noopener" href="' + esc(dPhone(s) ? waLink(dPhone(s), msg) : 'https://wa.me/?text=' + encodeURIComponent(msg)) + '">' + I.wa + (dPhone(s) ? 'Kirim via WA' : 'Bagikan via WA') + '</a>' +
      (dEmail(s) ? '<a class="btn btn-sm" target="_blank" rel="noopener" href="' + esc(gmail(dEmail(s), 'Akses Asesmen ' + (t.name || '') + ' — ACEA Psychology Center', msg.replace(/\*/g, ''))) + '">' + I.mail + 'Kirim via Email</a>' : '') +
      '</div><div class="ft"><button class="btn btn-ghost" data-close>Tutup</button><a class="btn btn-accent" href="#/sesi/' + s.id + '" id="td">Buka detail sesi</a></div>');
    m.el.querySelector('#tc').onclick = function () { copy(s.token); };
    m.el.querySelector('#tm').onclick = function () { copy(msg.replace(/\*/g, '')); };
    m.el.querySelector('#td').onclick = function () { m.close(); };
    if (location.hash.indexOf('#/sesi/') !== 0) viewSessions();
  }

  async function viewSession(id) {
    var main = shell('sesi', '<div style="text-align:center;padding:60px"><span class="spinner"></span></div>');
    var s = await api.getSession(id); await refs(); await loadPkgs();
    var test = await api.getTest(s.test_id), ans = await api.getAnswers(id);
    var psy = ST.psys.find(function (p) { return p.id === s.psychologist_id; }) || null;
    var nQ = (test.definition.sections || []).reduce(function (n, x) { return n + (x.questions || []).length; }, 0), nA = Object.keys(ans).length;
    var hasResult = s.status === 'submitted' || s.status === 'released';
    var SC = R.score(test.definition, ans, { age: R.ageYears((s.identity || {}).tanggal_lahir, s.submitted_at || s.started_at), identity: s.identity });
    var doc = s.report ? clone(s.report) : null, dirty = false;
    nQ = (test.definition.sections || []).reduce(function (n, x) { return n + (x.questions || []).filter(function (q) { return q.type !== 'info'; }).length; }, 0);
    nA = (test.definition.sections || []).reduce(function (n, x) { return n + (x.questions || []).filter(function (q) { var v = ans[q.id]; return q.type !== 'info' && !(v == null || v === '' || (Array.isArray(v) && !v.length)); }).length; }, 0);
    guard = function () { return dirty; };
    var idt = s.identity || {};

    var h = '<p style="margin-bottom:10px"><a href="#/sesi" class="small">&larr; Kembali ke daftar sesi</a></p>' +
      '<div class="ph"><div><h1>' + esc(dName(s)) + '</h1><p>' + esc(test.name) + ' &middot; ' + badge(s.status) + (s.report_no ? ' <span class="badge n">' + esc(s.report_no) + '</span>' : '') + '</p></div><div class="acts">' +
      (s.status === 'cancelled' ? '<button class="btn btn-ghost btn-sm" data-a="reopen">Aktifkan kembali</button>' : (s.status !== 'released' ? '<button class="btn btn-danger btn-sm" data-a="cancel">Batalkan sesi</button>' : '')) +
      '<button class="btn btn-danger btn-sm" data-a="del">Hapus</button></div></div>';
    if (SC.flags.length && hasResult) h += '<div class="flag">Perlu perhatian: ' + SC.flags.map(function (f) { return esc((f.name || 'Total') + ' — ' + f.category.label); }).join(', ') + '. Pertimbangkan tindak lanjut sebelum laporan dikirim.</div>';
    if (s.package_id) h += '<div class="box" id="pkgBox"><div style="text-align:center;padding:14px"><span class="spinner"></span></div></div>';
    h += '<div class="cols"><div class="box"><h2>Akses &amp; Token</h2><dl class="kv">' +
      '<dt>Token</dt><dd><span class="mono">' + esc(accToken(s)) + '</span> <button class="btn btn-ghost btn-xs" data-a="ctok">Salin</button></dd>' +
      '<dt>Tes</dt><dd>' + esc(test.name) + '</dd>' +
      '<dt>Psikolog</dt><dd><select class="inp" id="psySel" style="padding:6px 10px">' + opt('', '— pilih —', s.psychologist_id || '') + ST.psys.map(function (p) { return opt(p.id, p.name, s.psychologist_id); }).join('') + '</select></dd>' +
      (groupOf(s) ? '<dt>Kelompok</dt><dd>' + esc(groupOf(s)) + '</dd>' : '') +
      '<dt>No. WhatsApp</dt><dd>' + esc(dPhone(s) || '-') + '</dd><dt>Email</dt><dd>' + esc(dEmail(s) || '-') + '</dd>' +
      '<dt>Berlaku sampai</dt><dd>' + fmtD(s.expires_at) + (['issued', 'in_progress'].indexOf(s.status) >= 0 ? ' <button class="btn btn-ghost btn-xs" data-a="extend">+7 hari</button>' : '') + '</dd>' +
      '<dt>Dibuat</dt><dd>' + fmtDT(s.created_at) + '</dd><dt>Mulai</dt><dd>' + fmtDT(s.started_at) + '</dd><dt>Selesai</dt><dd>' + fmtDT(s.submitted_at) + '</dd>' +
      (s.note ? '<dt>Catatan</dt><dd>' + esc(s.note) + '</dd>' : '') + '</dl>' +
      '<div class="row-acts" style="margin-top:14px"><button class="btn btn-ghost btn-sm" data-a="edit">Ubah data klien</button>' +
      (['issued', 'in_progress'].indexOf(s.status) >= 0 && !s.package_id ? '<button class="btn btn-sm" data-a="sendtok">' + I.wa + 'Kirim ulang token</button>' : '') + '</div></div>' +
      '<div class="box"><h2>Identitas Klien</h2>' + (s.identity ? '<dl class="kv">' + Object.keys(idt).filter(function (k) { return idt[k]; }).map(function (k) {
        return '<dt>' + esc(R.IDENT_LABEL[k] || k) + '</dt><dd>' + esc(k === 'tanggal_lahir' ? R.fmtDate(idt[k]) + ' (' + R.age(idt[k], s.submitted_at) + ')' : idt[k]) + '</dd>';
      }).join('') + '<dt>Persetujuan</dt><dd>' + fmtDT(s.consent_at) + '</dd></dl>' : '<p class="muted">Klien belum mengisi data diri.</p>') +
      '<h2 style="margin-top:18px">Progres</h2><p><b>' + nA + '</b> dari ' + nQ + ' soal dijawab</p><div style="height:8px;background:var(--p20);border-radius:99px;margin-top:8px;overflow:hidden"><i style="display:block;height:100%;width:' + (nQ ? nA / nQ * 100 : 0) + '%;background:var(--dark)"></i></div></div></div>';

    if (hasResult) {
      h += '<div class="box"><h2>Hasil Skoring <span class="sp small muted">Dihitung otomatis dari kunci &amp; norma tes</span></h2><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Dimensi</th>' + (SC.hasAbility ? '<th>Benar</th><th>Salah</th><th>Kosong</th>' : '') + '<th>Skor mentah</th><th>Skor</th><th>Maks</th><th>%</th><th>Skor standar</th><th>Kategori</th></tr></thead><tbody>' +
        SC.list.concat(SC.hasAbility || test.definition.scoring && (test.definition.scoring.norms || []).some(function (n) { return n.target === 'total'; }) || (test.definition.scoring.categories || []).some(function (c) { return c.target === 'total'; }) ? [Object.assign({ name: 'TOTAL' }, SC.total)] : []).map(function (d) {
          return '<tr><td><b>' + esc(d.name) + '</b></td>' + (SC.hasAbility ? '<td>' + (d.correct != null ? '<b style="color:#2E7D4F">' + d.correct + '</b>' : '–') + '</td><td>' + (d.wrong != null ? '<b style="color:#B03A2E">' + d.wrong + '</b>' : '–') + '</td><td>' + (d.blank != null ? d.blank : '–') + '</td>' : '') + '<td>' + d.raw + '</td><td>' + d.score + '</td><td>' + d.max + '</td><td>' + d.percent + '</td><td>' + (d.standard != null ? '<b>' + d.standard + '</b> <small>' + esc(d.standard_name) + '</small>' : '-') + '</td><td>' + (d.category ? '<span class="badge ' + (d.category.flag ? 'r' : 'a') + '">' + esc(d.category.label) + '</span>' : '-') + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="small muted" style="margin-top:8px">Terjawab ' + SC.answered + ' dari ' + SC.items + ' soal berskor.' + (SC.list.some(function (d) { return d.overridden; }) || SC.total.overridden ? ' <b>Ada skor yang dikoreksi manual.</b>' : '') + (SC.order === 'asc' ? ' Urutan: skor lebih kecil = lebih diminati.' : '') + '</p>' +
        (SC.kraepelin ? '<h2 style="margin-top:18px">Kraepelin</h2><div class="kstat">' + [['PANKER', 'Kecepatan (rata-rata/lajur)'], ['TIANKER', 'Ketelitian (jumlah salah)'], ['JANKER', 'Keajegan (tertinggi−terendah)'], ['HANKER', 'Ketahanan (kemiringan)'], ['TOTAL', 'Total dikerjakan']].map(function (k) { var dd = SC.dims[k[0]]; return '<div><b>' + esc(SC.kraepelin[k[0]]) + '</b><span>' + k[0] + '</span><small>' + k[1] + (dd && dd.category ? ' — <b>' + esc(dd.category.label) + '</b>' : '') + (dd && dd.norm_group ? '<br>norma: ' + esc(dd.norm_group) : '') + '</small></div>'; }).join('') + '</div>' +
          R.render({ blocks: [kchartBlk(SC.kraepelin, ' ')] }, {}).replace(/<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>/g, '') : '') + '</div>';
      h += '<div class="box" id="scorePanel"></div>';
      h += '<div class="box" id="comboBox"></div>';
      h += '<div class="box" id="repBox"></div>';
      if (s.status === 'released') h += '<div class="box" id="sendBox"></div>';
    }
    h += '<details class="box"><summary style="cursor:pointer;font-weight:700">Lihat jawaban klien (' + nA + ')</summary><div style="margin-top:12px;overflow-x:auto">' + answersTable(test.definition, ans) + '</div></details>';
    main.innerHTML = h;
    if (s.package_id) drawPkgBox();
    async function drawPkgBox() {
      var box = main.querySelector('#pkgBox'); if (!box) return;
      var pk = ST.pkgs[s.package_id], all = (await api.listSessions()).filter(function (x) { return x.package_id === s.package_id && x.status !== 'cancelled'; }).sort(function (a, b) { return (a.position || 99) - (b.position || 99); });
      var names = all.map(function (x) { return x.test.name; });
      var canMove = function (x) { return x.status === 'issued'; };
      box.innerHTML = '<h2>Paket tes <span class="sp small muted">Klien memakai satu token; urutan ditentukan di sini</span></h2>' +
        (pk ? '<p style="margin-bottom:12px">Token paket: <span class="mono"><b>' + esc(pk.token) + '</b></span> <button class="btn btn-ghost btn-xs" data-p="ctok">Salin</button> <button class="btn btn-ghost btn-xs" data-p="cmsg">Salin pesan</button> <a class="btn btn-ghost btn-xs" target="_blank" rel="noopener" href="' + esc(dPhone(s) ? waLink(dPhone(s), pkgMsg(pk, names)) : 'https://wa.me/?text=' + encodeURIComponent(pkgMsg(pk, names))) + '">' + I.wa + 'WA</a></p>' : '<p class="muted">Data paket tidak ditemukan.</p>') +
        '<table class="tbl"><thead><tr><th>Urutan</th><th>Tes</th><th>Status</th><th></th></tr></thead><tbody>' + all.map(function (x, i) {
          var prev = all[i - 1], next = all[i + 1];
          return '<tr' + (x.id === id ? ' style="background:var(--p10,#f3f5fb)"' : '') + '><td><b>' + (i + 1) + '</b></td><td>' + (x.id === id ? '<b>' + esc(x.test.name) + '</b> (sesi ini)' : '<a href="#/sesi/' + x.id + '">' + esc(x.test.name) + '</a>') + '</td><td>' + badge(x.status) + '</td><td style="text-align:right;white-space:nowrap">' +
            (canMove(x) && prev && canMove(prev) ? '<button class="btn btn-ghost btn-xs" data-mv="' + x.id + '|' + prev.id + '" aria-label="Naikkan">↑</button> ' : '') + (canMove(x) && next && canMove(next) ? '<button class="btn btn-ghost btn-xs" data-mv="' + x.id + '|' + next.id + '" aria-label="Turunkan">↓</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table><p class="small muted" style="margin-top:8px">Urutan hanya bisa diubah untuk tes yang belum dimulai klien.</p>' +
        '<div class="row-acts" style="margin-top:10px"><select class="inp" id="pkAdd2" style="max-width:280px"><option value="">+ Tambah tes ke paket…</option>' + ST.tests.filter(function (t) { return t.active !== false && !all.some(function (x) { return x.test_id === t.id; }); }).map(function (t) { return opt(t.id, t.name); }).join('') + '</select></div>';
      box.onclick = async function (e) {
        var b = e.target.closest('[data-p],[data-mv]'); if (!b) return;
        try {
          if (b.dataset.p === 'ctok') return copy(pk.token);
          if (b.dataset.p === 'cmsg') return copy(pkgMsg(pk, names).replace(/\*/g, ''));
          if (b.dataset.mv) {
            var pr = b.dataset.mv.split('|'), A = all.find(function (x) { return x.id === pr[0]; }), B = all.find(function (x) { return x.id === pr[1]; });
            var pa = A.position, pb = B.position; if (pa === pb) { pa = all.indexOf(A) + 1; pb = all.indexOf(B) + 1; }
            await api.updateSession(A.id, { position: pb }); await api.updateSession(B.id, { position: pa }); toast('Urutan diperbarui'); drawPkgBox();
          }
        } catch (err) { fail(err); }
      };
      box.querySelector('#pkAdd2').onchange = async function () {
        if (!this.value) return;
        try {
          await api.createSession({ test_id: this.value, package_id: s.package_id, position: all.length + 1, psychologist_id: s.psychologist_id || null, client_name: s.client_name, client_phone: s.client_phone || null, client_email: s.client_email || null, note: s.note || null, expires_at: pk ? pk.expires_at : s.expires_at });
          toast('Tes ditambahkan ke paket'); drawPkgBox();
        } catch (err) { fail(err); }
      };
    }

    /* --- aksi info --- */
    main.addEventListener('click', async function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a;
      try {
        if (a === 'ctok') copy(accToken(s));
        if (a === 'extend') { var d = new Date(Math.max(Date.now(), new Date(s.expires_at || Date.now()).getTime()) + 7 * 864e5); await api.updateSession(id, { expires_at: d.toISOString() }); if (s.package_id) { var sib = (await api.listSessions()).filter(function (x) { return x.package_id === s.package_id; }).map(function (x) { return x.id; }); await api.updateSessions(sib, { expires_at: d.toISOString() }); await api.updatePackage(s.package_id, { expires_at: d.toISOString() }); } toast('Masa berlaku diperpanjang'); viewSession(id); }
        if (a === 'cancel' && confirm('Batalkan sesi ini? Token tidak bisa dipakai lagi.')) { await api.updateSession(id, { status: 'cancelled' }); viewSession(id); }
        if (a === 'reopen') { await api.updateSession(id, { status: s.submitted_at ? 'submitted' : (s.started_at ? 'in_progress' : 'issued') }); viewSession(id); }
        if (a === 'del' && confirm('Hapus sesi beserta seluruh jawaban dan laporannya? Tindakan ini tidak dapat dibatalkan.')) { await api.deleteSession(id); guard = null; location.hash = '#/sesi'; }
        if (a === 'sendtok') tokenModal(s);
        if (a === 'edit') editClient();
      } catch (err) { fail(err); }
    });
    document.getElementById('psySel').onchange = async function () {
      try { s = await api.updateSession(id, { psychologist_id: this.value || null }); psy = ST.psys.find(function (p) { return p.id === s.psychologist_id; }) || null; toast('Psikolog diperbarui'); } catch (err) { fail(err); }
    };
    function editClient() {
      var m = modal('<h3>Ubah Data Klien</h3><form id="ef"><div class="field"><label class="f" for="e1">Nama klien</label><input class="inp" id="e1" value="' + esc(s.client_name) + '" required></div>' +
        '<div class="grid2"><div class="field"><label class="f" for="e2">No. WhatsApp</label><input class="inp" id="e2" value="' + esc(s.client_phone || '') + '"></div><div class="field"><label class="f" for="e3">Email</label><input class="inp" id="e3" type="email" value="' + esc(s.client_email || '') + '"></div></div>' +
        '<div class="field"><label class="f" for="e4">Catatan internal</label><input class="inp" id="e4" value="' + esc(s.note || '') + '"></div><div class="ft"><button type="button" class="btn btn-ghost" data-close>Batal</button><button class="btn">Simpan</button></div></form>');
      m.el.querySelector('#ef').onsubmit = async function (ev) {
        ev.preventDefault(); var g = function (i) { return m.el.querySelector('#e' + i).value.trim(); };
        try { await api.updateSession(id, { client_name: g(1), client_phone: g(2) || null, client_email: g(3) || null, note: g(4) || null }); m.close(); viewSession(id); } catch (err) { fail(err); }
      };
    }

    /* --- editor laporan --- */
    async function pkgIds() {
      if (!s.package_id) return [id];
      var all = []; try { all = await api.listSessions(); } catch (e) { all = []; }
      var sib = all.filter(function (x) { return x.package_id === s.package_id && x.status !== 'cancelled' && (x.id === id || x.status === 'submitted' || x.status === 'released'); });
      sib.sort(function (a, b) { return (a.position || 99) - (b.position || 99); });
      var ids = sib.map(function (x) { return x.id; }); return ids.indexOf(id) < 0 ? [id].concat(ids) : ids;
    }
    function drawReport() {
      var box = document.getElementById('repBox'); if (!box) return;
      if (!doc) {
        box.innerHTML = '<h2>Laporan</h2><p class="muted" style="margin-bottom:14px">Susun draf laporan otomatis dari hasil skoring dan template tes. Anda bisa menyunting semua teks sebelum menyetujui.</p>' +
          (psy ? '' : '<p class="alert" style="margin-bottom:12px">Pilih psikolog penanggung jawab terlebih dahulu agar tanda tangan laporan terisi.</p>') +
          '<button class="btn" id="mkDraft">' + I.plus + 'Susun Draf Laporan</button>';
        document.getElementById('mkDraft').onclick = async function () {
          try {
            var ids = await pkgIds();
            doc = ids.length > 1 ? await buildCombinedDoc(ids) : R.buildReport(test, s, ans, psy);
            s = await api.updateSession(id, { report: doc }); dirty = false; toast(ids.length > 1 ? 'Draf laporan paket (' + ids.length + ' tes) disusun' : 'Draf laporan disusun'); drawCombo(); drawReport();
          } catch (err) { fail(err); }
        };
        return;
      }
      box.innerHTML = '<h2>Laporan ' + (doc.combined ? '<span class="badge">Terintegrasi</span> ' : '') + (s.status === 'released' ? '<span class="badge d">Disetujui</span>' : '<span class="badge a">Draf — belum terlihat klien</span>') + '<span class="sp"></span><span class="dirty hidden" id="dirty">Belum disimpan</span></h2>' +
        '<div class="ed-grid"><div class="ed-form" id="edForm">' + reportForm(doc) + '</div><div class="ed-prev" id="edPrev"></div></div>' +
        '<div class="sticky-save"><button class="btn btn-ghost" id="rSave">Simpan Draf</button><button class="btn btn-ghost" id="rRebuild">Susun Ulang dari Skor</button><span style="flex:1"></span>' +
        '<button class="btn" id="rRelease">' + I.check + (s.status === 'released' ? 'Simpan &amp; Perbarui Laporan' : 'Setujui &amp; Rilis Laporan') + '</button></div>';
      var prev = document.getElementById('edPrev');
      function paint() { prev.innerHTML = R.render(Object.assign({}, doc, { report_no: s.report_no }), { logo: LOGO, org: C.ORG_NAME, web: C.WEBSITE_URL }); }
      paint();
      var form = document.getElementById('edForm');
      form.addEventListener('input', function (e) {
        var el = e.target; if (!el.dataset.rb) return;
        var v = el.dataset.num !== undefined ? (el.value === '' ? '' : Number(el.value)) : el.value;
        setPath(doc, el.dataset.rb, v); dirty = true; document.getElementById('dirty').classList.remove('hidden');
        clearTimeout(paint._t); paint._t = setTimeout(paint, 150);
      });
      form.addEventListener('change', function (e) {
        var el = e.target;
        if (el.dataset.chk) {
          setPath(doc, el.dataset.chk, el.dataset.inv ? !el.checked : el.checked); dirty = true; document.getElementById('dirty').classList.remove('hidden'); paint();
          if (/\.hidden$/.test(el.dataset.chk) && el.dataset.chk.split('.').length === 3) { var scr = window.scrollY; form.innerHTML = reportForm(doc); window.scrollTo(0, scr); }
          return;
        }
      });
      form.addEventListener('change', function (e) { var el = e.target; if (el.dataset.pgi) { setPath(doc, el.dataset.pgi, Number(el.value)); dirty = true; document.getElementById('dirty').classList.remove('hidden'); paint(); } });
      /* --- gambar tanda tangan --- */
      function sigBlock() { return (doc.blocks || []).find(function (x) { return x.type === 'signature'; }); }
      function sigDirty() { dirty = true; document.getElementById('dirty').classList.remove('hidden'); }
      function loadImg(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; }); }
      async function sigProcess(src, maxW, whiten) {
        var im = await loadImg(src), sc = Math.min(1, maxW / im.width), w = Math.max(1, Math.round(im.width * sc)), h = Math.max(1, Math.round(im.height * sc));
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, w, h);
        if (whiten) { var d = cx.getImageData(0, 0, w, h), px = d.data; for (var k = 0; k < px.length; k += 4) { var m = Math.min(px[k], px[k + 1], px[k + 2]); if (m > 235) px[k + 3] = 0; else if (m > 190) px[k + 3] = Math.round(px[k + 3] * (235 - m) / 45); } cx.putImageData(d, 0, 0); }
        return cv.toDataURL('image/png');
      }
      form.addEventListener('change', async function (e) {
        var el = e.target; if (!el.hasAttribute || !el.hasAttribute('data-sigfile')) return;
        var f = el.files[0]; if (!f) return; if (f.size > 8 * 1024 * 1024) return toast('Ukuran gambar maksimal 8 MB.');
        try {
          var raw = await new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(f); });
          var sb = sigBlock(); sb.image = await sigProcess(raw, 700, /jpe?g/i.test(f.type)); if (sb.img_w == null) { sb.img_w = 160; sb.img_x = 0; sb.img_y = 0; }
          sigDirty(); form.innerHTML = reportForm(doc); paint(); toast('Gambar tanda tangan dipasang. Geser langsung di pratinjau bila perlu.');
        } catch (err) { toast('Gagal membaca gambar.'); }
      });
      form.addEventListener('click', async function (e) {
        var b = e.target.closest('[data-sigact]'); if (!b) return; var sb = sigBlock(); if (!sb) return;
        try {
          if (b.dataset.sigact === 'del') { delete sb.image; }
          else if (b.dataset.sigact === 'reset') { sb.img_w = 160; sb.img_x = 0; sb.img_y = 0; }
          else if (b.dataset.sigact === 'white') { sb.image = await sigProcess(sb.image, 700, true); toast('Latar putih dihapus'); }
          sigDirty(); form.innerHTML = reportForm(doc); paint();
        } catch (err) { toast('Gagal memproses gambar.'); }
      });
      form.addEventListener('input', function (e) {
        var el = e.target, k = el.dataset && el.dataset.sigr; if (!k) return; var sb = sigBlock(); if (!sb) return;
        sb[k] = Number(el.value); if (el.nextElementSibling) el.nextElementSibling.textContent = el.value; sigDirty(); paint();
      });
      (function () { /* geser gambar langsung di pratinjau */
        var st = null;
        prev.addEventListener('pointerdown', function (e) {
          var im = e.target.closest && e.target.closest('img[data-sig]'); var sb = sigBlock(); if (!im || !sb) return;
          st = { x: e.clientX, y: e.clientY, ox: +sb.img_x || 0, oy: +sb.img_y || 0, im: im }; im.classList.add('drag'); try { im.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault();
        });
        prev.addEventListener('pointermove', function (e) {
          if (!st) return; var sb = sigBlock(); sb.img_x = Math.round(st.ox + e.clientX - st.x); sb.img_y = Math.round(st.oy + e.clientY - st.y);
          st.im.style.left = sb.img_x + 'px'; st.im.style.top = sb.img_y + 'px';
        });
        function end() { if (!st) return; st.im.classList.remove('drag'); st = null; sigDirty(); form.innerHTML = reportForm(doc); paint(); }
        prev.addEventListener('pointerup', end); prev.addEventListener('pointercancel', end);
      })();
      document.getElementById('rSave').onclick = async function () { try { s = await api.updateSession(id, { report: doc }); dirty = false; document.getElementById('dirty').classList.add('hidden'); toast('Draf tersimpan'); } catch (err) { fail(err); } };
      document.getElementById('rRebuild').onclick = async function () {
        if (!confirm('Susun ulang laporan dari skor? Semua suntingan teks akan diganti dengan teks template.')) return;
        try { var pids = doc && doc.combined ? doc.session_ids : await pkgIds(); doc = pids.length > 1 ? await buildCombinedDoc(pids) : R.buildReport(test, s, ans, psy); s = await api.updateSession(id, { report: doc }); dirty = false; drawCombo(); drawReport(); toast('Laporan disusun ulang'); } catch (err) { fail(err); }
      };
      document.getElementById('rRelease').onclick = async function () {
        var first = s.status !== 'released';
        if (first && !confirm('Setujui laporan ini? Setelah disetujui, klien dapat membuka laporan melalui link/token-nya. Nomor laporan akan dibuat otomatis.')) return;
        var b = this; b.disabled = true;
        try { var r = await api.release(id, doc); dirty = false; guard = null; toast(first ? 'Laporan disetujui: ' + r.report_no : 'Laporan diperbarui'); viewSession(id); }
        catch (err) { fail(err); b.disabled = false; }
      };
    }

    /* --- laporan terintegrasi: gabung beberapa tes klien yang sama --- */
    function sameClient(a, b) {
      if (a.package_id && a.package_id === b.package_id) return true;
      var ia = a.identity || {}, ib = b.identity || {}, n1 = String(dName(a) || '').trim().toLowerCase(), n2 = String(dName(b) || '').trim().toLowerCase();
      var p1 = waNum(dPhone(a)), p2 = waNum(dPhone(b)), e1 = String(dEmail(a) || '').toLowerCase(), e2 = String(dEmail(b) || '').toLowerCase();
      if (p1 && p1 === p2) return true; if (e1 && e1 === e2) return true;
      return !!n1 && n1 === n2 && (!ia.tanggal_lahir || !ib.tanggal_lahir || ia.tanggal_lahir === ib.tanggal_lahir);
    }
    async function buildCombinedDoc(ids) {
      var items = [];
      for (var i = 0; i < ids.length; i++) {
        var ss = ids[i] === id ? s : await api.getSession(ids[i]);
        var tt = ss.test_id === s.test_id ? test : await api.getTest(ss.test_id), aa = ids[i] === id ? ans : await api.getAnswers(ids[i]);
        items.push({ test: tt, session: ss, answers: aa });
      }
      return R.buildCombined(items, psy);
    }
    async function drawCombo() {
      var box = document.getElementById('comboBox'); if (!box) return;
      var all = []; try { all = await api.listSessions(); } catch (e) { all = []; }
      var others = all.filter(function (x) { return x.id !== id && (x.status === 'submitted' || x.status === 'released') && sameClient(x, s); });
      var isCombo = doc && doc.combined, cur = (doc && doc.session_ids) || (s.package_id ? others.filter(function (x) { return x.package_id === s.package_id; }).map(function (x) { return x.id; }) : []);
      box.innerHTML = '<h2>Laporan Terintegrasi <span class="sp small muted">gabungkan beberapa tes klien ini dalam satu laporan</span></h2>' +
        (others.length
          ? '<p class="small muted" style="margin-bottom:10px">Tes lain milik klien yang sama (dicocokkan lewat nama + tanggal lahir, no. WA, atau email). Centang tes yang ingin digabung dengan <b>' + esc(test.name) + '</b>.' + (doc && !isCombo ? ' <b>Perhatian:</b> laporan tunggal yang sudah ada di sesi ini akan diganti.' : '') + '</p>' +
            '<div class="combo-list">' + others.map(function (x) { return '<label class="check"><input type="checkbox" data-cs="' + esc(x.id) + '"' + (cur.indexOf(x.id) >= 0 ? ' checked' : '') + '> ' + esc(x.test.name || '-') + ' <small class="muted">· ' + esc(fmtD(x.submitted_at)) + '</small></label>'; }).join('') + '</div>' +
            '<div class="row-acts" style="margin-top:10px"><button class="btn" id="mkCombo">' + I.plus + (isCombo ? 'Susun Ulang Laporan Terintegrasi' : 'Buat Laporan Terintegrasi') + '</button></div>'
          : '<p class="small muted">Belum ada tes lain yang selesai untuk klien ini. Bila klien mengerjakan tes kedua (mis. Kraepelin + PAPI Kostick), buat sesi baru dengan nama / no. WA yang sama; tombol penggabungan akan muncul di sini setelah tesnya selesai.</p>');
      var b = document.getElementById('mkCombo'); if (!b) return;
      b.onclick = async function () {
        var pick = Array.prototype.map.call(box.querySelectorAll('[data-cs]:checked'), function (c) { return c.dataset.cs; });
        if (!pick.length) return toast('Centang minimal satu tes lain.');
        if (doc && (isCombo ? true : true) && !confirm('Laporan di sesi ini akan diganti dengan laporan terintegrasi (suntingan teks sebelumnya hilang). Lanjutkan?')) return;
        b.disabled = true;
        try { doc = await buildCombinedDoc([id].concat(pick)); s = await api.updateSession(id, { report: doc }); dirty = false; toast('Draf laporan terintegrasi disusun'); drawCombo(); drawReport(); }
        catch (err) { fail(err); b.disabled = false; }
      };
    }
    function drawSend() {
      var box = document.getElementById('sendBox'); if (!box) return;
      var msg = reportMsg(s, test.name), link = portal() + '/laporan.html?t=' + s.token;
      box.innerHTML = '<h2>Kirim Laporan ke Klien ' + (s.sent_at ? '<span class="badge a">Terkirim ' + fmtDT(s.sent_at) + '</span>' : '') + '</h2>' +
        '<p class="muted" style="margin-bottom:12px">Klien membuka laporan lewat link pribadi (berisi tokennya) lalu dapat mengunduh PDF. Klien tidak bisa mengubah isi laporan.</p>' +
        '<div class="row-acts">' +
        (dPhone(s) ? '<a class="btn" data-send href="' + esc(waLink(dPhone(s), msg)) + '" target="_blank" rel="noopener">' + I.wa + 'Kirim via WhatsApp</a>' : '<span class="btn btn-ghost" style="opacity:.6">' + I.wa + 'No. WA belum diisi</span>') +
        (dEmail(s) ? '<a class="btn" data-send href="' + esc(gmail(dEmail(s), 'Laporan Hasil Asesmen ' + test.name + ' — ACEA Psychology Center', msg.replace(/\*/g, ''))) + '" target="_blank" rel="noopener">' + I.mail + 'Kirim via Email</a>' : '<span class="btn btn-ghost" style="opacity:.6">' + I.mail + 'Email belum diisi</span>') +
        '<button class="btn btn-ghost" id="cLink">' + I.copy + 'Salin link</button><a class="btn btn-ghost" href="' + esc(link) + '" target="_blank" rel="noopener">' + I.eye + 'Lihat / Unduh PDF</a></div>';
      box.querySelectorAll('[data-send]').forEach(function (a) { a.addEventListener('click', async function () { try { s = await api.updateSession(id, { sent_at: new Date().toISOString() }); setTimeout(drawSend, 400); } catch (err) { fail(err); } }); });
      document.getElementById('cLink').onclick = function () { copy(link); };
    }
    if (hasResult) { drawCombo(); drawReport(); drawSend(); drawPanel(); }

    /* --- panel skoring: koreksi manual oleh psikolog --- */
    function drawPanel() {
      var box = document.getElementById('scorePanel'); if (!box) return;
      var def = test.definition, ov = ans.__override || {}, its = ans.__itemscore || {}, kp = ans.__kraepelin || [];
      var kq = null; (def.sections || []).forEach(function (x) { (x.questions || []).forEach(function (q) { if (q.type === 'kraepelin') kq = q; }); });
      var h2 = '<h2>Panel Skoring <span class="sp small muted">Koreksi manual — kosongkan untuk memakai hitungan otomatis</span></h2>' +
        '<p class="small muted" style="margin-bottom:12px">Gunakan bila perlu menilai jawaban isian, memasukkan hasil lembar kertas, atau mengoreksi skor. Perubahan tersimpan di sesi ini dan langsung dipakai saat menyusun laporan.</p>';
      if (SC.list.length) h2 += '<h3 class="ph3">Skor mentah per dimensi</h3><div class="ovgrid">' + SC.list.map(function (d) {
        return '<label><span>' + esc(d.name) + ' <small>(otomatis: ' + esc(d.raw) + ')</small></span><input class="inp" type="number" step="any" data-ov="' + esc(d.key) + '" value="' + esc(ov[d.key] != null ? ov[d.key] : '') + '" placeholder="' + esc(d.raw) + '"></label>';
      }).join('') + '<label><span>TOTAL <small>(otomatis: ' + esc(SC.total.raw) + ')</small></span><input class="inp" type="number" step="any" data-ov="total" value="' + esc(ov.total != null ? ov.total : '') + '" placeholder="otomatis"></label></div>';
      if (SC.textItems.length) h2 += '<h3 class="ph3">Nilai jawaban isian</h3><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Soal</th><th>Jawaban klien</th><th>Otomatis</th><th>Nilai psikolog</th></tr></thead><tbody>' + SC.textItems.map(function (t) {
        return '<tr><td>' + esc(String(t.text || '').slice(0, 90)) + '</td><td><b>' + esc(t.answer || '-') + '</b></td><td>' + t.auto + ' / ' + t.max + '</td><td><input class="inp" style="width:90px;padding:6px 8px" type="number" min="0" max="' + t.max + '" step="any" data-its="' + esc(t.id) + '" value="' + esc(its[t.id] != null ? its[t.id] : '') + '" placeholder="' + t.auto + '"></td></tr>';
      }).join('') + '</tbody></table></div>';
      if (kq) {
        var C2 = +(kq.config || {}).columns || 50;
        h2 += '<h3 class="ph3">Kraepelin dari lembar kertas</h3><p class="small muted">Isi per baris: <code>jumlah dikerjakan, jumlah salah, terlewat</code> untuk setiap lajur (lajur 1 di baris pertama; kolom salah &amp; terlewat boleh dikosongkan = 0). Pada Kraepelin UI/UGM, Y = dikerjakan − salah. Kosongkan bila klien mengerjakan online.</p>' +
          '<textarea class="inp mono" id="kpaper" rows="6" placeholder="' + Array.from({ length: Math.min(3, C2) }, function (_, i) { return (14 + i) + ', ' + (i % 2); }).join('\n') + '\n…">' + esc(kp.map(function (c) { return c.n + ', ' + c.err + (c.skip ? ', ' + c.skip : ''); }).join('\n')) + '</textarea>';
      }
      if (kq && def.scoring && def.scoring.knorms) {
        var kgx = SC.kgroup || {}, kgo = ans.__kgroup || {};
        var KC = [['1', 'SMEA', 'smea', ''], ['2', 'STM', 'stm', ''], ['3', 'SMU IPS', 'smu', 'ips'], ['4', 'SMU IPA', 'smu', 'ipa'], ['5', 'SMU (umum)', 'smu', ''], ['6', 'Sarjana Muda IPS', 'sm', 'ips'], ['7', 'Sarjana Muda IPA', 'sm', 'ipa'], ['8', 'Sarjana IPS', 's', 'ips'], ['9', 'Sarjana IPA', 's', 'ipa']];
        var curKC = (KC.find(function (k) { return k[2] === kgo.edu && k[3] === (kgo.jur || ''); }) || [''])[0];
        h2 += '<h3 class="ph3">Kelompok norma Kraepelin</h3><p class="small muted">Kode kelompok sama dengan workbook Skoring Kraepelin (1–9). Otomatis dari pendidikan &amp; jenis kelamin klien; <b>pilih kode kelompok yang sesuai</b> (terutama jurusan IPA/IPS), lalu simpan.</p><div class="grid3">' +
          '<label><span class="small">Kelompok (kode)</span><select class="inp" data-kgc="1">' + opt('', 'Otomatis (' + (kgx.edu || 'tidak terbaca') + (kgx.jur ? ' ' + kgx.jur : '') + ')', curKC) + KC.map(function (k) { return opt(k[0], k[0] + ' — ' + k[1], curKC); }).join('') + '</select></label>' +
          '<label><span class="small">Jenis kelamin (dipakai untuk kelompok 5 &amp; 6)</span><select class="inp" data-kg="sex">' + opt('', 'Otomatis (' + (kgx.sex || 'tidak terbaca') + ')', kgo.sex || '') + opt('L', 'Laki-laki', kgo.sex) + opt('P', 'Perempuan', kgo.sex) + '</select></label></div>';
      }
      h2 += '<div class="row-acts" style="margin-top:12px"><button class="btn" id="ovSave">Simpan &amp; Hitung Ulang</button><button class="btn btn-ghost" id="ovClear">Kembalikan ke otomatis</button></div>';
      box.innerHTML = h2;
      document.getElementById('ovSave').onclick = async function () {
        var o = {}, it = {}, patch = {};
        box.querySelectorAll('[data-ov]').forEach(function (el) { if (el.value !== '') o[el.dataset.ov] = +el.value; });
        box.querySelectorAll('[data-its]').forEach(function (el) { if (el.value !== '') it[el.dataset.its] = +el.value; });
        patch.__override = Object.keys(o).length ? o : null; patch.__itemscore = Object.keys(it).length ? it : null;
        var kgS = {}; box.querySelectorAll('[data-kg]').forEach(function (el) { if (el.value) kgS[el.dataset.kg] = el.value; });
        var kcEl = box.querySelector('[data-kgc]');
        if (kcEl && kcEl.value) { var KCM = { 1: ['smea', ''], 2: ['stm', ''], 3: ['smu', 'ips'], 4: ['smu', 'ipa'], 5: ['smu', ''], 6: ['sm', 'ips'], 7: ['sm', 'ipa'], 8: ['s', 'ips'], 9: ['s', 'ipa'] }[kcEl.value]; kgS.edu = KCM[0]; if (KCM[1]) kgS.jur = KCM[1]; }
        if (box.querySelector('[data-kg]')) patch.__kgroup = Object.keys(kgS).length ? kgS : null;
        var kpEl = document.getElementById('kpaper');
        if (kpEl) {
          var bad = 0, cols = kpEl.value.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { var m = l.match(/^(\d+)(?:\s*[,;\s]\s*(\d+))?(?:\s*[,;\s]\s*(\d+))?$/); if (!m) { bad++; return null; } return { n: +m[1], err: +(m[2] || 0), skip: +(m[3] || 0) }; }).filter(Boolean);
          if (bad) return toast('Ada ' + bad + ' baris Kraepelin yang formatnya salah. Contoh: 14, 1');
          patch.__kraepelin = cols.length ? cols : null;
        }
        try { await api.saveAnswers(id, patch); toast(doc ? 'Skor diperbarui — klik “Susun Ulang dari Skor” agar laporan ikut berubah' : 'Skor diperbarui'); guard = null; viewSession(id); } catch (err) { fail(err); }
      };
      document.getElementById('ovClear').onclick = async function () {
        if (!confirm('Hapus semua koreksi manual dan kembali ke skor otomatis?')) return;
        try { await api.saveAnswers(id, { __override: null, __itemscore: null, __kraepelin: null, __kgroup: null }); toast('Kembali ke skor otomatis'); viewSession(id); } catch (err) { fail(err); }
      };
    }
  }

  /* ============================================================ SKORING (tes kertas) */
  var EDU = ['SD / sederajat', 'SMP / sederajat', 'SMA / SMK / sederajat', 'D1 / D2 / D3', 'D4 / S1', 'S2', 'S3'];
  async function viewScoring(testId) {
    var main = shell('skoring', '<div style="text-align:center;padding:60px"><span class="spinner"></span></div>');
    await refs(true);
    if (!testId) {
      var groups = [['Inteligensi / kemampuan', /IST|CFIT|TIKI|TKU|IQ/i], ['Kraepelin', /KRAEP/i], ['Kepribadian', /PAPI|EPPS|16PF|KPB/i], ['Minat', /RMIB|RIASEC|KM/i], ['Kesehatan mental', /DASS/i]];
      var used = {}, h = '<div class="ph"><div><h1>Skoring</h1><p>Masukkan jawaban klien yang mengerjakan tes di kertas — skor, norma, kategori, dan grafik dihitung otomatis. Hasilnya bisa disimpan sebagai sesi untuk dibuatkan laporan.</p></div></div>';
      groups.concat([['Lainnya', /./]]).forEach(function (g) {
        var ts = ST.tests.filter(function (t) { return !used[t.id] && g[1].test((t.code || '') + ' ' + t.name); });
        if (!ts.length) return; ts.forEach(function (t) { used[t.id] = 1; });
        h += '<div class="box"><h2>' + g[0] + '</h2><div class="pick">' + ts.map(function (t) {
          return '<a class="pk" href="#/skoring/' + t.id + '"><span class="badge">' + esc(t.code || '-') + '</span><b>' + esc(t.name) + '</b><small>' + (t.nq || 0) + ' soal' + (t.active === false ? ' · template' : '') + '</small></a>';
        }).join('') + '</div></div>';
      });
      main.innerHTML = h; return;
    }
    var test = await api.getTest(testId), D = test.definition; D.scoring = D.scoring || {}; D.scoring.norms = D.scoring.norms || []; var draftKey = 'acea_skor_' + testId;
    var st = (function () { try { return JSON.parse(localStorage.getItem(draftKey)) || null; } catch (e) { return null; } })() || { idt: { tgl_tes: new Date().toISOString().slice(0, 10) }, ans: {}, raw: {}, mode: 'item', kre: '' };
    var dirty = false; guard = function () { return dirty; };
    function persist() { dirty = true; try { localStorage.setItem(draftKey, JSON.stringify(st)); } catch (e) {} }
    var qList = [], kq = null, num = 0;
    (D.sections || []).forEach(function (s) { (s.questions || []).forEach(function (q) { if (q.type === 'kraepelin') kq = q; else if (q.type !== 'info') { num++; qList.push({ q: q, no: num, sec: s }); } }); });
    function isAbility(q) { var sc = (q.options || []).map(function (o) { return +o.score || 0; }); return q.type !== 'likert' && sc.some(function (v) { return v > 0; }) && sc.some(function (v) { return v === 0; }) && !(q.options || []).some(function (o) { return o.dimension; }); }
    var hasKeys = qList.some(function (x) { var q = x.q; return q.type === 'text' ? (q.keys || []).length : (q.options || []).some(function (o) { return +o.score || o.dimension; }); });
    function letterIdx(q, ch) { ch = String(ch).trim().toUpperCase(); if (!ch) return -1; if (/^\d+$/.test(ch) && q.type === 'likert') return +ch - 1; var i = ch.charCodeAt(0) - 65; return ch.length === 1 && i >= 0 && i < (q.options || []).length ? i : -1; }
    function convert(x) {
      var q = x.q, v = st.ans[q.id];
      if (q.type === 'ranking') {
        var rk = v || {}, n = q.options.length, seen = {}, ok = true;
        q.options.forEach(function (o) { var r = +rk[o.id]; if (!(r >= 1 && r <= n) || seen[r]) ok = false; seen[r] = 1; });
        if (!Object.keys(rk).some(function (k) { return rk[k] !== ''; })) return { empty: true };
        if (!ok) return { bad: true };
        return { val: q.options.slice().sort(function (a, b) { return rk[a.id] - rk[b.id]; }).map(function (o) { return o.id; }) };
      }
      if (v == null || String(v).trim() === '') return { empty: true };
      if (q.type === 'text') return { val: String(v).trim() };
      if (q.type === 'multi') { var parts = String(v).toUpperCase().replace(/[^A-Z]/g, '').split(''), ids = parts.map(function (c) { var i = letterIdx(q, c); return i >= 0 ? q.options[i].id : null; }); return ids.some(function (z) { return !z; }) || !ids.length ? { bad: true } : { val: ids }; }
      var i = letterIdx(q, v); return i < 0 ? { bad: true } : { val: q.options[i].id };
    }
    function parseKre() {
      var bad = 0, cols = String(st.kre || '').split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { var m = l.match(/^(\d+)(?:\s*[,;\s]\s*(\d+))?(?:\s*[,;\s]\s*(\d+))?$/); if (!m) { bad++; return null; } return { n: +m[1], err: +(m[2] || 0), skip: +(m[3] || 0) }; }).filter(Boolean);
      return { cols: cols, bad: bad };
    }
    function answers() {
      var a = {};
      if (st.mode === 'item') qList.forEach(function (x) { var c = convert(x); if (c.val !== undefined) a[x.q.id] = c.val; });
      else { var ov = {}; Object.keys(st.raw).forEach(function (k) { if (st.raw[k] !== '' && st.raw[k] != null) ov[k] = +st.raw[k]; }); if (Object.keys(ov).length) a.__override = ov; }
      if (kq) { var k = parseKre(); if (k.cols.length) a.__kraepelin = k.cols; if (st.idt.jurusan) a.__kgroup = { jur: st.idt.jurusan }; }
      return a;
    }
    function ageY() { return R.ageYears(st.idt.tanggal_lahir, (st.idt.tgl_tes || '') + 'T09:00:00'); }

    var dimsList = (D.scoring && D.scoring.dimensions) || [];
    var h = '<p style="margin-bottom:10px"><a href="#/skoring" class="small">&larr; Pilih tes lain</a></p><div class="ph"><div><h1>Skoring ' + esc(test.code || test.name) + '</h1><p>' + esc(test.name) + (test.active === false ? ' · <span class="badge n">Template</span>' : '') + '</p></div><div class="acts"><button class="btn btn-ghost" id="skReset">Kosongkan</button><button class="btn" id="skSave">' + I.check + 'Simpan sebagai Sesi</button></div></div>' +
      (!hasKeys && !kq ? '<div class="flag">Tes ini belum punya kunci jawaban/skor. Isi dulu di Bank Tes → Edit → Tempel kunci, atau gunakan mode <b>Skor mentah</b>.</div>' : '') +
      '<div class="sk-grid"><div class="sk-left">' +
      '<div class="box"><h2>Data peserta</h2><div class="grid3">' +
      fld('nama', 'Nama lengkap *', 'text') + fld('tanggal_lahir', 'Tanggal lahir *', 'date') + fld('tgl_tes', 'Tanggal tes *', 'date') +
      '<div class="field"><label class="f">Jenis kelamin</label><select class="inp" data-idt="jenis_kelamin">' + opt('', 'Pilih…', st.idt.jenis_kelamin || '') + opt('Laki-laki', 'Laki-laki', st.idt.jenis_kelamin) + opt('Perempuan', 'Perempuan', st.idt.jenis_kelamin) + '</select></div>' +
      '<div class="field"><label class="f">Pendidikan terakhir</label><select class="inp" data-idt="pendidikan">' + opt('', 'Pilih…', st.idt.pendidikan || '') + EDU.map(function (e) { return opt(e, e, st.idt.pendidikan); }).join('') + '</select></div>' +
      (kq ? '<div class="field"><label class="f">Jurusan (untuk norma Kraepelin)</label><select class="inp" data-idt="jurusan">' + opt('', 'Tidak dibedakan / otomatis', st.idt.jurusan || '') + opt('ipa', 'IPA / eksakta', st.idt.jurusan) + opt('ips', 'IPS / non-eksakta', st.idt.jurusan) + '</select></div>' : '') +
      fld('pekerjaan', 'Pekerjaan', 'text') + fld('instansi', 'Sekolah / Instansi', 'text') + fld('no_hp', 'No. WhatsApp', 'tel') + fld('email', 'Email', 'email') +
      '</div><p class="small muted" id="skAge"></p></div>' +
      (qList.length ? '<div class="box"><div class="seg"><button data-mode="item" class="' + (st.mode === 'item' ? 'on' : '') + '">Jawaban per soal</button><button data-mode="raw" class="' + (st.mode === 'raw' ? 'on' : '') + '">Skor mentah per aspek</button></div><p class="small muted" style="margin-top:8px">' + (st.mode === 'item' ? 'Ketik huruf jawaban (A, B, C…). Kursor pindah otomatis ke soal berikutnya. Isian: ketik jawabannya lalu Enter. Pilih banyak: ketik mis. <code>AC</code>.' : 'Pakai bila lembar sudah dikoreksi manual: isi skor mentah (RS/RW) tiap aspek — skor standar & kategori tetap dihitung dari norma.') + '</p></div>' : '') +
      '<div id="skInputs"></div></div><div class="sk-right"><div class="box sk-res" id="skRes"></div></div></div>';
    function fld(k, l, t) { return '<div class="field"><label class="f">' + l + '</label><input class="inp" type="' + t + '" data-idt="' + k + '" value="' + esc(st.idt[k] || '') + '"' + (t === 'date' ? ' max="' + new Date().toISOString().slice(0, 10) + '"' : '') + '></div>'; }
    main.innerHTML = h;

    function drawInputs() {
      var box = document.getElementById('skInputs'), out = '';
      if (st.mode === 'raw' && qList.length) {
        out += '<div class="box"><h2>Skor mentah</h2><div class="ovgrid">' + dimsList.filter(function (d) { return !kq || ['PANKER', 'TIANKER', 'JANKER', 'HANKER', 'TOTAL'].indexOf(d.key) < 0; }).map(function (d) { return '<label><span>' + esc(d.name) + '</span><input class="inp" type="number" step="any" data-raw="' + esc(d.key) + '" value="' + esc(st.raw[d.key] != null ? st.raw[d.key] : '') + '"></label>'; }).join('') +
          '<label><span>TOTAL <small>(kosong = jumlah aspek)</small></span><input class="inp" type="number" step="any" data-raw="total" value="' + esc(st.raw.total != null ? st.raw.total : '') + '"></label></div></div>';
      } else {
        var bySec = {};
        qList.forEach(function (x) { (bySec[x.sec.id] = bySec[x.sec.id] || { sec: x.sec, items: [] }).items.push(x); });
        Object.keys(bySec).forEach(function (sid) {
          var g = bySec[sid], first = g.items[0].no, last = g.items[g.items.length - 1].no;
          out += '<div class="box"><h2>' + esc(g.sec.title || 'Bagian') + ' <span class="sp small muted">no. ' + first + '–' + last + '</span></h2>';
          if (g.items.every(function (x) { return x.q.type !== 'ranking'; })) out += '<div class="sk-fill"><input class="inp mono" data-fill="' + esc(sid) + '" placeholder="Cepat: tempel jawaban berurutan, mis. BADCCABD… (isian dipisah spasi)"><button class="btn btn-ghost btn-sm" data-fillgo="' + esc(sid) + '">Isi</button></div>';
          out += '<div class="sk-items">' + g.items.map(function (x) {
            var q = x.q, v = st.ans[q.id];
            if (q.type === 'ranking') return '<div class="sk-rank"><b>' + x.no + '. ' + esc(q.text || '') + '</b><div class="sk-rgrid">' + q.options.map(function (o) { return '<label><span>' + esc(o.label || o.id) + '</span><input class="inp" type="number" min="1" max="' + q.options.length + '" data-rk="' + esc(q.id) + '" data-o="' + esc(o.id) + '" value="' + esc((v || {})[o.id] || '') + '"></label>'; }).join('') + '</div><small class="muted" data-rkmsg="' + esc(q.id) + '"></small></div>';
            var w = q.type === 'text' ? ' wide' : '';
            return '<label class="sk-it' + w + '" data-it="' + esc(q.id) + '"><span>' + x.no + '</span><input class="inp" data-q="' + esc(q.id) + '" data-t="' + q.type + '" value="' + esc(v || '') + '" autocomplete="off" maxlength="' + (q.type === 'text' ? 40 : q.type === 'multi' ? 6 : 2) + '"></label>';
          }).join('') + '</div></div>';
        });
      }
      if (kq) {
        var c = kq.config || {};
        out += '<div class="box"><h2>Kraepelin — hasil per lajur</h2><p class="small muted" style="margin-bottom:8px">Satu baris per lajur (lajur 1 di atas): <code>jumlah dikerjakan, jumlah salah</code>. Bisa tempel 2 kolom dari Excel. Tes ini diatur ' + (c.columns || 50) + ' lajur.</p><textarea class="inp mono" rows="10" id="skKre" placeholder="14, 0&#10;16, 1&#10;15, 0">' + esc(st.kre || '') + '</textarea><small class="muted" id="skKreMsg"></small></div>';
      }
      box.innerHTML = out; paintItems();
    }
    function paintItems() {
      var A = answers();
      qList.forEach(function (x) {
        var q = x.q, el = main.querySelector('[data-it="' + q.id + '"]'); if (!el) return;
        var c = convert(x); el.classList.remove('ok', 'no', 'bad');
        if (c.bad) el.classList.add('bad');
        else if (c.val !== undefined && isAbility(q)) { var o = q.options.find(function (z) { return z.id === c.val; }); el.classList.add(o && +o.score > 0 ? 'ok' : 'no'); }
        else if (c.val !== undefined && q.type === 'text' && (q.keys || []).length) el.classList.add(R.textScore(q, c.val) > 0 ? 'ok' : 'no');
      });
      main.querySelectorAll('[data-rkmsg]').forEach(function (m) { var x = qList.find(function (y) { return y.q.id === m.dataset.rkmsg; }), c = convert(x); m.textContent = c.bad ? 'Peringkat harus 1–' + x.q.options.length + ' dan tidak boleh sama.' : ''; });
      var km = document.getElementById('skKreMsg'); if (km) { var k = parseKre(); km.textContent = k.cols.length + ' lajur terbaca' + (k.bad ? ' · ' + k.bad + ' baris formatnya salah' : ''); }
      var ag = ageY(); document.getElementById('skAge').textContent = ag != null ? 'Usia saat tes: ' + Math.floor(ag) + ' tahun ' + Math.floor((ag % 1) * 12) + ' bulan (dipakai untuk memilih norma usia).' : 'Isi tanggal lahir agar norma usia bisa dipakai.';
      drawResult(A);
    }
    function drawResult(A) {
      var SC = R.score(D, A, { age: ageY(), identity: st.idt }), box = document.getElementById('skRes');
      var filled = st.mode === 'item' ? qList.filter(function (x) { return convert(x).val !== undefined; }).length : Object.keys(st.raw).filter(function (k) { return st.raw[k] !== ''; }).length;
      var hh = '<h2>Hasil otomatis</h2>' + (qList.length ? '<p class="small muted">' + (st.mode === 'item' ? filled + ' dari ' + qList.length + ' soal terisi' : filled + ' aspek terisi') + '</p>' : '');
      var hasTotalNorm = (D.scoring.norms || []).some(function (n) { return n.target === 'total'; });
      if (hasTotalNorm || SC.total.category) hh += '<div class="sk-head"><span>' + esc(SC.total.standard_name || 'Total') + '</span><b>' + (SC.total.standard != null ? SC.total.standard : SC.total.score) + '</b>' + (SC.total.category ? '<em>' + esc(SC.total.category.label) + '</em>' : '') + (hasTotalNorm && SC.total.standard == null ? '<small>Norma total belum diisi / tidak ada yang cocok</small>' : '') + '</div>';
      var list = SC.order === 'asc' || SC.list.length > 1 ? SC.ordered : SC.list;
      if (SC.kraepelin) {
        hh += '<div class="kstat">' + [['PANKER', 'Kecepatan'], ['TIANKER', 'Salah'], ['JANKER', 'Keajegan'], ['HANKER', 'Ketahanan'], ['TOTAL', 'Total']].map(function (k) { return '<div><b>' + esc(SC.kraepelin[k[0]]) + '</b><span>' + k[0] + '</span><small>' + k[1] + '</small></div>'; }).join('') + '</div>' +
          R.render({ blocks: [kchartBlk(SC.kraepelin, '')] }, {}).replace(/<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>/g, '');
        if (!SC.kraepelin.classic) list = list.filter(function (d) { return ['PANKER', 'TIANKER', 'JANKER', 'HANKER', 'TOTAL'].indexOf(d.key) < 0; });
      }
      var AB2 = SC.hasAbility, abc = function (d) { return AB2 ? '<td>' + (d.correct != null ? '<b style="color:#2E7D4F">' + d.correct + '</b>/<b style="color:#B03A2E">' + d.wrong + '</b>' + (d.blank ? '<small>' + d.blank + ' kosong</small>' : '') : '–') + '</td>' : ''; };
      if (list.length) hh += '<table class="tbl sk-tbl"><thead><tr><th>' + (SC.order === 'asc' ? 'Urutan' : '#') + '</th><th>Aspek</th>' + (AB2 ? '<th>B/S</th>' : '') + '<th>RS</th><th>Std</th><th>Kategori</th></tr></thead><tbody>' + list.map(function (d) {
        return '<tr><td>' + (d.rank || '') + '</td><td><b>' + esc(d.short || d.key) + '</b><small>' + esc(d.name) + '</small></td>' + abc(d) + '<td>' + d.score + (d.max && SC.order !== 'asc' ? '<small>/' + d.max + '</small>' : '') + '</td><td>' + (d.standard != null ? '<b>' + d.standard + '</b>' : '–') + '</td><td>' + (d.category ? '<span class="badge ' + (d.category.flag ? 'r' : 'a') + '">' + esc(d.category.label) + '</span>' : '–') + '</td></tr>';
      }).join('') + '<tr class="tot"><td></td><td><b>TOTAL</b></td>' + abc(SC.total) + '<td>' + SC.total.score + '</td><td>' + (SC.total.standard != null ? '<b>' + SC.total.standard + '</b>' : '–') + '</td><td>' + (SC.total.category ? '<span class="badge a">' + esc(SC.total.category.label) + '</span>' : '–') + '</td></tr></tbody></table>';
      if (SC.order === 'asc' && list.length) hh += '<p class="small muted">Skor lebih kecil = lebih diminati. Tiga teratas: <b>' + list.slice(0, 3).map(function (d) { return esc(d.name); }).join(', ') + '</b></p>';
      if (SC.flags.length) hh += '<div class="flag" style="margin-top:10px">Perlu perhatian: ' + SC.flags.map(function (f) { return esc((f.name || 'Total') + ' — ' + f.category.label); }).join(', ') + '</div>';
      if (!(D.scoring.norms || []).some(function (n) { return (n.table || []).length; }) && !SC.kraepelin) hh += '<p class="small muted" style="margin-top:10px">Belum ada tabel norma di tes ini — yang tampil baru skor mentah.</p>';
      box.innerHTML = hh;
    }
    drawInputs();

    var recalc = function () { clearTimeout(recalc._t); recalc._t = setTimeout(function () { persist(); paintItems(); }, 120); };
    main.addEventListener('input', function (e) {
      var el = e.target;
      if (el.dataset.idt) { st.idt[el.dataset.idt] = el.value; return recalc(); }
      if (el.dataset.raw) { st.raw[el.dataset.raw] = el.value; return recalc(); }
      if (el.id === 'skKre') { st.kre = el.value; return recalc(); }
      if (el.dataset.rk) { var r = st.ans[el.dataset.rk] = st.ans[el.dataset.rk] || {}; r[el.dataset.o] = el.value; return recalc(); }
      if (el.dataset.q) {
        var t = el.dataset.t; if (t !== 'text') el.value = el.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        st.ans[el.dataset.q] = el.value; recalc();
        if ((t === 'single' || t === 'likert') && el.value.length === 1) { var all = [].slice.call(main.querySelectorAll('[data-q]')), i = all.indexOf(el); if (all[i + 1]) { all[i + 1].focus(); all[i + 1].select(); } }
      }
    });
    main.addEventListener('keydown', function (e) {
      var el = e.target; if (!el.dataset || !el.dataset.q) return;
      var all = [].slice.call(main.querySelectorAll('[data-q]')), i = all.indexOf(el);
      if (e.key === 'Enter' || e.key === 'ArrowRight' && el.selectionStart === el.value.length) { if (all[i + 1]) { e.preventDefault(); all[i + 1].focus(); all[i + 1].select(); } }
      if ((e.key === 'Backspace' && !el.value) || e.key === 'ArrowLeft' && el.selectionStart === 0) { if (all[i - 1]) { e.preventDefault(); all[i - 1].focus(); } }
    });
    main.addEventListener('click', async function (e) {
      var md = e.target.closest('[data-mode]'); if (md) { st.mode = md.dataset.mode; persist(); return viewScoring(testId); }
      var fg = e.target.closest('[data-fillgo]');
      if (fg) {
        var sid = fg.dataset.fillgo, val = main.querySelector('[data-fill="' + sid + '"]').value.trim(), items = qList.filter(function (x) { return x.sec.id === sid; });
        var toks = /\s/.test(val) && items.some(function (x) { return x.q.type === 'text' || x.q.type === 'multi'; }) ? val.split(/\s+/) : val.replace(/\s+/g, '').split('');
        items.forEach(function (x, i) { if (toks[i] != null && toks[i] !== '-' && toks[i] !== '.') st.ans[x.q.id] = x.q.type === 'text' ? toks[i] : toks[i].toUpperCase(); });
        persist(); drawInputs(); toast(Math.min(toks.length, items.length) + ' jawaban diisi' + (toks.length > items.length ? ' (' + (toks.length - items.length) + ' kelebihan diabaikan)' : '')); return;
      }
      if (e.target.closest('#skReset')) { if (!confirm('Kosongkan semua jawaban dan data peserta di halaman ini?')) return; localStorage.removeItem(draftKey); dirty = false; guard = null; return viewScoring(testId); }
      if (e.target.closest('#skSave')) {
        var I2 = st.idt; if (!I2.nama || !I2.tanggal_lahir || !I2.tgl_tes) return toast('Isi nama, tanggal lahir, dan tanggal tes dulu.');
        var bad = qList.filter(function (x) { return convert(x).bad; }).length; if (bad && st.mode === 'item' && !confirm(bad + ' jawaban tidak valid (ditandai merah) dan akan diabaikan. Tetap simpan?')) return;
        var when = new Date(I2.tgl_tes + 'T09:00:00').toISOString(), A2 = answers();
        try {
          var sObj = await api.createSession({ test_id: test.id, client_name: I2.nama, client_phone: I2.no_hp || null, client_email: I2.email || null, note: 'Tes kertas (menu Skoring)', status: 'submitted',
            identity: { nama: I2.nama, tanggal_lahir: I2.tanggal_lahir, jenis_kelamin: I2.jenis_kelamin || '', pendidikan: I2.pendidikan || '', pekerjaan: I2.pekerjaan || '', instansi: I2.instansi || '', no_hp: I2.no_hp || '', email: I2.email || '' },
            consent_at: when, started_at: when, submitted_at: when, expires_at: when });
          if (Object.keys(A2).length) await api.saveAnswers(sObj.id, A2);
          localStorage.removeItem(draftKey); dirty = false; guard = null; toast('Tersimpan sebagai sesi — lanjutkan susun laporan'); location.hash = '#/sesi/' + sObj.id;
        } catch (err) { fail(err); }
      }
    });
  }

  /* ---------- Input hasil tes kertas (tanpa token online) ---------- */
  async function paperSession() {
    await refs(); var tests = await api.listTests();
    if (!tests.length) return toast('Belum ada tes di bank tes.');
    var m = modal('<h3>Input Hasil Tes Kertas</h3><p class="muted small" style="margin-bottom:12px">Untuk tes yang dikerjakan di kertas/lembar jawaban. Sistem akan menghitung skor dengan kunci &amp; norma yang sama, lalu laporan bisa disusun seperti biasa.</p><form id="pf">' +
      '<div class="field"><label class="f" for="p_t">Tes</label><select class="inp" id="p_t" required>' + tests.map(function (t) { return opt(t.id, t.name, ''); }).join('') + '</select></div>' +
      '<div class="grid2"><div class="field"><label class="f" for="p_n">Nama lengkap *</label><input class="inp" id="p_n" required></div><div class="field"><label class="f" for="p_b">Tanggal lahir *</label><input class="inp" id="p_b" type="date" required></div>' +
      '<div class="field"><label class="f" for="p_g">Jenis kelamin *</label><select class="inp" id="p_g" required><option value="">Pilih…</option><option>Laki-laki</option><option>Perempuan</option></select></div>' +
      '<div class="field"><label class="f" for="p_e">Pendidikan terakhir *</label><select class="inp" id="p_e" required><option value="">Pilih…</option>' + ['SD / sederajat', 'SMP / sederajat', 'SMA / SMK / sederajat', 'D1 / D2 / D3', 'D4 / S1', 'S2', 'S3'].map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="f" for="p_j">Pekerjaan *</label><input class="inp" id="p_j" required></div><div class="field"><label class="f" for="p_i">Sekolah / Instansi</label><input class="inp" id="p_i"></div>' +
      '<div class="field"><label class="f" for="p_w">No. WhatsApp *</label><input class="inp" id="p_w" type="tel" required></div><div class="field"><label class="f" for="p_m">Email *</label><input class="inp" id="p_m" type="email" required></div>' +
      '<div class="field"><label class="f" for="p_d">Tanggal pemeriksaan</label><input class="inp" id="p_d" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div><div class="field"><label class="f" for="p_p">Psikolog</label><select class="inp" id="p_p">' + opt('', '— pilih —', '') + ST.psys.map(function (p) { return opt(p.id, p.name, ''); }).join('') + '</select></div></div>' +
      '<div class="field"><label class="f" for="p_a">Jawaban klien</label><textarea class="inp mono" id="p_a" rows="7" placeholder="Satu soal per baris:  1 B   ·   2 A,C   ·   3 48 (isian)\natau huruf berurutan mulai soal 1:  BADCCABD…"></textarea><small class="muted">Nomor soal dihitung berurutan di seluruh tes (halaman info/hafalan tidak dihitung). Untuk Kraepelin, isi hasil per lajur di Panel Skoring setelah sesi dibuat.</small></div>' +
      '<p class="alert err hidden" id="p_msg"></p><div class="ft"><button type="button" class="btn btn-ghost" data-close>Batal</button><button class="btn">Simpan &amp; Hitung Skor</button></div></form>', true);
    m.el.querySelector('#pf').onsubmit = async function (ev) {
      ev.preventDefault(); var g = function (k) { return m.el.querySelector('#p_' + k).value.trim(); }, msg = m.el.querySelector('#p_msg');
      var t = await api.getTest(g('t')), parsed = parsePaper(t.definition, g('a'));
      if (parsed.errors.length) { msg.textContent = 'Periksa jawaban: ' + parsed.errors.slice(0, 5).join(' · '); msg.classList.remove('hidden'); return; }
      var when = new Date((g('d') || new Date().toISOString().slice(0, 10)) + 'T09:00:00').toISOString();
      try {
        var sObj = await api.createSession({ test_id: t.id, psychologist_id: g('p') || null, client_name: g('n'), client_phone: g('w'), client_email: g('m'), note: 'Tes kertas (input manual)', status: 'submitted',
          identity: { nama: g('n'), tanggal_lahir: g('b'), jenis_kelamin: g('g'), pendidikan: g('e'), pekerjaan: g('j'), instansi: g('i'), no_hp: g('w'), email: g('m') },
          consent_at: when, started_at: when, submitted_at: when, expires_at: when });
        if (Object.keys(parsed.answers).length) await api.saveAnswers(sObj.id, parsed.answers);
        m.close(); toast('Hasil tersimpan — ' + Object.keys(parsed.answers).length + ' jawaban'); location.hash = '#/sesi/' + sObj.id;
      } catch (err) { fail(err); }
    };
  }
  function parsePaper(def, txt) {
    var qs = []; (def.sections || []).forEach(function (x) { (x.questions || []).forEach(function (q) { if (q.type !== 'info' && q.type !== 'kraepelin') qs.push(q); }); });
    var out = {}, errors = [], lines = String(txt || '').split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    function letterId(q, L) { var i = L.toUpperCase().charCodeAt(0) - 65; if (/^\d+$/.test(L) && q.type === 'likert') i = +L - 1; var o = (q.options || [])[i]; return o ? o.id : null; }
    function put(q, raw, no) {
      raw = raw.trim(); if (!raw) return;
      if (q.type === 'text') { out[q.id] = raw; return; }
      if (q.type === 'ranking') { var ids = raw.split(/[>,\s]+/).filter(Boolean).map(function (L) { return letterId(q, L); }); if (ids.some(function (x) { return !x; })) errors.push('soal ' + no + ' (urutan)'); else out[q.id] = ids; return; }
      var parts = raw.split(/[,\s]+/).filter(Boolean), got = parts.map(function (L) { return letterId(q, L); });
      if (got.some(function (x) { return !x; })) return errors.push('soal ' + no + ' "' + raw + '"');
      out[q.id] = q.type === 'multi' ? got : got[0];
    }
    if (lines.length && lines.every(function (l) { return /^[A-Za-z\s]+$/.test(l); })) {
      var seq = lines.join('').replace(/\s+/g, '');
      seq.split('').forEach(function (L, i) { if (qs[i]) put(qs[i], L, i + 1); else if (i === qs.length) errors.push('jawaban lebih banyak dari jumlah soal (' + qs.length + ')'); });
    } else lines.forEach(function (l) {
      var mm = l.match(/^(\d+)\s*[.):=\-]?\s*(.+)$/); if (!mm) return errors.push('baris "' + l + '"');
      var q = qs[+mm[1] - 1]; if (!q) return errors.push('soal ' + mm[1] + ' tidak ada'); put(q, mm[2], mm[1]);
    });
    return { answers: out, errors: errors };
  }

  function answersTable(def, ans) {
    var n = 0, h = '<table class="tbl"><thead><tr><th>#</th><th>Soal</th><th>Jawaban</th><th>Skor</th></tr></thead><tbody>';
    (def.sections || []).forEach(function (sec) {
      h += '<tr><td colspan="4" style="background:var(--p10);font-weight:700">' + esc(sec.title || 'Bagian') + '</td></tr>';
      (sec.questions || []).forEach(function (q) {
        if (q.type === 'info') return;
        n++; var a = ans[q.id], lab = '-', sc = '';
        if (q.type === 'kraepelin') { var ks = R.kraepelinStats(q.config || {}, a || ans[q.id + '__partial'], ans.__kraepelin); lab = ks ? ks.cols.length + ' lajur · total ' + ks.TOTAL + ' · salah ' + ks.TIANKER : '-'; }
        else if (q.type === 'text') { lab = a || '-'; if ((q.keys || []).length && a) sc = String(R.textScore(q, a)); }
        else if (q.type === 'ranking' && Array.isArray(a)) lab = a.map(function (id, k) { var o = (q.options || []).find(function (x) { return x.id === id; }); return (k + 1) + '. ' + (o ? o.label : id); }).join(' · ');
        else if (a != null) {
          var ids = Array.isArray(a) ? a : [a];
          var os = ids.map(function (id) { return (q.options || []).find(function (o) { return o.id === id; }); }).filter(Boolean);
          lab = os.map(function (o) { return o.label; }).join(', ') || '-';
          sc = os.map(function (o) { return o.score + ' (' + (o.dimension || q.dimension || '-') + ')'; }).join(', ');
        }
        h += '<tr><td>' + n + '</td><td>' + esc(q.text) + '</td><td><b>' + esc(lab) + '</b></td><td>' + esc(sc) + '</td></tr>';
      });
    });
    return h + '</tbody></table>';
  }

  function reportForm(doc) {
    var h = '';
    (doc.blocks || []).forEach(function (b, i) {
      var p = 'blocks.' + i + '.';
      var tl = { identity: 'Identitas', headline: 'Skor utama', psychogram: 'Psikogram', ranking: 'Peringkat dimensi', scores: 'Tabel skor', text: 'Teks', signature: 'Tanda tangan', overview: 'Ringkasan lintas tes', section_title: 'Pembatas bagian', groups: 'Ringkasan per kelompok', kraepelin_stats: 'Statistik Kraepelin', kraepelin_detail: 'Rincian lajur', kraepelin_chart: 'Grafik Kraepelin', test_header: 'Kop hasil tes', test_history: 'Riwayat pengerjaan tes', riasec_table: 'Profil minat RIASEC (tabel uraian + Job Match + rank)', papi_wheel: 'Diagram roda PAPI', grouped_aspects: 'Uraian per kelompok aspek', kraepelin_krapal: 'Laporan Kraepelin ringkas (grafik + data)', riasec_table: 'Tabel Minat RIASEC (uraian + Job Match + rank)' }[b.type] || b.type;
      var CK = function (path, label, on, inv) { return '<label><input type="checkbox" data-chk="' + path + '"' + (inv ? ' data-inv="1"' : '') + (on ? ' checked' : '') + '> ' + label + '</label>'; };
      h += '<div class="blk' + (b.hidden ? ' off' : '') + '"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>' + esc(tl) + (b.hidden ? ' <span class="small muted">(disembunyikan)</span>' : '') + '</b><span class="small">' + CK(p + 'hidden', 'Tampilkan di laporan', !b.hidden, true) + '</span></div>';
      if (b.type === 'psychogram') h += '<div class="tg">' + CK(p + 'show_score', 'Tampilkan skor', b.show_score !== false) + CK(p + 'show_explanation', 'Tampilkan keterangan', b.show_explanation !== false) + '</div>';
      if (b.type === 'test_header') h += '<div class="tg">' + CK(p + 'show_extra', 'Tampilkan usia, pendidikan, instansi', b.show_extra !== false) + '</div>';
      if (b.type === 'grouped_aspects') h += '<div class="tg">' + CK(p + 'show_summary', 'Tampilkan gambaran per kelompok', b.show_summary !== false) + '</div>';
      if (b.type === 'kraepelin_krapal') h += '<div class="tg">' + CK(p + 'show_explanation', 'Tampilkan penjelasan tiap aspek kerja', b.show_explanation !== false) + '</div>';
      if (b.type === 'groups') h += '<div class="tg">' + CK(p + 'show_explanation', 'Tampilkan interpretasi kelompok', b.show_explanation !== false) + '</div>';
      if (b.type === 'scores') h += '<div class="tg">' + CK(p + 'show_explanation', 'Tampilkan uraian kategori', b.show_explanation !== false) + '</div>';
      if (b.type !== 'identity' && b.type !== 'signature') h += '<div class="field"><label class="f">Judul</label><input class="inp" data-rb="' + p + 'title" value="' + esc(b.title) + '"></div>';
      if (b.type === 'identity') (b.items || []).forEach(function (it, j) { if (it.key === 'no_laporan') return; h += '<div class="field"><label class="f">' + esc(it.label) + '</label><input class="inp" data-rb="' + p + 'items.' + j + '.value" value="' + esc(it.value) + '"></div>'; });
      if (b.type === 'headline') h += '<div class="grid2"><div class="field"><label class="f">Skor</label><input class="inp" data-rb="' + p + 'value" value="' + esc(b.value) + '"></div><div class="field"><label class="f">Kategori</label><input class="inp" data-rb="' + p + 'category" value="' + esc(b.category) + '"></div></div><div class="field"><label class="f">Penjelasan</label><textarea class="inp" rows="3" data-rb="' + p + 'explanation">' + esc(b.explanation) + '</textarea></div>';
      if (b.type === 'psychogram') (b.rows || []).forEach(function (r, j) { h += '<div class="rw"><div class="rh"><label class="f" style="margin:0">' + esc(r.name) + (r.score != null ? ' — skor ' + esc(r.score) + (r.reversed ? ' (dibalik dari ' + esc(r.original) + ')' : '') : '') + '</label><span class="small">' + CK(p + 'rows.' + j + '.hidden', 'Tampil', !r.hidden, true) + '</span></div><select class="inp" style="margin:6px 0" data-pgi="' + p + 'rows.' + j + '.index">' + (b.scale || []).map(function (l, k) { return opt(k, l, r.index); }).join('') + '</select><textarea class="inp" rows="2" data-rb="' + p + 'rows.' + j + '.explanation" placeholder="Keterangan aspek">' + esc(r.explanation || '') + '</textarea></div>'; });
      if (b.type === 'groups') (b.rows || []).forEach(function (r, j) { h += '<div class="rw"><div class="rh"><label class="f" style="margin:0">' + esc(r.name) + ' — rata-rata ' + esc(r.avg) + '</label><span class="small">' + CK(p + 'rows.' + j + '.hidden', 'Tampil', !r.hidden, true) + '</span></div><div class="grid2" style="grid-template-columns:1fr 3fr;margin-top:6px"><input class="inp" data-rb="' + p + 'rows.' + j + '.category" value="' + esc(r.category) + '"><textarea class="inp" rows="3" data-rb="' + p + 'rows.' + j + '.explanation">' + esc(r.explanation || '') + '</textarea></div></div>'; });
      if (b.type === 'test_history') (b.rows || []).forEach(function (r, j) { h += '<div class="field"><label class="f">' + CK(p + 'rows.' + j + '.hidden', '', !r.hidden, true) + ' ' + esc(r.name) + ' — ' + esc(r.start) + ' s/d ' + esc(r.end) + ' (' + esc(r.dur) + ')</label></div>'; });
      if (b.type === 'papi_wheel') h += '<div class="field"><label class="f">Catatan di bawah diagram (opsional)</label><textarea class="inp" rows="2" data-rb="' + p + 'note">' + esc(b.note) + '</textarea></div>';
      if (b.type === 'grouped_aspects') (b.groups || []).forEach(function (g, gi) {
        var gp = p + 'groups.' + gi + '.';
        h += '<div class="rw"><div class="rh"><label class="f" style="margin:0">' + esc(g.name) + ' — rata-rata ' + esc(g.avg) + '</label><span class="small">' + CK(gp + 'hidden', 'Tampil', !g.hidden, true) + '</span></div><textarea class="inp" rows="2" style="margin-top:6px" data-rb="' + gp + 'explanation">' + esc(g.explanation) + '</textarea></div>';
        (g.rows || []).forEach(function (r, j) { h += '<div class="rw" style="margin-left:14px"><div class="rh"><label class="f" style="margin:0">' + esc(r.code) + ' · ' + esc(r.name) + ' — skor ' + esc(r.score) + '</label><span class="small">' + CK(gp + 'rows.' + j + '.hidden', 'Tampil', !r.hidden, true) + '</span></div><div class="grid2" style="grid-template-columns:1fr 3fr;margin-top:6px"><input class="inp" data-rb="' + gp + 'rows.' + j + '.category" value="' + esc(r.category) + '"><textarea class="inp" rows="2" data-rb="' + gp + 'rows.' + j + '.explanation">' + esc(r.explanation) + '</textarea></div></div>'; });
      });
      if (b.type === 'kraepelin_krapal') (b.roles || []).forEach(function (r, j) { h += '<div class="field"><label class="f">' + esc(r.name) + ' — ' + esc(r.label) + '</label><textarea class="inp" rows="2" data-rb="' + p + 'roles.' + j + '.explanation">' + esc(r.explanation) + '</textarea></div>'; });
      if (b.type === 'ranking') (b.items || []).forEach(function (it, j) { h += '<div class="field"><label class="f">' + CK(p + 'items.' + j + '.hidden', '', !it.hidden, true) + ' ' + it.rank + '. ' + esc(it.name) + ' (' + it.score + ' dari ' + it.max + ')</label><textarea class="inp" rows="3" data-rb="' + p + 'items.' + j + '.description">' + esc(it.description) + '</textarea>' + (b.extra_label ? '<textarea class="inp" rows="2" style="margin-top:6px" placeholder="' + esc(b.extra_label) + '" data-rb="' + p + 'items.' + j + '.extra">' + esc(it.extra) + '</textarea>' : '') + '</div>'; });
      if (b.type === 'scores') (b.rows || []).forEach(function (r, j) { h += '<div class="field"><label class="f">' + CK(p + 'rows.' + j + '.hidden', '', !r.hidden, true) + ' ' + esc(r.name) + ' — skor ' + esc(r.score) + '</label><div class="grid2" style="grid-template-columns:1fr 2fr"><input class="inp" data-rb="' + p + 'rows.' + j + '.category" value="' + esc(r.category) + '"><textarea class="inp" rows="2" data-rb="' + p + 'rows.' + j + '.explanation">' + esc(r.explanation) + '</textarea></div></div>'; });
      if (b.type === 'text') h += '<div class="field"><label class="f">Isi</label><textarea class="inp" rows="5" data-rb="' + p + 'body">' + esc(b.body) + '</textarea></div>';
      if (b.type === 'signature') h += '<div class="grid2"><div class="field"><label class="f">Kota</label><input class="inp" data-rb="' + p + 'city" value="' + esc(b.city) + '"></div><div class="field"><label class="f">Tanggal</label><input class="inp" data-rb="' + p + 'date" value="' + esc(b.date) + '"></div></div><div class="field"><label class="f">Nama psikolog</label><input class="inp" data-rb="' + p + 'name" value="' + esc(b.name) + '"></div><div class="field"><label class="f">No. izin (SIPP/SILP)</label><input class="inp" data-rb="' + p + 'license" value="' + esc(b.license) + '"></div>' +
        '<div class="sigbox" data-sig="' + i + '"><b>Gambar tanda tangan</b><p class="small muted" style="margin:4px 0 8px">Unggah foto/scan tanda tangan (PNG/JPG). Setelah muncul di pratinjau, <b>geser gambarnya langsung dengan mouse/jari</b> atau pakai slider; ukuran diatur dengan slider.</p>' +
        '<div class="row-acts"><label class="btn btn-ghost btn-sm" style="cursor:pointer">' + (b.image ? 'Ganti gambar' : 'Unggah gambar') + '<input type="file" accept="image/*" data-sigfile hidden></label>' + (b.image ? '<button type="button" class="btn btn-ghost btn-sm" data-sigact="white">Hapus latar putih</button><button type="button" class="btn btn-danger btn-sm" data-sigact="del">Hapus gambar</button>' : '') + '</div>' +
        (b.image ? '<div class="sl"><span>Ukuran</span><input type="range" min="40" max="420" step="2" data-sigr="img_w" value="' + (+b.img_w || 160) + '"><b>' + (+b.img_w || 160) + '</b></div><div class="sl"><span>Geser kanan–kiri</span><input type="range" min="-260" max="260" step="2" data-sigr="img_x" value="' + (+b.img_x || 0) + '"><b>' + (+b.img_x || 0) + '</b></div><div class="sl"><span>Geser atas–bawah</span><input type="range" min="-140" max="140" step="2" data-sigr="img_y" value="' + (+b.img_y || 0) + '"><b>' + (+b.img_y || 0) + '</b></div><button type="button" class="btn btn-ghost btn-xs" data-sigact="reset">Kembalikan posisi &amp; ukuran</button>' : '') + '</div>';
      h += '</div>';
    });
    return h;
  }

  /* ============================================================ BANK TES */
  async function viewTests() {
    var main = shell('tes', '<div style="text-align:center;padding:60px"><span class="spinner"></span></div>');
    await refs(true);
    main.innerHTML = '<div class="ph"><div><h1>Bank Tes</h1><p>Atur jenis tes, soal, skoring, norma, kategori, dan template laporan.</p></div><div class="acts"><label class="btn btn-ghost" style="cursor:pointer">Impor JSON<input type="file" accept=".json,application/json" id="imp" hidden></label><button class="btn btn-ghost" id="impNew">Impor dari Excel / Word / PDF</button><a class="btn" href="#/tes/baru">' + I.plus + 'Tes Baru</a></div></div>' +
      (ST.tests.length ? (function () {
        function card(t) {
        return '<div class="box" style="margin:0;display:flex;flex-direction:column"><div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><span class="badge">' + esc(t.code || '-') + '</span>' + (t.active === false ? '<span class="badge n">Nonaktif</span>' : '') + '<span class="small muted" style="margin-left:auto">' + (t.nq || 0) + ' soal</span></div>' +
          '<h2 style="margin-bottom:6px">' + esc(t.name) + '</h2><p class="small muted" style="flex:1">' + esc(t.description || '') + '</p><div class="row-acts" style="margin-top:12px"><a class="btn btn-sm" href="#/tes/' + t.id + '">Edit</a><button class="btn btn-ghost btn-sm" data-dup="' + t.id + '">Duplikat</button><button class="btn btn-ghost btn-sm" data-exp="' + t.id + '">Ekspor</button><button class="btn btn-danger btn-sm" data-del="' + t.id + '">Hapus</button></div></div>';
        }
        function grid(arr, empty) { return arr.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px">' + arr.map(card).join('') + '</div>' : '<div class="box empty">' + empty + '</div>'; }
        var act = ST.tests.filter(function (t) { return t.active !== false; }), off = ST.tests.filter(function (t) { return t.active === false; });
        return '<h2 class="bank-h">Tes Aktif <span class="badge d">' + act.length + '</span></h2><p class="small muted" style="margin:-4px 0 12px">Bisa dipilih saat membuat sesi / token klien.</p>' + grid(act, 'Belum ada tes aktif.') +
          '<h2 class="bank-h" style="margin-top:30px">Tes Nonaktif <span class="badge n">' + off.length + '</span></h2><p class="small muted" style="margin:-4px 0 12px">Template atau tes yang disimpan dulu. Tidak muncul saat membuat sesi; aktifkan lewat Edit.</p>' + grid(off, 'Tidak ada tes nonaktif.');
      })() : '<div class="box empty">Belum ada tes.</div>');
    main.onclick = async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      try {
        if (b.dataset.dup) { var t = await api.getTest(b.dataset.dup); delete t.id; t.name += ' (salinan)'; await api.saveTest(t); toast('Tes diduplikat'); viewTests(); }
        if (b.dataset.exp) { var x = await api.getTest(b.dataset.exp); var blob = new Blob([JSON.stringify({ code: x.code, name: x.name, description: x.description, definition: x.definition }, null, 2)], { type: 'application/json' }); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (x.code || 'tes') + '-' + x.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.json'; a.click(); }
        if (b.dataset.del && confirm('Hapus tes ini? Tes yang sudah dipakai di sesi klien tidak dapat dihapus (nonaktifkan saja).')) { await api.deleteTest(b.dataset.del); toast('Tes dihapus'); viewTests(); }
      } catch (err) { fail(err); }
    };
    document.getElementById('impNew').onclick = function () {
      var T0 = blankTest(), D0 = T0.definition; D0.sections = []; D0.scoring = D0.scoring || {}; D0.scoring.dimensions = D0.scoring.dimensions || []; D0.scoring.norms = D0.scoring.norms || []; D0.scoring.categories = D0.scoring.categories || [];
      var qn = 0, sn = 0;
      importModal({ D: D0, nextQid: function () { return 'q' + (++qn); }, nextSid: function () { return 's' + (++sn); }, done: async function (r) {
        var nm = prompt('Nama tes baru:', 'Tes Impor ' + new Date().toLocaleDateString('id-ID')); if (!nm) return;
        T0.name = nm; T0.active = false;
        try { var saved = await api.saveTest(T0); ST.tests = null; toast(r.added + ' soal diimpor ke tes baru (nonaktif). Periksa lalu aktifkan.'); location.hash = '#/tes/' + saved.id; } catch (err) { fail(err); }
      } });
    };
    document.getElementById('imp').onchange = async function () {
      var f = this.files[0]; if (!f) return;
      try { var j = JSON.parse(await f.text()); if (!j.name || !j.definition || !j.definition.sections) throw new Error('Format file tidak dikenali.'); await api.saveTest({ code: j.code, name: j.name, description: j.description, definition: j.definition, active: true }); toast('Tes diimpor'); viewTests(); }
      catch (err) { toast('Gagal impor: ' + err.message); }
    };
  }

  var PRESETS = {
    likert4: { type: 'likert', o: [['Sangat tidak sesuai', 1], ['Tidak sesuai', 2], ['Sesuai', 3], ['Sangat sesuai', 4]] },
    likert5: { type: 'likert', o: [['Sangat tidak setuju', 1], ['Tidak setuju', 2], ['Netral', 3], ['Setuju', 4], ['Sangat setuju', 5]] },
    yesno: { type: 'single', o: [['Ya', 1], ['Tidak', 0]] },
    suka: { type: 'single', o: [['Suka', 1], ['Tidak suka', 0]] },
    dass: { type: 'likert', o: [['Tidak pernah / tidak sesuai dengan saya sama sekali', 0], ['Kadang-kadang / sesuai dengan saya sampai tingkat tertentu', 1], ['Lumayan sering / sesuai dengan saya dalam batas yang cukup besar', 2], ['Sering sekali / sangat sesuai dengan saya', 3]] },
    mc4: { type: 'single', o: [['', 1], ['', 0], ['', 0], ['', 0]] },
    mc5: { type: 'single', o: [['', 1], ['', 0], ['', 0], ['', 0], ['', 0]] },
    mc6: { type: 'single', o: [['', 1], ['', 0], ['', 0], ['', 0], ['', 0], ['', 0]] },
    blank5: { type: 'single', o: [['A', 0], ['B', 0], ['C', 0], ['D', 0], ['E', 0]] },
    pair: { type: 'single', o: [['', 1], ['', 1]] },
    short: { type: 'text', o: [] }
  };
  var BLOCKS = { identity: 'Identitas klien', headline: 'Skor utama (mis. IQ)', psychogram: 'Psikogram', ranking: 'Peringkat dimensi (kartu)', scores: 'Tabel skor & kategori', kraepelin_chart: 'Grafik Kraepelin', kraepelin_stats: 'Statistik lajur Kraepelin', kraepelin_detail: 'Rincian per lajur Kraepelin', groups: 'Ringkasan per kelompok (mis. PAPI)', test_header: 'Kop hasil tes (nama, tanggal, rahasia)', test_history: 'Riwayat pengerjaan tes', papi_wheel: 'Diagram roda PAPI', grouped_aspects: 'Uraian per kelompok aspek (PAPI)', kraepelin_krapal: 'Laporan Kraepelin ringkas', text: 'Teks / narasi', signature: 'Tanda tangan psikolog' };
  var IDFIELDS = ['nama', 'tanggal_lahir', 'jenis_kelamin', 'pendidikan', 'instansi', 'pekerjaan', 'kota', 'no_hp', 'email'];
  function blankTest() {
    return { name: 'Tes Baru', code: '', description: '', active: true, definition: { version: 1, instructions: '', identity_fields: ['nama', 'tanggal_lahir', 'jenis_kelamin', 'pendidikan', 'instansi', 'kota'],
      sections: [{ id: 's1', title: 'Bagian 1', instructions: '', time_limit: 0, questions: [] }],
      scoring: { dimensions: [{ key: 'D1', name: 'Dimensi 1', short: 'D1', description: '', extra: '' }], multiplier: 1, norms: [], categories: [{ target: '*', basis: 'percent', ranges: [{ min: 0, label: 'Rendah', explanation: '' }, { min: 34, label: 'Sedang', explanation: '' }, { min: 67, label: 'Tinggi', explanation: '' }] }] },
      report: { title: 'Laporan Hasil Asesmen', blocks: [{ type: 'identity', fields: ['nama', 'tanggal_lahir', 'usia', 'jenis_kelamin', 'pendidikan', 'instansi', 'tanggal_pemeriksaan', 'no_laporan'] }, { type: 'scores', title: 'Hasil Asesmen', show_explanation: true }, { type: 'text', title: 'Kesimpulan', body: '' }, { type: 'signature' }] } } };
  }

  /* ============================================================ IMPOR SOAL & KUNCI */
  var LIBS = {
    xlsx: 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
    pdf: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
    pdfw: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
    docx: 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js'
  };
  var _libs = {};
  function loadLib(k) {
    if (_libs[k]) return _libs[k];
    return _libs[k] = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = LIBS[k]; s.onload = res; s.onerror = function () { _libs[k] = null; rej(new Error('Gagal memuat pustaka pembaca file. Periksa koneksi internet.')); }; document.head.appendChild(s); });
  }
  /* Terapkan satu kunci ke soal. Format sama dengan "Tempel kunci". */
  function applyKey(q, rest) { var r = applyKey0(q, rest); if (r) normKeys(q); return r; }
  function applyKey0(q, rest) {
    rest = String(rest || '').trim();
    var dm = rest.match(/@(\S+)/); if (dm) { q.dimension = dm[1]; rest = rest.replace(/@\S+/, '').trim(); }
    if (!rest) return true;
    if (q.type === 'text') { q.keys = rest.split('|').map(function (x) { var i = x.lastIndexOf('='); var a = (i > 0 ? x.slice(0, i) : x).trim(); return { answer: a, score: i > 0 && x.slice(i + 1).trim() !== '' ? +x.slice(i + 1) : 1 }; }).filter(function (k) { return k.answer; }); return true; }
    var opts = q.options || [], li = function (L) { var i = String(L).trim().toUpperCase().charCodeAt(0) - 65; return opts[i] ? i : -1; };
    if (q.type === 'likert' && /^R$/i.test(rest)) { var v = opts.map(function (o) { return o.score; }).reverse(); opts.forEach(function (o, i) { o.score = v[i]; }); return true; }
    if (/[A-Za-z]\s*:\s*\S/.test(rest)) {
      var ok = true; rest.split(/[\s,;]+/).filter(Boolean).forEach(function (t) { var kv = t.split(':'), i = li(kv[0]); if (i < 0 || !kv[1]) { ok = false; return; } opts[i].dimension = kv[1]; opts[i].score = 1; });
      return ok;
    }
    if (/=/.test(rest)) {
      var ok2 = true; opts.forEach(function (o) { o.score = 0; }); rest.split(/[,;\s]+/).filter(Boolean).forEach(function (t) { var kv = t.split('='), i = li(kv[0]); if (i < 0 || !isFinite(+kv[1])) ok2 = false; else opts[i].score = +kv[1]; });
      return ok2;
    }
    var ids = rest.split(/[,;\s/]+/).filter(Boolean).map(li);
    if (!ids.length || ids.some(function (i) { return i < 0; })) return false;
    var pt = Math.max.apply(null, opts.map(function (o) { return +o.score || 0; }).concat([0])) || 1;
    opts.forEach(function (o, i) { o.score = ids.indexOf(i) >= 0 ? pt : 0; });
    if (ids.length > 1 && q.type === 'single' && /pilih (dua|2)/i.test(q.text || '')) { q.type = 'multi'; q.scoring = 'exact'; q.points = 1; }
    return true;
  }
  function typeOf(t, hasOpts) {
    t = String(t || '').toLowerCase().trim();
    if (/^(pg|pilih|pilihan|single|ganda)/.test(t)) return 'single';
    if (/banyak|multi|ganda.?2|pilih.?2/.test(t)) return 'multi';
    if (/likert|skala/.test(t)) return 'likert';
    if (/urut|rank/.test(t)) return 'ranking';
    if (/info|hafal|materi/.test(t)) return 'info';
    if (/isian|singkat|text|teks|esai|essay|uraian/.test(t)) return /esai|essay|uraian/.test(t) ? 'essay' : 'text';
    return hasOpts ? 'single' : 'text';
  }
  /* spec → objek soal editor */
  function specToQ(sp, id) {
    var type = typeOf(sp.type, sp.options && sp.options.length), essay = type === 'essay'; if (essay) type = 'text';
    var labels = (sp.options || []).slice();
    if ((type === 'single' || type === 'multi' || type === 'likert' || type === 'ranking') && !labels.length) for (var i = 0; i < (+sp.n_opt || 5); i++) labels.push(String.fromCharCode(65 + i));
    var q = { id: id, type: type, text: sp.text || '', image_url: sp.image || '', dimension: sp.dim || '' };
    if (type === 'text') { q.short = !essay; q.keys = []; q.options = []; }
    else q.options = labels.map(function (l, i) { return { id: String.fromCharCode(97 + i), label: l, image_url: '', score: type === 'likert' ? i + 1 : 0, dimension: '' }; });
    if (type === 'info') q.options = [];
    if (sp.key != null && String(sp.key).trim() !== '') q._keyok = applyKey(q, sp.key);
    return q;
  }
  /* ---- tabel (Excel/CSV) ---- */
  function parseCSV(txt) {
    var first = txt.split(/\r?\n/)[0] || '', d = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : (first.indexOf('\t') >= 0 ? '\t' : ',');
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < txt.length; i++) {
      var c = txt[i];
      if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === d) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  function parseRows(rows) {
    rows = rows.filter(function (r) { return r.some(function (c) { return String(c == null ? '' : c).trim() !== ''; }); });
    if (!rows.length) throw new Error('File kosong.');
    var head = rows[0].map(function (h) { return String(h || '').toLowerCase().trim().replace(/^pilihan[\s_]*/, '').replace(/^opsi[\s_]*/, ''); });
    function col(names) { for (var i = 0; i < head.length; i++) if (names.indexOf(head[i]) >= 0) return i; return -1; }
    var C = { sec: col(['bagian', 'subtes', 'subtest', 'section']), time: col(['waktu', 'waktu_menit', 'menit', 'waktu (menit)']), no: col(['no', 'nomor', 'no.']), type: col(['tipe', 'jenis', 'type']),
      text: col(['soal', 'pertanyaan', 'pernyataan', 'teks soal', 'teks']), key: col(['kunci', 'kunci jawaban', 'jawaban', 'key']), dim: col(['dimensi', 'aspek', 'faktor', 'kode']), img: col(['gambar', 'image', 'url gambar']), nopt: col(['jml_pilihan', 'jumlah pilihan', 'jumlah_pilihan']) };
    var optCols = []; head.forEach(function (h, i) { if (/^[a-h]$/.test(h)) optCols.push(i); });
    if (C.text < 0 && C.key < 0) throw new Error('Kolom "soal" atau "kunci" tidak ditemukan di baris judul. Unduh template agar formatnya sesuai.');
    var secs = [], cur = null, warn = [];
    rows.slice(1).forEach(function (r, ri) {
      function g(i) { return i < 0 ? '' : String(r[i] == null ? '' : r[i]).trim(); }
      var sname = g(C.sec) || (cur ? cur.title : 'Bagian 1');
      if (!cur || sname !== cur.title) { cur = { title: sname, time: +g(C.time) || 0, items: [] }; secs.push(cur); }
      if (+g(C.time)) cur.time = +g(C.time);
      var opts = optCols.map(function (i) { return g(i); }); while (opts.length && opts[opts.length - 1] === '') opts.pop();
      cur.items.push({ no: g(C.no), type: g(C.type), text: g(C.text), options: opts, key: g(C.key), dim: g(C.dim), image: /^https?:\/\//.test(g(C.img)) ? g(C.img) : '', n_opt: g(C.nopt) });
      if (!g(C.text) && !g(C.img) && !g(C.key)) warn.push('baris ' + (ri + 2) + ' kosong');
    });
    return { sections: secs, warnings: warn };
  }
  /* ---- teks bebas (Word / PDF / tempel) ---- */
  function parseText(txt) {
    var lines = String(txt).replace(/ /g, ' ').split(/\r?\n/).map(function (l) { return l.replace(/\s+$/, ''); });
    var secs = [], sec = null, q = null, keyMode = false, keys = [], warn = [];
    function newSec(t) { sec = { title: t, time: 0, items: [] }; secs.push(sec); q = null; }
    function addOpt(L, t) {
      if (!q) return; var m = t.match(/^\*\s*|\s*\*$|\s*\((benar|kunci)\)\s*$/i);
      if (m) { t = t.replace(/^\*\s*|\s*\*$|\s*\((benar|kunci)\)\s*$/ig, ''); q.key = (q.key ? q.key + ',' : '') + L.toUpperCase(); }
      q.options.push(t.trim());
    }
    lines.forEach(function (raw) {
      var l = raw.trim(); if (!l) return;
      var m;
      if ((m = l.match(/^(kunci( jawaban)?|answer key|jawaban)\s*:?\s*$/i))) { keyMode = true; return; }
      if ((m = l.match(/^(bagian|subtes|sub tes|subtest|section|part)\b[\s.:\-–]*(.*)$/i))) { keyMode = false; newSec(l); return; }
      if (keyMode) { var re = /(\d+)\s*[.):=\-]?\s*([A-Ha-h](?:\s*,\s*[A-Ha-h])*|[^\s,;]+)/g, k; while ((k = re.exec(l))) keys.push({ sec: secs.length - 1, no: +k[1], key: k[2] }); return; }
      if (q && (m = l.match(/^(kunci|jawaban|jawab|key|ans)\s*[:=]\s*(.+)$/i))) { q.key = m[2].trim(); return; }
      if ((m = l.match(/^(\d{1,3})\s*[.)]\s*(.*)$/))) {
        if (!sec) newSec('Bagian 1');
        q = { no: +m[1], text: m[2], options: [], key: '' }; sec.items.push(q);
        var parts = q.text.split(/\s+(?=[A-Ea-e][.)]\s)/);
        if (parts.length >= 3) { q.text = parts.shift(); parts.forEach(function (p) { var mm = p.match(/^([A-Ea-e])[.)]\s*(.*)$/); if (mm) addOpt(mm[1], mm[2]); }); }
        return;
      }
      if (q && (m = l.match(/^\*?\s*([A-Ha-h])\s*[.)]\s*(.*)$/))) {
        var star = /^\*/.test(l), inl = (m[1] + '. ' + m[2]).split(/\s+(?=[A-Ha-h][.)]\s)/);
        inl.forEach(function (p, pi) { var mm = p.match(/^([A-Ha-h])[.)]\s*(.*)$/); if (mm) addOpt(mm[1], (pi === 0 && star ? '*' : '') + mm[2]); });
        return;
      }
      if (q) { if (q.options.length) q.options[q.options.length - 1] += ' ' + l; else q.text += (q.text ? '\n' : '') + l; }
      else if (!secs.length) { /* judul dokumen — abaikan */ }
    });
    /* daftar kunci: bila semua nomor ada di bagian tempat daftar itu ditulis → untuk bagian itu; selain itu → nomor urut di seluruh dokumen */
    var blocks = {}; keys.forEach(function (k) { (blocks[k.sec] = blocks[k.sec] || []).push(k); });
    Object.keys(blocks).forEach(function (bi) {
      var ks = blocks[bi], s = secs[+bi] || secs[0], local = s && ks.every(function (k) { return s.items.some(function (x) { return x.no === k.no; }); });
      var all = []; secs.forEach(function (s2) { all = all.concat(s2.items); });
      ks.forEach(function (k) {
        var it = local ? s.items.find(function (x) { return x.no === k.no; }) : all[k.no - 1];
        if (it) it.key = k.key; else warn.push('kunci no. ' + k.no + ' tidak cocok dengan soal mana pun');
      });
    });
    secs = secs.filter(function (s) { return s.items.length; });
    secs.forEach(function (s) { s.items.forEach(function (it) { if (!it.options.length) it.type = it.key ? 'isian' : 'esai'; }); });
    if (!secs.length) throw new Error('Tidak ada soal bernomor yang terbaca. Pastikan tiap soal diawali nomor, mis. "1. …", dan pilihan diawali huruf "a. …".');
    return { sections: secs, warnings: warn };
  }
  async function pdfText(file) {
    await loadLib('pdf'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIBS.pdfw;
    var pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, out = [];
    for (var p = 1; p <= pdf.numPages; p++) {
      var tc = await (await pdf.getPage(p)).getTextContent(), lines = [], y = null, cur = '';
      tc.items.forEach(function (it) { var yy = Math.round(it.transform[5]); if (y !== null && Math.abs(yy - y) > 3) { lines.push(cur); cur = ''; } cur += (cur && !/\s$/.test(cur) ? ' ' : '') + it.str; y = yy; if (it.hasEOL) { lines.push(cur); cur = ''; y = null; } });
      if (cur) lines.push(cur); out.push(lines.join('\n'));
    }
    return out.join('\n');
  }
  async function fileToText(f) {
    var n = f.name.toLowerCase();
    if (/\.pdf$/.test(n)) return pdfText(f);
    if (/\.docx$/.test(n)) { await loadLib('docx'); return (await window.mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value; }
    if (/\.doc$/.test(n)) throw new Error('File .doc lama belum didukung. Buka di Word lalu Simpan Sebagai .docx.');
    return f.text();
  }
  async function fileToRows(f) {
    if (/\.(xlsx|xls|ods)$/i.test(f.name)) { await loadLib('xlsx'); var wb = window.XLSX.read(await f.arrayBuffer(), { type: 'array' }); return window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' }); }
    return parseCSV(await f.text());
  }
  /* perkecil gambar besar sebelum diunggah */
  function compressImage(file, maxW) {
    maxW = maxW || 1400;
    return new Promise(function (res) {
      if (!/^image\//.test(file.type) || /svg|gif/.test(file.type)) return res(file);
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        if (w <= maxW && file.size < 350 * 1024) { URL.revokeObjectURL(url); return res(file); }
        var sc = Math.min(1, maxW / w), c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { URL.revokeObjectURL(url); res(new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { res(file); }; img.src = url;
    });
  }
  function natSort(a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }); }
  function csvTemplate() {
    var rows = [['bagian', 'waktu', 'no', 'tipe', 'soal', 'A', 'B', 'C', 'D', 'E', 'kunci', 'dimensi', 'gambar'],
      ['Subtes 1 - Melengkapi Kalimat', '6', '1', 'pg', 'Contoh: Ibu kota Indonesia adalah …', 'Bandung', 'Jakarta', 'Surabaya', 'Medan', 'Solo', 'B', 'SE', ''],
      ['Subtes 1 - Melengkapi Kalimat', '6', '2', 'pg', 'Contoh soal dengan 2 kunci benar', 'pilihan 1', 'pilihan 2', 'pilihan 3', 'pilihan 4', '', 'A,C', 'SE', ''],
      ['Subtes 2 - Isian', '8', '1', 'isian', 'Contoh: Mawar - Melati (persamaannya?)', '', '', '', '', '', 'bunga=2|tumbuhan=1', 'GE', ''],
      ['Subtes 3 - Gambar', '5', '1', 'pg', '(soal bergambar - unggah gambar di tab Gambar)', '', '', '', '', '', 'D', 'T3', ''],
      ['Kepribadian', '0', '1', 'likert', 'Saya mudah bergaul', 'Sangat tidak sesuai', 'Tidak sesuai', 'Sesuai', 'Sangat sesuai', '', '', 'EKS', ''],
      ['Kepribadian', '0', '2', 'likert', 'Saya mudah cemas (butir unfavorable)', 'Sangat tidak sesuai', 'Tidak sesuai', 'Sesuai', 'Sangat sesuai', '', 'R', 'EKS', ''],
      ['Paksa pilih', '0', '1', 'pg', 'Pilih yang paling menggambarkan diri Anda', 'Saya pekerja keras', 'Saya suka memimpin', '', '', '', 'A:G B:L', '', '']];
    var csv = '﻿' + rows.map(function (r) { return r.map(function (v) { return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';'); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'template-impor-soal-acea.csv'; a.click();
  }

  /* ---- teks dari file apa pun (termasuk OCR untuk gambar / PDF scan) ---- */
  LIBS.ocr = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  async function ocrImages(sources, prog) {
    await loadLib('ocr'); prog && prog('Menyiapkan pembaca gambar (OCR)… pertama kali bisa 10–30 detik');
    var w = await window.Tesseract.createWorker('eng'); await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
    var out = [];
    for (var i = 0; i < sources.length; i++) { prog && prog('Membaca gambar ' + (i + 1) + ' dari ' + sources.length + '…'); out.push((await w.recognize(sources[i])).data.text); }
    await w.terminate(); return out.join('\n');
  }
  async function anyToText(f, prog) {
    var n = f.name.toLowerCase();
    if (/\.(xlsx|xls|ods|csv)$/.test(n)) return (await fileToRows(f)).map(function (r) { return r.map(function (c) { return String(c == null ? '' : c).trim(); }).join('\t'); }).join('\n');
    if (/^image\//.test(f.type) || /\.(png|jpe?g|webp|bmp)$/.test(n)) return ocrImages([f], prog);
    if (/\.pdf$/.test(n)) {
      var t = await pdfText(f); if (t.replace(/\s/g, '').length > 20) return t;
      prog && prog('PDF ini hasil scan — membaca dengan OCR…');
      var pdf = await window.pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise, cs = [];
      for (var p = 1; p <= Math.min(pdf.numPages, 10); p++) { var pg = await pdf.getPage(p), vp = pg.getViewport({ scale: 2.5 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; cs.push(c); }
      return ocrImages(cs, prog);
    }
    return fileToText(f);
  }
  function numTok(t) { t = String(t).trim().replace(',', '.'); var m = t.match(/^([<>≤≥]=?)?\s*(-?\d+(?:\.\d+)?)(?:\s*-\s*(-?\d+(?:\.\d+)?))?$/); return m ? { lo: +m[2], hi: m[3] != null ? +m[3] : +m[2], op: m[1] || '' } : null; }
  function tableRows(txt) {
    var rows = [], header = null, lastText = null;
    String(txt).split(/\r?\n/).forEach(function (l) {
      var norm = l.replace(/(\d)\s*(?:[-–—]|s\.?\s?d\.?|sampai)\s*(\d)/gi, '$1-$2').replace(/[|]/g, '\t').trim(); if (!norm) return;
      var toks = norm.split(/\t+|;|\s{1,}/).filter(function (x) { return x !== ''; });
      var cells = toks.map(function (x) { return /^[-–—.]+$/.test(x) ? { empty: true } : numTok(x); });
      var nNum = cells.filter(function (c) { return c && !c.empty; }).length;
      if (nNum >= 2 && nNum >= toks.length * 0.6) { if (!rows.length && lastText) header = lastText; rows.push(cells.filter(function (c) { return c; }).map(function (c) { return c.empty ? null : c; })); }
      else lastText = toks.reduce(function (acc, x) { if (acc.length && /^(th|thn|tahun|yrs?|years?|bln|bulan)\.?$/i.test(x)) acc[acc.length - 1] += ' ' + x; else acc.push(x); return acc; }, []);
    });
    return { rows: rows, header: header };
  }
  function ageFrom(label) { var m = String(label || '').match(/(\d{1,2})\s*(?:-|–|s\.?d\.?|sampai)\s*(\d{1,2})/); if (m) return [+m[1], +m[2]]; m = String(label || '').match(/(\d{1,2})\s*(?:th|tahun|thn)/i); return m ? [+m[1], +m[1]] : null; }

  function normImportModal(ctx) {
    var D = ctx.D, mode = 'norma', T = null, cats = null;
    var m = modal('<h3>Impor Norma &amp; Kategori</h3><div class="tabs" id="nmTabs" style="margin-bottom:12px"><button data-t="norma" class="on">Tabel norma</button><button data-t="kat">Kategori / interpretasi</button></div>' +
      '<p class="small muted" id="nmHelp"></p>' +
      '<div class="row-acts" style="margin-top:0"><label class="btn btn-sm" style="cursor:pointer">Pilih file (Excel, Word, PDF, foto/scan)<input type="file" id="nmFile" accept=".xlsx,.xls,.csv,.ods,.docx,.pdf,.txt,image/*" hidden></label><span class="small muted" id="nmMsg"></span></div>' +
      '<label class="f" style="margin-top:10px">Teks tabel — periksa &amp; perbaiki bila ada angka yang salah baca</label><textarea class="inp mono" id="nmTxt" rows="9" wrap="off"></textarea><div class="row-acts"><button class="btn btn-ghost btn-sm" id="nmParse">Proses tabel</button><button class="btn btn-ghost btn-sm hidden" id="nmTr">Tukar baris ↔ kolom</button></div><div id="nmPrev"></div>', true);
    m.el.querySelector('.mc').classList.add('xwide');
    var $m = function (s) { return m.el.querySelector(s); };
    function help() {
      $m('#nmHelp').innerHTML = mode === 'norma' ? 'Tabel konversi skor mentah (RS/RW) → skor standar (SW, IQ, Sten, persentil, T…). Boleh banyak kolom, mis. kolom per kelompok usia. Rentang seperti <code>10-12</code> dibaca dari batas bawahnya. Contoh:<br><code>RS&nbsp;&nbsp;13-15th&nbsp;&nbsp;16-18th<br>0&nbsp;&nbsp;&nbsp;&nbsp;70&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;68<br>1-2&nbsp;&nbsp;74&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;72</code>'
        : 'Batas kategori, satu per baris, mis.:<br><code>130 ke atas : Sangat Superior</code><br><code>120 - 129 : Superior</code><br><code>di bawah 70 : Sangat Rendah</code><br>Teks setelah tanda <code>:</code> kedua / tanda <code>=</code> dipakai sebagai penjelasan.';
      $m('#nmTxt').placeholder = mode === 'norma' ? 'RS\tSW\n0\t70\n1\t72\n2-3\t75' : '130 ke atas : Sangat Superior\n120 - 129 : Superior\n110 - 119 : Di atas rata-rata';
    }
    help();
    $m('#nmTabs').onclick = function (e) { var b = e.target.closest('[data-t]'); if (!b) return; mode = b.dataset.t; m.el.querySelectorAll('#nmTabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); help(); $m('#nmPrev').innerHTML = ''; $m('#nmTr').classList.add('hidden'); };
    $m('#nmFile').onchange = async function () {
      var f = this.files[0]; if (!f) return; var msg = $m('#nmMsg'); msg.textContent = 'Membaca ' + f.name + '…';
      try { var t = await anyToText(f, function (x) { msg.textContent = x; }); $m('#nmTxt').value = t; msg.textContent = 'Selesai dibaca. Periksa teks di bawah, lalu klik Proses tabel.'; parse(); }
      catch (e) { msg.textContent = 'Gagal: ' + (e.message || e); }
    };
    $m('#nmParse').onclick = parse;
    $m('#nmTr').onclick = function () { if (!T) return; var n = Math.max.apply(null, T.rows.map(function (r) { return r.length; })), out = []; for (var c = 0; c < n; c++) out.push(T.rows.map(function (r) { return r[c] || null; })); T = { rows: out, header: null }; drawNorm(); };
    function targets(sel, star) { return (star ? opt('*', 'Semua dimensi', sel) : '') + opt('total', 'TOTAL', sel) + D.scoring.dimensions.map(function (d) { return opt(d.key, d.key + ' — ' + d.name, sel); }).join(''); }
    function parse() {
      var txt = $m('#nmTxt').value;
      if (mode === 'norma') { T = tableRows(txt); if (!T.rows.length) return prev('<p class="alert err">Tidak ada baris angka yang terbaca. Pastikan tiap baris berisi minimal 2 angka (skor mentah dan skor standar).</p>'); drawNorm(); }
      else { cats = parseCats(txt); if (!cats.length) return prev('<p class="alert err">Tidak ada baris kategori yang terbaca.</p>'); drawCats(); }
    }
    function prev(h) { $m('#nmPrev').innerHTML = h; }
    function drawNorm() {
      $m('#nmTr').classList.remove('hidden');
      var nc = Math.max.apply(null, T.rows.map(function (r) { return r.length; })), hd = T.header && T.header.length >= nc ? T.header.slice(T.header.length - nc) : null;
      var fmt = function (c) { return c == null ? '–' : (c.op || '') + (c.lo === c.hi ? c.lo : c.lo + '-' + c.hi); };
      var h = '<div class="alert ok" style="margin-top:10px">' + T.rows.length + ' baris × ' + nc + ' kolom terbaca.</div><div style="overflow:auto;max-height:240px;margin-top:8px"><table class="tbl small"><thead><tr>' + Array.from({ length: nc }, function (_, c) { return '<th>' + esc(hd ? hd[c] : 'Kolom ' + (c + 1)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        T.rows.slice(0, 40).map(function (r) { return '<tr>' + Array.from({ length: nc }, function (_, c) { return '<td>' + fmt(r[c]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (T.rows.length > 40 ? '<p class="small muted">… ' + (T.rows.length - 40) + ' baris lagi</p>' : '');
      h += '<h4 style="margin:14px 0 6px">Atur kolom</h4><table class="tbl small nmcols"><thead><tr><th>Kolom</th><th>Fungsi</th><th>Nama skor</th><th>Untuk</th><th>Usia dari</th><th>s.d.</th></tr></thead><tbody>' +
        Array.from({ length: nc }, function (_, c) {
          var lab = hd ? hd[c] : 'Kolom ' + (c + 1), ag = c ? ageFrom(lab) : null;
          return '<tr data-c="' + c + '"><td><b>' + esc(lab) + '</b></td><td><select class="inp" data-r>' + opt('rs', 'Skor mentah (RS)', c === 0 ? 'rs' : 'std') + opt('std', 'Skor standar', c === 0 ? 'rs' : 'std') + opt('skip', 'Abaikan', '') + '</select></td>' +
            '<td><input class="inp" data-n value="' + esc(c && hd && !ag ? lab : (ctx.name || 'SW')) + '"></td><td><select class="inp" data-tg>' + targets(ctx.target || (D.scoring.dimensions.length ? D.scoring.dimensions[0].key : 'total'), true) + '</select></td>' +
            '<td><input class="inp" type="number" data-a1 value="' + (ag ? ag[0] : '') + '"></td><td><input class="inp" type="number" data-a2 value="' + (ag ? ag[1] : '') + '"></td></tr>';
        }).join('') + '</tbody></table><p class="small muted">Satu kolom harus “Skor mentah”. Setiap kolom “Skor standar” menjadi satu tabel norma (mis. satu per kelompok usia).</p>' +
        '<label class="check small"><input type="checkbox" id="nmRepl" checked> Ganti norma lama yang target &amp; usianya sama</label>' +
        '<div class="ft"><button class="btn btn-ghost" data-close4>Batal</button><button class="btn" id="nmGo">Simpan ke tabel norma</button></div>';
      prev(h); $m('[data-close4]').onclick = m.close;
      $m('#nmGo').onclick = function () {
        var trs = [].slice.call(m.el.querySelectorAll('.nmcols tbody tr')), rs = trs.find(function (t) { return t.querySelector('[data-r]').value === 'rs'; });
        if (!rs) return toast('Pilih satu kolom sebagai Skor mentah.');
        var rc = +rs.dataset.c, made = 0, repl = $m('#nmRepl').checked;
        trs.forEach(function (tr) {
          if (tr.querySelector('[data-r]').value !== 'std') return; var c = +tr.dataset.c;
          var tab = []; T.rows.forEach(function (r) { var a = r[rc], b = r[c]; if (a && b) tab.push([a.op === '>' ? a.lo + 1 : a.lo, b.lo]); });
          if (!tab.length) return;
          var nm = { target: tr.querySelector('[data-tg]').value, name: tr.querySelector('[data-n]').value || 'Skor standar', age_min: tr.querySelector('[data-a1]').value === '' ? '' : +tr.querySelector('[data-a1]').value, age_max: tr.querySelector('[data-a2]').value === '' ? '' : +tr.querySelector('[data-a2]').value, table: tab.sort(function (x, y) { return x[0] - y[0]; }) };
          if (repl) D.scoring.norms = D.scoring.norms.filter(function (o) { return !(o.target === nm.target && String(o.age_min == null ? '' : o.age_min) === String(nm.age_min) && String(o.age_max == null ? '' : o.age_max) === String(nm.age_max)); });
          D.scoring.norms.push(nm); made++;
        });
        if (!made) return toast('Tidak ada kolom skor standar yang terisi.');
        m.close(); ctx.done(made + ' tabel norma ditambahkan');
      };
    }
    function parseCats(txt) {
      var out = [];
      String(txt).split(/\r?\n/).forEach(function (l) {
        l = l.trim(); if (!l || !/\d/.test(l) || !/[A-Za-z]/.test(l.replace(/ke atas|ke bawah|di bawah|di atas|lebih dari|kurang dari|sampai|s\.?d\.?/gi, ''))) return;
        var nums = (l.match(/\d+(?:[.,]\d+)?/g) || []).map(function (x) { return +x.replace(',', '.'); }), low = /di bawah|ke bawah|kurang dari|^\s*[<≤]/i.test(l), gt = /lebih dari|^\s*>(?!=)/i.test(l);
        var min = low ? -1000 : (gt ? nums[0] + 1 : Math.min.apply(null, nums.slice(0, 2)));
        var rest = l.replace(/^[^A-Za-z]*?(?:\d+(?:[.,]\d+)?\s*(?:[-–—]|s\.?d\.?|sampai)?\s*)+/, '').replace(/^(ke atas|ke bawah|ke-?atas|keatas|ke bawah|dan di atasnya|atau lebih)\s*/i, '').replace(/^(di bawah|kurang dari|lebih dari|di atas)\s*\d+(?:[.,]\d+)?\s*/i, '').replace(/^[\s:=\-–|]+/, '');
        var parts = rest.split(/\s*[:=]\s*|\s+[-–]\s+/), label = (parts.shift() || '').trim(), expl = parts.join(': ').trim();
        if (label) out.push({ min: min, label: label, explanation: expl, flag: false });
      });
      return out.sort(function (a, b) { return a.min - b.min; });
    }
    function drawCats() {
      prev('<div class="alert ok" style="margin-top:10px">' + cats.length + ' kategori terbaca — periksa batas bawah &amp; labelnya.</div><table class="tbl small" style="margin-top:8px"><thead><tr><th>Batas bawah</th><th>Label</th><th>Penjelasan</th><th>Perlu perhatian</th></tr></thead><tbody>' + cats.map(function (c, i) {
        return '<tr><td><input class="inp" type="number" step="any" style="width:90px" data-ci="' + i + '" data-k="min" value="' + (c.min <= -1000 ? '' : c.min) + '" placeholder="terendah"></td><td><input class="inp" data-ci="' + i + '" data-k="label" value="' + esc(c.label) + '"></td><td><input class="inp" data-ci="' + i + '" data-k="explanation" value="' + esc(c.explanation) + '"></td><td style="text-align:center"><input type="checkbox" data-ci="' + i + '" data-k="flag"></td></tr>';
      }).join('') + '</tbody></table><div class="grid2" style="margin-top:10px"><div class="field"><label class="f">Berlaku untuk</label><select class="inp" id="ctTg">' + targets(ctx.target || 'total', true) + '</select></div><div class="field"><label class="f">Dasar kategori</label><select class="inp" id="ctBs">' + opt('standard', 'Skor standar (norma)', 'standard') + opt('score', 'Skor (setelah pengali)', '') + opt('percent', 'Persentase', '') + '</select></div></div>' +
        '<div class="ft"><button class="btn btn-ghost" data-close4>Batal</button><button class="btn" id="ctGo">Simpan kategori</button></div>');
      $m('[data-close4]').onclick = m.close;
      m.el.querySelectorAll('[data-ci]').forEach(function (el) { el.onchange = function () { var c = cats[+el.dataset.ci], k = el.dataset.k; c[k] = k === 'flag' ? el.checked : k === 'min' ? (el.value === '' ? -1000 : +el.value) : el.value; }; });
      $m('#ctGo').onclick = function () {
        var rg = cats.map(function (c) { return { min: c.min <= -1000 ? 0 : c.min, label: c.label, explanation: c.explanation || '', flag: !!c.flag }; });
        var tg = $m('#ctTg').value; D.scoring.categories = D.scoring.categories.filter(function (c) { return c.target !== tg; });
        D.scoring.categories.push({ target: tg, basis: $m('#ctBs').value, ranges: rg }); m.close(); ctx.done(rg.length + ' kategori disimpan untuk ' + (tg === '*' ? 'semua dimensi' : tg));
      };
    }
  }

  /* modal impor. ctx: { D, nextQid, nextSid, done(info) } */
  /* soal dengan 2/3 kunci benar → peserta boleh/harus memilih sebanyak itu */
  function normKeys(q) {
    if (!q || !q.options || (q.type !== 'single' && q.type !== 'multi')) return;
    var pos = q.options.filter(function (o) { return +o.score > 0; }).length, dimsOnOpt = q.options.some(function (o) { return o.dimension; });
    if (q.type === 'single' && pos >= 2 && q.options.length >= 3 && pos < q.options.length && !dimsOnOpt) { q.type = 'multi'; q.scoring = 'exact'; q.points = Math.max.apply(null, q.options.map(function (o) { return +o.score || 0; })) || 1; }
    if (q.type === 'multi' && q.scoring === 'exact' && pos === 1 && q._autoMulti !== false) { q.type = 'single'; delete q.scoring; delete q.points; delete q.pick; return; }
    if (q.type === 'multi') { if (pos >= 1 && pos < q.options.length) q.pick = pos; else delete q.pick; }
  }
  function normAll(D) { var n = 0; (D.sections || []).forEach(function (s) { (s.questions || []).forEach(function (q) { var t = q.type, p = q.pick; normKeys(q); if (q.type !== t || q.pick !== p) n++; }); }); return n; }
  var CROPMEM = { file: null, page: 0 };
  function importModal(ctx) {
    var D = ctx.D, parsed = null, imgs = [], tab = ctx.tab || 'tabel', cropOpen = false;
    var tgtSec = ctx.sec != null ? String(ctx.sec) : (D.sections.length ? String(D.sections.length - 1) : 'new');
    function startFor(sv) { if (sv === 'new' || !D.sections[+sv]) return 1; var qs = D.sections[+sv].questions, i = qs.findIndex(function (q) { return q.type !== 'info' && !q.image_url && !(q.options || []).some(function (o) { return o.image_url; }) && !String(q.text || '').replace(/^(Soal|Subtes \d+ no\.|[A-Z]{2,3})\s*\d+$/, '').trim(); }); return i >= 0 ? i + 1 : qs.length + 1; }
    var m = modal('<h3>Impor Soal &amp; Kunci</h3><div class="tabs" id="imTabs" style="margin-bottom:12px"><button data-t="tabel" class="on">Excel / CSV</button><button data-t="teks">Word / PDF / Teks</button><button data-t="gambar">Gambar soal</button></div><div id="imBody"></div>', true);
    m.el.querySelector('.mc').classList.add('xwide');
    var body = m.el.querySelector('#imBody');
    function secOpts(sel) { return opt('new', '➕ Bagian baru', sel) + D.sections.map(function (s, i) { return opt(String(i), (i + 1) + '. ' + (s.title || 'Bagian') + ' (' + s.questions.length + ' soal)', sel); }).join(''); }
    function draw() {
      m.el.querySelectorAll('#imTabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === tab); });
      if (tab === 'tabel') body.innerHTML = '<p class="small muted" style="margin-bottom:10px">Isi soal di Excel/Google Sheets dengan kolom: <code>bagian · waktu · no · tipe · soal · A · B · C · D · E · kunci · dimensi · gambar</code>. Tipe: <code>pg</code>, <code>banyak</code>, <code>likert</code>, <code>isian</code>, <code>esai</code>, <code>urut</code>, <code>info</code>. Kunci memakai format yang sama dengan Tempel kunci (<code>B</code>, <code>A,C</code>, <code>A=2,B=1</code>, <code>48|47</code>, <code>A:G B:L</code>, <code>R</code> untuk likert dibalik).</p>' +
        '<div class="row-acts" style="margin-top:0"><button class="btn btn-ghost btn-sm" id="imTpl">Unduh template (CSV/Excel)</button><label class="btn btn-sm" style="cursor:pointer">Pilih file .xlsx / .csv<input type="file" id="imFile" accept=".xlsx,.xls,.csv,.ods,.txt" hidden></label></div><div id="imPrev"></div>';
      else if (tab === 'teks') body.innerHTML = '<p class="small muted" style="margin-bottom:10px">Unggah file <b>Word (.docx)</b> atau <b>PDF</b> berisi soal, atau tempel teksnya. Sistem mengenali: nomor soal <code>1.</code>, pilihan <code>a.</code> <code>b.</code>…, judul <code>Subtes …</code>/<code>Bagian …</code>, kunci per soal <code>Kunci: B</code>, tanda <code>*</code> pada pilihan benar, atau daftar <code>Kunci Jawaban</code> di akhir (<code>1. B  2. C …</code>). PDF hasil scan (gambar) tidak berisi teks — gunakan tab <b>Gambar soal</b>.</p>' +
        '<div class="row-acts" style="margin-top:0"><label class="btn btn-sm" style="cursor:pointer">Pilih file .docx / .pdf / .txt<input type="file" id="imFile" accept=".docx,.pdf,.txt" hidden></label></div>' +
        '<textarea class="inp mono" id="imTxt" rows="9" style="margin-top:8px" placeholder="Subtes 1 - Melengkapi Kalimat&#10;1. Pengaruh seseorang terhadap orang lain seharusnya bergantung pada …&#10;a. kekuasaan  b. bujukan  c. kekayaan  d. keberanian  e. kewibawaan&#10;Kunci: E&#10;2. …&#10;&#10;Kunci Jawaban&#10;1. E  2. B  3. A"></textarea><div class="row-acts"><button class="btn btn-ghost btn-sm" id="imParse">Baca teks</button></div><div id="imPrev"></div>';
      else drawImg();
      bindFile();
    }
    function bindFile() {
      var f = body.querySelector('#imFile'), tpl = body.querySelector('#imTpl'), ps = body.querySelector('#imParse');
      if (tpl) tpl.onclick = csvTemplate;
      if (ps) ps.onclick = function () { try { parsed = parseText(body.querySelector('#imTxt').value); preview(); } catch (e) { prevErr(e); } };
      if (f && tab !== 'gambar') f.onchange = async function () {
        var file = this.files[0]; if (!file) return; prevMsg('Membaca ' + file.name + '…');
        try {
          if (tab === 'tabel') parsed = parseRows(await fileToRows(file));
          else { var t = await fileToText(file); body.querySelector('#imTxt').value = t.slice(0, 200000); if (!t.trim()) throw new Error('Tidak ada teks di file ini (kemungkinan PDF hasil scan). Gunakan tab Gambar soal.'); parsed = parseText(t); }
          preview();
        } catch (e) { prevErr(e); }
      };
    }
    function prevMsg(t) { var p = body.querySelector('#imPrev'); if (p) p.innerHTML = '<p class="small muted" style="margin-top:10px">' + esc(t) + '</p>'; }
    function prevErr(e) { var p = body.querySelector('#imPrev'); if (p) p.innerHTML = '<p class="alert err" style="margin-top:10px">' + esc(e.message || e) + '</p>'; }
    function preview() {
      var n = 0, nk = 0, sample = [];
      parsed.sections.forEach(function (s) { s.items.forEach(function (it) { n++; if (String(it.key || '').trim()) nk++; if (sample.length < 6) sample.push([s.title, it]); }); });
      var p = body.querySelector('#imPrev');
      p.innerHTML = '<div class="alert ok" style="margin-top:12px"><b>Terbaca:</b> ' + parsed.sections.length + ' bagian · ' + n + ' soal · ' + nk + ' berkunci</div>' +
        (parsed.warnings.length ? '<p class="small" style="color:#B26A00;margin-top:6px">Catatan: ' + esc(parsed.warnings.slice(0, 5).join(' · ')) + (parsed.warnings.length > 5 ? ' …' : '') + '</p>' : '') +
        '<div style="overflow-x:auto;margin-top:8px"><table class="tbl small"><thead><tr><th>Bagian</th><th>No</th><th>Soal</th><th>Pilihan</th><th>Kunci</th></tr></thead><tbody>' + sample.map(function (x) {
          return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1].no || '') + '</td><td>' + esc(String(x[1].text || '').slice(0, 70)) + '</td><td>' + esc((x[1].options || []).map(function (o, i) { return String.fromCharCode(65 + i) + '. ' + o; }).join('  ').slice(0, 80)) + '</td><td><b>' + esc(x[1].key || '') + '</b></td></tr>';
        }).join('') + '</tbody></table></div>' + (n > sample.length ? '<p class="small muted">… dan ' + (n - sample.length) + ' soal lainnya.</p>' : '') +
        '<div class="grid2" style="margin-top:10px"><div class="field"><label class="f">Masukkan ke</label><select class="inp" id="imTo">' + opt('new', 'Bagian baru (sesuai file)', 'new') + D.sections.map(function (s, i) { return opt(String(i), 'Tambahkan ke: ' + (i + 1) + '. ' + (s.title || 'Bagian'), ''); }).join('') + '</select></div>' +
        '<div class="field"><label class="f">Dimensi bawaan (bila kolom dimensi kosong)</label><select class="inp" id="imDim">' + opt('', '— tidak ada —', '') + D.scoring.dimensions.map(function (d) { return opt(d.key, d.key + ' — ' + d.name, ''); }).join('') + '</select></div></div>' +
        '<label class="check small"><input type="checkbox" id="imMkDim" checked> Buat dimensi baru otomatis untuk kode dimensi yang belum ada</label>' +
        '<div class="ft"><button class="btn btn-ghost" data-close2>Batal</button><button class="btn" id="imGo">Masukkan ' + n + ' soal</button></div>';
      p.querySelector('[data-close2]').onclick = m.close;
      p.querySelector('#imGo').onclick = function () {
        var to = p.querySelector('#imTo').value, defDim = p.querySelector('#imDim').value, mk = p.querySelector('#imMkDim').checked, bad = [], added = 0;
        parsed.sections.forEach(function (ps) {
          var sec;
          if (to === 'new') { sec = { id: ctx.nextSid(), title: ps.title, instructions: '', time_limit: ps.time || 0, questions: [] }; D.sections.push(sec); }
          else sec = D.sections[+to];
          ps.items.forEach(function (it) {
            if (!it.dim && defDim) it.dim = defDim;
            var q = specToQ(it, ctx.nextQid()); if (q._keyok === false) bad.push((sec.title || '') + ' no. ' + (it.no || sec.questions.length + 1)); delete q._keyok;
            sec.questions.push(q); added++;
          });
        });
        if (mk) {
          var have = {}; D.scoring.dimensions.forEach(function (d) { have[d.key] = 1; });
          D.sections.forEach(function (s) { s.questions.forEach(function (q) { [q.dimension].concat((q.options || []).map(function (o) { return o.dimension; })).forEach(function (k) { if (k && !have[k]) { have[k] = 1; D.scoring.dimensions.push({ key: k, name: k, short: k, description: '', extra: '' }); } }); }); });
        }
        m.close(); ctx.done({ added: added, bad: bad });
      };
    }
    /* ---------- tab gambar ---------- */
    function drawImg() {
      body.innerHTML = '<p class="small muted" style="margin-bottom:10px">Untuk soal bergambar (CFIT, TIKI, IST FA/WU, dll.). Pilih <b>banyak gambar sekaligus</b> (urut sesuai nama file, mis. <code>01.jpg, 02.jpg…</code>), atau <b>potong langsung</b> dari PDF/scan halaman soal. Setelah diunggah, jendela ini tetap terbuka — lanjutkan memotong halaman berikutnya, nomor soal otomatis menyambung.</p>' +
        '<div class="row-acts" style="margin-top:0"><label class="btn btn-sm" style="cursor:pointer">Pilih banyak gambar<input type="file" id="imImgs" accept="image/*" multiple hidden></label><label class="btn btn-ghost btn-sm" style="cursor:pointer">Potong dari PDF / scan baru<input type="file" id="imCropF" accept="application/pdf,image/*" hidden></label>' +
        (CROPMEM.file ? '<button class="btn btn-accent btn-sm" id="imCropGo">Lanjutkan memotong: ' + esc(CROPMEM.file.name) + ' (hal. ' + (CROPMEM.page + 1) + ')</button>' : '') + '</div>' +
        '<div id="imCrop"></div><div id="imList"></div>';
      var cg = body.querySelector('#imCropGo'); if (cg) cg.onclick = function () { cropTool(CROPMEM.file, CROPMEM.page); };
      body.querySelector('#imImgs').onchange = function () { imgs = imgs.concat([].slice.call(this.files).sort(natSort).map(function (f) { return { file: f, url: URL.createObjectURL(f) }; })); drawList(); };
      body.querySelector('#imCropF').onchange = function () { if (this.files[0]) { CROPMEM = { file: this.files[0], page: 0 }; cropTool(this.files[0], 0); } };
      if (ctx.autoCrop && CROPMEM.file) { ctx.autoCrop = false; cropTool(CROPMEM.file, CROPMEM.page); }
      drawList();
    }
    function drawList() {
      var box = body.querySelector('#imList'); if (!box) return;
      if (!imgs.length) { box.innerHTML = cropOpen ? '<p class="small muted">Tarik kotak di sekitar soal, lalu klik <b>Ambil potongan</b>. Potongan akan muncul di sini sebelum diunggah.</p>' : ''; return; }
      box.innerHTML = '<div class="imthumbs">' + imgs.map(function (x, i) { return '<figure><img src="' + x.url + '" alt=""><figcaption>' + (i + 1) + ' <button class="btn btn-danger btn-xs" data-rm="' + i + '">×</button></figcaption></figure>'; }).join('') + '</div>' +
        '<div class="grid3" style="margin-top:10px"><div class="field"><label class="f">Masukkan ke bagian</label><select class="inp" id="igSec">' + secOpts(tgtSec) + '</select></div><div class="field"><label class="f">Mulai di soal nomor</label><input class="inp" type="number" min="1" id="igStart" value="' + startFor(tgtSec) + '"><small class="muted" id="igHint"></small></div><div class="field"><label class="f">Pilihan per soal (bila soal baru)</label><select class="inp" id="igOpt">' + [2, 3, 4, 5, 6, 8].map(function (n) { return opt(n, n + ' pilihan (A–' + String.fromCharCode(64 + n) + ')', 5); }).join('') + '</select></div></div>' +
        '<label class="check small"><input type="radio" name="igMode" value="q" checked> Gambar = soal (pilihan A–E berupa tombol huruf)</label> <label class="check small"><input type="radio" name="igMode" value="o"> Gambar = pilihan jawaban (isi berurutan A, B, C… per soal)</label>' +
        '<p class="small muted" id="igMsg"></p><div class="ft"><button class="btn btn-ghost" id="igClr">Kosongkan</button><button class="btn" id="igGo">Unggah ' + imgs.length + ' gambar</button></div>';
      box.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { imgs.splice(+b.dataset.rm, 1); drawList(); }; });
      box.querySelector('#igClr').onclick = function () { imgs = []; drawList(); };
      box.querySelector('#igGo').onclick = uploadImgs;
      var hint = function () { var sv = box.querySelector('#igSec').value, n = sv === 'new' ? 0 : D.sections[+sv].questions.length, st = +box.querySelector('#igStart').value; box.querySelector('#igHint').textContent = sv === 'new' ? 'Bagian baru akan dibuat' : (st > n ? 'Menambah soal baru setelah soal ' + n : 'Mengisi gambar soal ' + st + '–' + (st + imgs.length - 1) + (st + imgs.length - 1 > n ? ' (+' + (st + imgs.length - 1 - n) + ' soal baru)' : '')); };
      box.querySelector('#igSec').onchange = function () { tgtSec = this.value; box.querySelector('#igStart').value = startFor(tgtSec); hint(); };
      box.querySelector('#igStart').oninput = hint; hint();
    }
    async function uploadImgs() {
      var box = body.querySelector('#imList'), sv = box.querySelector('#igSec').value, start = Math.max(1, +box.querySelector('#igStart').value || 1), no = +box.querySelector('#igOpt').value, asOpt = box.querySelector('[name=igMode]:checked').value === 'o', msg = box.querySelector('#igMsg'), btn = box.querySelector('#igGo');
      var sec = sv === 'new' ? (function () { var s = { id: ctx.nextSid(), title: 'Bagian ' + (D.sections.length + 1), instructions: '', time_limit: 0, questions: [] }; D.sections.push(s); tgtSec = String(D.sections.length - 1); return s; })() : D.sections[+sv];
      function ensureQ(idx) { while (sec.questions.length <= idx) { var q = specToQ({ type: 'pg', text: 'Soal ' + (sec.questions.length + 1), n_opt: no }, ctx.nextQid()); delete q._keyok; sec.questions.push(q); } return sec.questions[idx]; }
      btn.disabled = true; var done = 0;
      try {
        for (var i = 0; i < imgs.length; i++) {
          msg.textContent = 'Mengunggah ' + (i + 1) + ' dari ' + imgs.length + '…';
          var url = await api.uploadImage(await compressImage(imgs[i].file));
          if (!asOpt) { var q = ensureQ(start - 1 + i); q.image_url = url; if (/^Soal \d+$/.test(q.text || '') || !q.text) q.text = ''; }
          else { var q2 = ensureQ(start - 1 + Math.floor(i / no)), oi = i % no; while (q2.options.length <= oi) q2.options.push({ id: String.fromCharCode(97 + q2.options.length), label: '', image_url: '', score: 0, dimension: '' }); q2.options[oi].image_url = url; q2.options[oi].label = ''; }
          done++;
        }
        imgs = []; ctx.done({ added: done, images: true, keepOpen: true });
        drawList(); var ok = document.createElement('p'); ok.className = 'alert ok'; ok.style.marginTop = '10px'; ok.innerHTML = '✓ ' + done + ' gambar masuk ke <b>' + esc(sec.title || 'bagian') + '</b> (sekarang ' + sec.questions.length + ' soal). ' + (cropOpen ? 'Lanjutkan memotong di atas, atau tutup jendela ini lalu klik Simpan Tes.' : 'Tutup jendela ini lalu klik <b>Simpan Tes</b>.') + ' <button class="btn btn-ghost btn-xs" data-close3>Tutup</button>';
        body.querySelector('#imList').prepend(ok); ok.querySelector('[data-close3]').onclick = m.close;
      } catch (e) { msg.textContent = 'Berhenti di gambar ' + (done + 1) + ': ' + api.errorText(e) + ' (' + done + ' sudah terunggah)'; btn.disabled = false; if (done) ctx.done({ added: done, images: true, partial: true }); }
    }
    /* ---------- alat potong ---------- */
    async function cropTool(file, startPage) {
      var box = body.querySelector('#imCrop'), pages = [], pi = startPage || 0, rects = [], src = null, scale = 1; cropOpen = true;
      var curUp = null; if (!cropTool._bound) { cropTool._bound = true; window.addEventListener('mouseup', function (e) { if (cropTool._up) cropTool._up(e); }); }
      box.innerHTML = '<p class="small muted">Memuat…</p>';
      try {
        if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name)) {
          await loadLib('pdf'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIBS.pdfw;
          var pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
          for (var p = 1; p <= pdf.numPages; p++) pages.push({ pdf: pdf, n: p });
        } else pages.push({ img: file });
      } catch (e) { box.innerHTML = '<p class="alert err">' + esc(e.message) + '</p>'; return; }
      async function loadPage() {
        if (pi >= pages.length) pi = pages.length - 1; CROPMEM.page = pi;
        var pg = pages[pi]; src = document.createElement('canvas'); var x = src.getContext('2d');
        if (pg.pdf) { var page = await pg.pdf.getPage(pg.n), vp = page.getViewport({ scale: 2.2 }); src.width = vp.width; src.height = vp.height; await page.render({ canvasContext: x, viewport: vp }).promise; }
        else { var im = await new Promise(function (r) { var i = new Image(); i.onload = function () { r(i); }; i.src = URL.createObjectURL(pg.img); }); src.width = im.naturalWidth; src.height = im.naturalHeight; x.drawImage(im, 0, 0); }
        rects = []; ui();
      }
      function ui() {
        box.innerHTML = '<div class="crop-bar"><b>Halaman ' + (pi + 1) + ' / ' + pages.length + '</b><span class="small muted">Tarik kotak di sekitar setiap soal (urut dari soal pertama). Kotak bisa dibatalkan.</span><span style="flex:1"></span>' +
          '<button class="btn btn-ghost btn-xs" id="cpUndo">Batalkan kotak terakhir</button><button class="btn btn-ghost btn-xs" id="cpPrev"' + (pi ? '' : ' disabled') + '>‹ Hal.</button><button class="btn btn-ghost btn-xs" id="cpNext"' + (pi < pages.length - 1 ? '' : ' disabled') + '>Hal. ›</button><button class="btn btn-sm" id="cpTake">Ambil ' + rects.length + ' potongan</button></div><div class="crop-wrap"><canvas id="cpView"></canvas></div>';
        var v = box.querySelector('#cpView'), W = Math.min(box.clientWidth || 800, 900); scale = W / src.width; v.width = W; v.height = Math.round(src.height * scale);
        var cx = v.getContext('2d');
        function paint(tmp) {
          cx.drawImage(src, 0, 0, v.width, v.height);
          rects.concat(tmp ? [tmp] : []).forEach(function (r, i) { cx.strokeStyle = '#E0A33A'; cx.lineWidth = 2; cx.fillStyle = 'rgba(224,163,58,.12)'; cx.fillRect(r.x * scale, r.y * scale, r.w * scale, r.h * scale); cx.strokeRect(r.x * scale, r.y * scale, r.w * scale, r.h * scale); if (i < rects.length) { cx.fillStyle = '#364C84'; cx.fillRect(r.x * scale, r.y * scale, 26, 20); cx.fillStyle = '#fff'; cx.font = 'bold 13px sans-serif'; cx.fillText(imgs.length + i + 1, r.x * scale + 5, r.y * scale + 15); } });
        }
        paint();
        var st0 = null;
        function pos(e) { var b = v.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - b.left) / scale, y: (t.clientY - b.top) / scale }; }
        function down(e) { e.preventDefault(); st0 = pos(e); }
        function move(e) { if (!st0) return; e.preventDefault(); var p = pos(e); paint({ x: Math.min(st0.x, p.x), y: Math.min(st0.y, p.y), w: Math.abs(p.x - st0.x), h: Math.abs(p.y - st0.y) }); }
        function up(e) { if (!st0) return; var t = e.changedTouches ? e.changedTouches[0] : e, b = v.getBoundingClientRect(), p = { x: (t.clientX - b.left) / scale, y: (t.clientY - b.top) / scale }, r = { x: Math.min(st0.x, p.x), y: Math.min(st0.y, p.y), w: Math.abs(p.x - st0.x), h: Math.abs(p.y - st0.y) }; st0 = null; if (r.w > 12 / scale && r.h > 12 / scale) rects.push(r); ui(); }
        v.addEventListener('mousedown', down); v.addEventListener('mousemove', move); cropTool._up = up;
        v.addEventListener('touchstart', down, { passive: false }); v.addEventListener('touchmove', move, { passive: false }); v.addEventListener('touchend', up);
        box.querySelector('#cpUndo').onclick = function () { rects.pop(); ui(); };
        box.querySelector('#cpPrev').onclick = function () { take(); pi--; loadPage(); };
        box.querySelector('#cpNext').onclick = function () { take(); pi++; loadPage(); };
        box.querySelector('#cpTake').onclick = function () { take(); ui(); };
      }
      function take() {
        rects.forEach(function (r) {
          var c = document.createElement('canvas'); c.width = Math.round(r.w); c.height = Math.round(r.h);
          c.getContext('2d').drawImage(src, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
          var url = c.toDataURL('image/jpeg', 0.9), bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          var f = new File([arr], 'potongan-' + String(imgs.length + 1).padStart(3, '0') + '.jpg', { type: 'image/jpeg' });
          imgs.push({ file: f, url: url });
        });
        if (rects.length) toast(rects.length + ' potongan ditambahkan ke daftar');
        rects = []; drawList();
      }
      loadPage();
    }
    m.el.querySelector('#imTabs').onclick = function (e) { var b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } };
    draw();
  }

  async function viewTestEditor(id) {
    var main = shell('tes', '<div style="text-align:center;padding:60px"><span class="spinner"></span></div>');
    var T = id === 'baru' ? blankTest() : await api.getTest(id);
    var D = T.definition; D.sections = D.sections || []; D.scoring = D.scoring || { dimensions: [], multiplier: 1, norms: [], categories: [] }; D.report = D.report || { title: '', blocks: [] };
    ['dimensions', 'norms', 'categories'].forEach(function (k) { D.scoring[k] = D.scoring[k] || []; });
    var tab = 'info', dirty = false, OPEN = {}, EXOPEN = {};
    var fixed = normAll(D); if (fixed) setTimeout(function () { mark(); toast(fixed + ' soal dengan lebih dari 1 kunci diubah menjadi “pilih ' + 'beberapa jawaban”. Klik Simpan Tes.'); }, 300);
    function keyedCount(sec) { return sec.questions.filter(function (q) { if (q.type === 'info' || q.type === 'kraepelin') return true; if (q.type === 'text') return (q.keys || []).length > 0; return (q.options || []).some(function (o) { return +o.score !== 0 || o.dimension; }); }).length; }
    function keyPaste(si) {
      var sec = D.sections[si];
      var m = modal('<h3>Tempel kunci jawaban — ' + esc(sec.title || 'Bagian ' + (si + 1)) + '</h3><p class="muted small" style="margin-bottom:10px">Satu soal per baris. Nomor = urutan soal di bagian ini.</p>' +
        '<table class="tbl small" style="margin-bottom:10px"><tbody><tr><td class="mono">12 B</td><td>kunci B (skor 1, lainnya 0)</td></tr><tr><td class="mono">13 A,C</td><td>2 kunci benar (A dan C)</td></tr><tr><td class="mono">14 A=2,B=1,C=0</td><td>skor bertingkat per pilihan</td></tr><tr><td class="mono">15 48|47</td><td>isian: beberapa jawaban diterima (tambah <code>=2</code> untuk skor 2)</td></tr><tr><td class="mono">16 @GE</td><td>pindahkan ke dimensi GE (bisa digabung: <code>16 B @GE</code>)</td></tr><tr><td class="mono">17 A:N B:G</td><td>paksa-pilih: tiap pilihan masuk dimensi berbeda (skor 1)</td></tr></tbody></table>' +
        '<label class="btn btn-ghost btn-xs" style="cursor:pointer;margin-bottom:6px">Ambil dari file kunci (Excel / Word / PDF / foto)<input type="file" id="kpf" accept=".xlsx,.xls,.csv,.txt,.docx,.pdf,image/*" hidden></label><textarea class="inp mono" id="kp" rows="10" placeholder="1 B&#10;2 A,C&#10;3 D"></textarea><label class="check small" style="margin-top:8px"><input type="checkbox" id="kpnum"> Baris tanpa nomor dihitung berurutan mulai soal 1</label><p class="alert err hidden" id="kpm"></p><div class="ft"><button class="btn btn-ghost" data-close>Batal</button><button class="btn" id="kpok">Terapkan</button></div>', true);
      m.el.querySelector('#kpf').onchange = async function () {
        var f = this.files[0]; if (!f) return;
        try {
          var lines = [];
          if (/\.(xlsx|xls|csv)$/i.test(f.name)) { (await fileToRows(f)).forEach(function (r) { var c = r.map(function (x) { return String(x == null ? '' : x).trim(); }).filter(Boolean); if (c.length >= 2 && /^\d+$/.test(c[0])) lines.push(c[0] + ' ' + c.slice(1).join(' ')); }); }
          else { toast('Membaca file…'); var t = await anyToText(f, toast), re = /(\d+)\s*[.):=\-]?\s*([A-Ha-h](?:\s*,\s*[A-Ha-h])*)\b/g, k; while ((k = re.exec(t))) lines.push(k[1] + ' ' + k[2].toUpperCase()); }
          m.el.querySelector('#kp').value = lines.join('\n'); toast(lines.length + ' kunci terbaca dari file');
        } catch (err) { toast(err.message); }
      };
      m.el.querySelector('#kpok').onclick = function () {
        var lines = m.el.querySelector('#kp').value.split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean), seq = m.el.querySelector('#kpnum').checked, errs = [], done = 0;
        lines.forEach(function (l, li) {
          var mm = l.match(/^(\d+)\s*[.):\-]?\s+(.*)$/), no, rest;
          if (mm) { no = +mm[1]; rest = mm[2]; } else if (seq) { no = li + 1; rest = l; } else return errs.push('"' + l + '" (tanpa nomor)');
          var q = sec.questions[no - 1]; if (!q) return errs.push('soal ' + no + ' tidak ada');
          if (applyKey(q, rest)) done++; else errs.push('soal ' + no + ' "' + rest + '"');
        });
        if (errs.length) { var el = m.el.querySelector('#kpm'); el.textContent = done + ' baris diterapkan. Periksa: ' + errs.slice(0, 6).join(' · '); el.classList.remove('hidden'); if (done) { mark(); render(); } return; }
        m.close(); mark(); render(); toast(done + ' kunci diterapkan');
      };
    }
    guard = function () { return dirty; };
    function mark() { dirty = true; var d = document.getElementById('tdirty'); if (d) d.classList.remove('hidden'); }
    function dims() { return D.scoring.dimensions; }
    function dimSel(path, val, allowEmpty, extra) {
      return '<select class="inp" data-b="' + path + '"' + (extra || '') + '>' + (allowEmpty ? opt('', allowEmpty, val || '') : '') + dims().map(function (d) { return opt(d.key, d.key + ' — ' + d.name, val); }).join('') + (val && !dims().some(function (d) { return d.key === val; }) ? opt(val, val + ' (tidak ada)', val) : '') + '</select>';
    }
    function nextQid() { var m = 0; D.sections.forEach(function (s) { s.questions.forEach(function (q) { var n = parseInt(String(q.id).replace(/\D/g, ''), 10); if (n > m) m = n; }); }); return 'q' + (m + 1); }
    function nextSid() { var m = 0; D.sections.forEach(function (s) { var n = parseInt(String(s.id).replace(/\D/g, ''), 10); if (n > m) m = n; }); return 's' + (m + 1); }
    function oid(q) { var used = (q.options || []).map(function (o) { return o.id; }); for (var i = 0; i < 26; i++) { var c = String.fromCharCode(97 + i); if (used.indexOf(c) < 0) return c; } return 'o' + Date.now(); }
    function mkQ(preset, text, dim, rev) {
      var P = PRESETS[preset], vals = P.o.map(function (x) { return x[1]; }); if (rev) vals.reverse();
      if (P.type === 'text') return { id: nextQid(), type: 'text', short: true, text: text || '', image_url: '', dimension: dim || (dims()[0] && dims()[0].key) || '', keys: [], options: [] };
      return { id: nextQid(), type: P.type, text: text || '', image_url: '', dimension: dim || (dims()[0] && dims()[0].key) || '', options: P.o.map(function (x, i) { return { id: String.fromCharCode(97 + i), label: x[0], image_url: '', score: vals[i], dimension: '' }; }) };
    }

    function render() {
      var tabs = [['info', 'Info Tes'], ['soal', 'Soal'], ['skoring', 'Skoring & Norma'], ['laporan', 'Template Laporan'], ['json', 'JSON']];
      main.innerHTML = '<p style="margin-bottom:10px"><a href="#/tes" class="small">&larr; Kembali ke Bank Tes</a></p><div class="ph"><div><h1>' + esc(T.name || 'Tes') + '</h1><p>' + esc(T.code || '') + ' &middot; ' + D.sections.reduce(function (n, s) { return n + s.questions.length; }, 0) + ' soal</p></div><div class="acts"><button class="btn btn-ghost" data-act="preview">' + I.eye + 'Pratinjau Laporan</button></div></div>' +
        '<div class="tabs">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div id="tabBody">' + body() + '</div>' +
        '<div class="sticky-save"><button class="btn" data-act="save">' + I.check + 'Simpan Tes</button><span class="dirty' + (dirty ? '' : ' hidden') + '" id="tdirty">Ada perubahan belum disimpan</span></div>';
    }
    function body() {
      if (tab === 'info') return '<div class="box"><div class="grid2"><div class="field"><label class="f">Nama tes</label><input class="inp" data-b="name" value="' + esc(T.name) + '"></div><div class="field"><label class="f">Kode singkat</label><input class="inp" data-b="code" value="' + esc(T.code || '') + '" placeholder="mis. RIASEC"></div></div>' +
        '<div class="field"><label class="f">Deskripsi (internal)</label><textarea class="inp" rows="2" data-b="description">' + esc(T.description || '') + '</textarea></div>' +
        '<div class="field"><label class="f">Petunjuk umum untuk klien</label><textarea class="inp" rows="4" data-b="definition.instructions">' + esc(D.instructions || '') + '</textarea></div>' +
        '<div class="field"><label class="f">Data diri yang diminta dari klien</label><div style="display:flex;flex-wrap:wrap;gap:12px">' + IDFIELDS.map(function (k) { return '<label class="check"><input type="checkbox" data-act="idf" data-k="' + k + '"' + ((D.identity_fields || []).indexOf(k) >= 0 ? ' checked' : '') + (k === 'nama' ? ' disabled checked' : '') + '> ' + esc(R.IDENT_LABEL[k] || k) + '</label>'; }).join('') + '</div></div>' +
        '<label class="check"><input type="checkbox" data-b="active" data-chk' + (T.active !== false ? ' checked' : '') + '> Tes aktif (bisa dipilih saat membuat sesi)</label></div>';
      if (tab === 'soal') return soalTab();
      if (tab === 'skoring') return skorTab();
      if (tab === 'laporan') return lapTab();
      if (tab === 'json') return '<div class="box"><p class="muted" style="margin-bottom:10px">Untuk pengguna mahir: seluruh isi tes dalam format JSON. Bisa disalin ke/dari file, lalu klik Terapkan.</p><textarea class="inp" id="jsonTa" rows="24" style="font-family:ui-monospace,Menlo,monospace;font-size:12.5px">' + esc(JSON.stringify(D, null, 2)) + '</textarea><div class="row-acts"><button class="btn" data-act="json">Terapkan JSON</button></div></div>';
      return '';
    }
    function soalTab() {
      var h = '<div class="row-acts" style="margin:0 0 12px"><button class="btn" data-act="import">Impor soal &amp; kunci (Excel / Word / PDF / gambar)</button></div><div class="alert help-ph" style="margin-bottom:12px"><b>Cepat isi kunci &amp; skor:</b> di tiap bagian ada tombol <b>Tempel kunci jawaban</b> — tempel daftar kunci dari Excel/manual (mis. <code>1 B</code>, <code>2 A,C</code> untuk 2 kunci, <code>3 A=2,B=1</code> skor bertingkat, <code>4 48|47</code> isian, <code>5 @GE</code> ubah dimensi).</div><p class="muted" style="margin-bottom:12px">Setiap pilihan jawaban punya <b>skor</b> dan masuk ke <b>dimensi</b> soal (atau dimensi pilihan itu sendiri, untuk soal pilih-dimensi seperti RIASEC paksa-pilih). Untuk soal benar-salah: jawaban benar skor 1, lainnya 0. Dimensi diatur di tab Skoring.</p>';
      D.sections.forEach(function (s, si) {
        var P = 'definition.sections.' + si + '.';
        h += '<div class="sec"><div class="sec-h"><div><label class="f">Judul bagian / subtes ' + (si + 1) + '</label><input class="inp" data-b="' + P + 'title" value="' + esc(s.title) + '"></div><div><label class="f">Waktu (menit, 0 = bebas)</label><input class="inp" type="number" min="0" data-num data-b="' + P + 'time_limit" value="' + esc(s.time_limit || 0) + '"></div>' +
          '<div class="row-acts" style="margin:0"><button class="btn btn-ghost btn-xs" data-act="sup" data-si="' + si + '" title="Naikkan">↑</button><button class="btn btn-ghost btn-xs" data-act="sdown" data-si="' + si + '" title="Turunkan">↓</button><button class="btn btn-danger btn-xs" data-act="sdel" data-si="' + si + '">Hapus bagian</button></div>' +
          '<div style="grid-column:1/-1"><label class="f">Petunjuk bagian ini</label><textarea class="inp" rows="2" data-b="' + P + 'instructions">' + esc(s.instructions || '') + '</textarea></div>' + exEditor(s, si, P) + '</div><div class="sec-b">';
        var shut = OPEN[s.id] === undefined ? s.questions.length > 30 : !OPEN[s.id];
        h += '<div class="row-acts" style="margin-top:0"><button class="btn btn-ghost btn-sm" data-act="ktog" data-si="' + si + '">' + (shut ? 'Tampilkan ' + s.questions.length + ' soal ▾' : 'Lipat soal ▴') + '</button><button class="btn btn-ghost btn-sm" data-act="kpaste" data-si="' + si + '">Tempel kunci jawaban…</button><button class="btn btn-ghost btn-sm" data-act="imgadd" data-si="' + si + '">+ Soal dari gambar / potong PDF</button><span class="small muted">' + s.questions.length + ' soal · ' + keyedCount(s) + ' sudah berkunci/berskor</span></div>';
        if (shut) { h += '<div class="row-acts"><button class="btn btn-sm" data-act="qadd" data-si="' + si + '">' + I.plus + 'Soal</button><button class="btn btn-ghost btn-sm" data-act="bulk" data-si="' + si + '">Tambah banyak soal sekaligus</button></div></div></div>'; return; }
        s.questions.forEach(function (q, qi) {
          var Q = P + 'questions.' + qi + '.', A = ' data-si="' + si + '" data-qi="' + qi + '"';
          h += '<div class="q"><div class="q-h"><span class="no">' + (qi + 1) + '</span><select class="inp" data-b="' + Q + 'type" data-rr>' + opt('single', 'Pilihan ganda (1 jawaban)', q.type) + opt('likert', 'Skala (Likert)', q.type) + opt('multi', 'Boleh pilih banyak', q.type) + opt('text', 'Isian (singkat / esai)', q.type) + opt('ranking', 'Urutkan / ranking (RMIB)', q.type) + opt('info', 'Halaman info / hafalan', q.type) + opt('kraepelin', 'Kraepelin (lajur angka)', q.type) + '</select>' +
            dimSel(Q + 'dimension', q.dimension, '— tanpa dimensi —', ' style="width:auto;padding:6px 10px;font-size:13px"') +
            '<span class="sp"><button class="btn btn-ghost btn-xs" data-act="qup"' + A + '>↑</button><button class="btn btn-ghost btn-xs" data-act="qdown"' + A + '>↓</button><button class="btn btn-ghost btn-xs" data-act="qdup"' + A + '>Duplikat</button><button class="btn btn-danger btn-xs" data-act="qdel"' + A + '>Hapus</button></span></div>' +
            '<textarea class="inp" rows="2" data-b="' + Q + 'text" placeholder="Teks soal / pernyataan">' + esc(q.text) + '</textarea>' +
            '<div class="row-acts"><label class="btn btn-ghost btn-xs" style="cursor:pointer">' + (q.image_url ? 'Ganti gambar' : '+ Gambar soal') + '<input type="file" accept="image/*" hidden data-img="' + Q + 'image_url"></label>' + (q.image_url ? '<button class="btn btn-danger btn-xs" data-act="imgdel" data-p="' + Q + 'image_url">Hapus gambar</button>' : '') + '</div>' +
            (q.image_url ? '<img class="qimg-prev" src="' + esc(q.image_url) + '" alt="">' : '');
          if (q.type === 'kraepelin') {
            var kc = q.config = q.config || { columns: 50, digits: 60, seconds: 15, seed: 12345 };
            h += '<div class="grid4" style="margin-top:8px"><div><label class="f">Jumlah lajur</label><input class="inp" type="number" min="1" max="80" data-num data-b="' + Q + 'config.columns" value="' + esc(kc.columns) + '"></div><div><label class="f">Angka per lajur</label><input class="inp" type="number" min="5" max="100" data-num data-b="' + Q + 'config.digits" value="' + esc(kc.digits) + '"></div><div><label class="f">Detik per lajur</label><input class="inp" type="number" min="5" max="120" data-num data-b="' + Q + 'config.seconds" value="' + esc(kc.seconds) + '"></div><div><label class="f">Seed angka</label><div style="display:flex;gap:6px"><input class="inp" type="number" data-num data-b="' + Q + 'config.seed" value="' + esc(kc.seed) + '"><button class="btn btn-ghost btn-xs" data-act="reseed"' + A + ' title="Acak ulang deret angka">Acak</button></div></div></div>' +
              '<div class="row-acts"><label class="check small"><input type="checkbox" data-act="kprac"' + A + (kc.practice !== false ? ' checked' : '') + '> Ada lajur latihan sebelum tes (tidak dinilai)</label>' + (kc.practice !== false ? '<label class="small">Lama latihan <input class="inp" style="width:70px;padding:4px 6px" type="number" min="5" max="120" data-num data-b="' + Q + 'config.practice_seconds" value="' + esc(kc.practice_seconds || 30) + '"> detik</label>' : '') + '<span class="small muted">Durasi tes: ' + Math.round((kc.columns || 50) * (kc.seconds || 15) / 60 * 10) / 10 + ' menit</span></div>' +
              '<p class="small muted" style="margin-top:6px">Dimensi yang otomatis terisi bila dibuat di tab Skoring: <code>PANKER</code> (kecepatan), <code>TIANKER</code> (jumlah salah), <code>JANKER</code> (rentang), <code>HANKER</code> (ketahanan), <code>TOTAL</code>. Contoh lajur 1: <span class="mono">' + R.kraepelinColumn(kc, 0).slice(0, 12).join(' ') + ' …</span></p>';
          } else if (q.type === 'text') {
            h += '<div class="row-acts"><label class="check small"><input type="checkbox" data-b="' + Q + 'short" data-chk' + (q.short ? ' checked' : '') + '> Jawaban singkat (1 baris)</label></div>' +
              '<label class="f" style="margin-top:6px">Kunci jawaban (satu per baris, <code>jawaban = skor</code>; kosongkan untuk esai yang dinilai manual)</label><textarea class="inp mono" rows="2" data-tkeys="' + Q + '" placeholder="48 = 2&#10;47 = 1">' + esc((q.keys || []).map(function (k) { return k.answer + ' = ' + (k.score == null ? 1 : k.score); }).join('\n')) + '</textarea>';
          } else if (q.type === 'info') {
            h += '<p class="small muted">Halaman ini hanya menampilkan teks/gambar (mis. materi hafalan IST). Tidak dinilai. Atur waktu di bagian agar halaman tertutup otomatis.</p>';
          } else {
            h += '<table class="ops"><tbody>' + (q.options || []).map(function (o, oi) {
              var O = Q + 'options.' + oi + '.';
              return '<tr><td style="width:26px;font-weight:700;color:var(--mid)">' + String.fromCharCode(65 + oi) + '</td><td><input class="inp" data-b="' + O + 'label" value="' + esc(o.label) + '" placeholder="Teks pilihan"></td>' +
                '<td class="sc"><input class="inp" type="number" step="any" data-num data-b="' + O + 'score" value="' + esc(o.score) + '" title="Skor"></td>' +
                '<td class="dm">' + dimSel(O + 'dimension', o.dimension, 'ikut soal') + '</td>' +
                '<td class="x"><label class="btn btn-ghost btn-xs icon-btn" style="cursor:pointer" title="Gambar pilihan">' + (o.image_url ? '🖼' : '+🖼') + '<input type="file" accept="image/*" hidden data-img="' + O + 'image_url"></label></td>' +
                '<td class="x"><button class="btn btn-danger btn-xs icon-btn" data-act="odel"' + A + ' data-oi="' + oi + '" title="Hapus pilihan">×</button></td></tr>';
            }).join('') + '</tbody></table><div class="row-acts"><button class="btn btn-ghost btn-xs" data-act="oadd"' + A + '>+ Pilihan</button>' +
              ((q.type === 'single' || q.type === 'multi') ? '<button class="btn btn-ghost btn-xs" data-act="key"' + A + '>Atur kunci jawaban…</button>' : '') +
              (q.type === 'multi' ? (q.pick ? '<span class="badge a">Peserta memilih ' + q.pick + ' jawaban</span>' : '') + '<label class="check small"><input type="checkbox" data-act="exact"' + A + (q.scoring === 'exact' ? ' checked' : '') + '> Nilai hanya jika semua kunci tepat</label>' + (q.scoring === 'exact' ? '<label class="small">Poin <input class="inp" style="width:64px;padding:4px 6px" type="number" step="any" data-num data-b="' + Q + 'points" value="' + esc(q.points || 1) + '"></label>' : '') : '') +
              '<button class="btn btn-ghost btn-xs" data-act="rev"' + A + ' title="Untuk butir unfavorable">Balik urutan skor</button></div>';
          }
          h += '</div>';
        });
        h += '<div class="row-acts"><button class="btn btn-sm" data-act="qadd" data-si="' + si + '">' + I.plus + 'Soal</button><button class="btn btn-ghost btn-sm" data-act="bulk" data-si="' + si + '">Tambah banyak soal sekaligus</button></div></div></div>';
      });
      return h + '<button class="btn btn-accent" data-act="sadd">' + I.plus + 'Tambah Bagian / Subtes</button>';
    }
    function exEditor(s, si, P) {
      var ex = s.examples || [], h = '<details class="exed" style="grid-column:1/-1"' + (ex.length || EXOPEN[s.id] ? ' open' : '') + ' data-exsec="' + esc(s.id) + '"><summary><b>Contoh soal</b> <span class="small muted">(opsional · ' + ex.length + ' contoh · tampil sebelum peserta mulai, tidak dinilai)</span></summary>';
      ex.forEach(function (e, j) {
        var E = P + 'examples.' + j + '.';
        h += '<div class="q" style="margin-top:8px"><div class="grid2"><div><label class="f">Teks contoh ' + (j + 1) + '</label><textarea class="inp" rows="2" data-b="' + E + 'text" placeholder="mis. 2, 4, 6, 8, … angka berikutnya?">' + esc(e.text || '') + '</textarea>' +
          '<div class="row-acts"><label class="btn btn-ghost btn-xs" style="cursor:pointer">' + (e.image_url ? 'Ganti gambar' : '+ Gambar contoh') + '<input type="file" accept="image/*" hidden data-img="' + E + 'image_url"></label>' + (e.image_url ? '<button class="btn btn-danger btn-xs" data-act="imgdel" data-p="' + E + 'image_url">Hapus gambar</button>' : '') + '<button class="btn btn-danger btn-xs" data-act="exdel" data-si="' + si + '" data-i="' + j + '">Hapus contoh</button></div>' + (e.image_url ? '<img class="qimg-prev" src="' + esc(e.image_url) + '" alt="">' : '') + '</div>' +
          '<div><div class="grid2"><div><label class="f">Jumlah pilihan (0 = tanpa tombol)</label><input class="inp" type="number" min="0" max="10" data-num data-b="' + E + 'n_opt" value="' + esc(e.n_opt || 0) + '"></div><div><label class="f">Jawaban benar</label><input class="inp" data-b="' + E + 'key" value="' + esc(e.key || '') + '" placeholder="mis. C atau 10"></div></div>' +
          '<label class="f" style="margin-top:6px">Pembahasan</label><textarea class="inp" rows="2" data-b="' + E + 'explain" placeholder="mis. Setiap angka bertambah 2, jadi jawabannya 10.">' + esc(e.explain || '') + '</textarea></div></div></div>';
      });
      return h + '<button class="btn btn-ghost btn-xs" data-act="exadd" data-si="' + si + '" style="margin-top:8px">+ Tambah contoh soal</button></details>';
    }
    function targetSel(path, val, star) {
      return '<select class="inp" data-b="' + path + '">' + (star ? opt('*', 'Semua dimensi (default)', val) : '') + opt('total', 'TOTAL (semua soal)', val) + dims().map(function (d) { return opt(d.key, d.key + ' — ' + d.name, val); }).join('') + '</select>';
    }
    function skorTab() {
      var S = 'definition.scoring.';
      var h = '<div class="box"><h2>Dimensi / Aspek / Subtes</h2><p class="small muted" style="margin-bottom:10px">Kode dipakai di soal. Deskripsi dan teks tambahan (mis. Job Match / Saran pengembangan) muncul di laporan.</p>';
      dims().forEach(function (d, i) {
        var P = S + 'dimensions.' + i + '.';
        h += '<div class="q"><div class="grid3"><div><label class="f">Kode</label><input class="inp" data-b="' + P + 'key" data-dimkey="' + i + '" data-old="' + esc(d.key) + '" value="' + esc(d.key) + '"></div><div><label class="f">Nama</label><input class="inp" data-b="' + P + 'name" value="' + esc(d.name) + '"></div><div><label class="f">Singkatan (untuk kode/huruf)</label><input class="inp" data-b="' + P + 'short" value="' + esc(d.short || '') + '"></div></div>' +
          '<div class="grid2" style="margin-top:8px"><div><label class="f">Deskripsi</label><textarea class="inp" rows="3" data-b="' + P + 'description">' + esc(d.description || '') + '</textarea></div><div><label class="f">Teks tambahan (Job Match / Saran)</label><textarea class="inp" rows="3" data-b="' + P + 'extra">' + esc(d.extra || '') + '</textarea></div></div>' +
          '<div class="row-acts"><button class="btn btn-danger btn-xs" data-act="ddel" data-i="' + i + '">Hapus dimensi</button></div></div>';
      });
      h += '<button class="btn btn-ghost btn-sm" data-act="dadd">' + I.plus + 'Dimensi</button>' +
        '<div class="grid2" style="margin-top:16px"><div class="field" style="max-width:260px"><label class="f">Pengali skor (mis. DASS-21 = 2)</label><input class="inp" type="number" step="any" data-num data-b="' + S + 'multiplier" value="' + esc(D.scoring.multiplier || 1) + '"></div>' +
        '<div class="field"><label class="f">Arah peringkat</label><label class="check"><input type="checkbox" data-act="asc"' + (D.scoring.order === 'asc' ? ' checked' : '') + '> Skor lebih <b>kecil</b> = peringkat lebih tinggi (mis. RMIB)</label></div></div></div>';
      if (D.scoring.knorms) {
        var KN = D.scoring.knorms, EDN = { smea: 'SMEA', stm: 'STM', smu: 'SMU', sm: 'Sarjana Muda', s: 'Sarjana' }, CUTH = { hi: ['Baik Sekali ≥', 'Baik ≥', 'Sedang ≥', 'Kurang ≥'], lo: ['Baik Sekali ≤', 'Baik ≤', 'Sedang ≤', 'Kurang ≤'] };
        h += '<div class="box"><h2>Norma Kraepelin per kelompok</h2><p class="small muted" style="margin-bottom:10px">' + esc(D.scoring.knorm_note || '') + ' Batas kategori: skor di luar batas terakhir = Kurang Sekali. Faktor ber-tanda ≥ (Panker, Hanker): makin besar makin baik; ber-tanda ≤ (Janker, Tianker): makin kecil makin baik.</p>';
        Object.keys(KN).forEach(function (k) {
          var dn = (dims().find(function (d) { return d.key === k; }) || {}).name || k;
          h += '<h3 class="ph3">' + esc(dn) + '</h3><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Kelompok</th>' + CUTH[KN[k].dir].map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>';
          KN[k].rows.forEach(function (r, ri) {
            var nm = (EDN[r.edu] || r.edu) + (r.jur ? ' ' + r.jur.toUpperCase() : '') + (r.sex ? (r.sex === 'L' ? ' — putra' : ' — putri') : '');
            h += '<tr><td><b>' + esc(nm) + '</b></td>' + r.cuts.map(function (c, ci) { return '<td><input class="inp" style="width:96px;padding:6px 8px" type="number" step="any" data-num data-b="' + S + 'knorms.' + k + '.rows.' + ri + '.cuts.' + ci + '" value="' + esc(c) + '"></td>'; }).join('') + '</tr>';
          });
          h += '</tbody></table></div>';
        });
        h += '</div>';
      }
      h += '<div class="box" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" data-act="nimp">Impor norma / kategori dari file (Excel, Word, PDF, foto)</button><span class="small muted">Atau isi manual di bawah. Hasil impor bisa disunting lagi.</span></div>';
      h += '<div class="box"><h2>Tabel Norma (opsional)</h2><p class="small muted" style="margin-bottom:10px">Mengubah skor menjadi skor standar (mis. IQ). Satu baris per nilai: <code>skor = skor standar</code>. Bisa tempel 2 kolom dari Excel. Nilai di antara baris memakai baris terdekat di bawahnya.</p>';
      D.scoring.norms.forEach(function (n, i) {
        var P = S + 'norms.' + i + '.';
        h += '<div class="q"><div class="grid3"><div><label class="f">Berlaku untuk</label>' + targetSel(P + 'target', n.target, true) + '</div><div><label class="f">Nama skor standar</label><input class="inp" data-b="' + P + 'name" value="' + esc(n.name || '') + '" placeholder="IQ / SW / Sten"></div><div style="display:flex;align-items:end"><button class="btn btn-danger btn-xs" data-act="ndel" data-i="' + i + '">Hapus norma</button></div></div>' +
          '<div class="grid3" style="margin-top:8px"><div><label class="f">Usia mulai (tahun, opsional)</label><input class="inp" type="number" min="0" data-numorblank data-b="' + P + 'age_min" value="' + esc(n.age_min != null ? n.age_min : '') + '" placeholder="mis. 13"></div><div><label class="f">Usia sampai (tahun, opsional)</label><input class="inp" type="number" min="0" data-numorblank data-b="' + P + 'age_max" value="' + esc(n.age_max != null ? n.age_max : '') + '" placeholder="mis. 15"></div><div class="small muted" style="display:flex;align-items:end">Buat beberapa norma untuk dimensi yang sama dengan rentang usia berbeda. Norma tanpa usia dipakai bila tidak ada yang cocok.</div></div>' +
          '<label class="f" style="margin-top:8px">Tabel</label><textarea class="inp" rows="6" data-norm="' + i + '" style="font-family:ui-monospace,Menlo,monospace">' + esc((n.table || []).map(function (r) { return r[0] + ' = ' + r[1]; }).join('\n')) + '</textarea></div>';
      });
      h += '<button class="btn btn-ghost btn-sm" data-act="nadd">' + I.plus + 'Norma</button></div>';
      h += '<div class="box"><h2>Kategori &amp; Interpretasi</h2><p class="small muted" style="margin-bottom:10px">Rentang kategori per dimensi. Nilai ≥ batas bawah masuk kategori tersebut (sampai batas bawah kategori berikutnya). Centang “perlu perhatian” untuk menandai hasil yang butuh tindak lanjut.</p>';
      D.scoring.categories.forEach(function (c, ci) {
        var P = S + 'categories.' + ci + '.';
        h += '<div class="q"><div class="grid3"><div><label class="f">Berlaku untuk</label>' + targetSel(P + 'target', c.target, true) + '</div><div><label class="f">Dasar kategori</label><select class="inp" data-b="' + P + 'basis">' + opt('score', 'Skor (setelah pengali)', c.basis) + opt('percent', 'Persentase dari skor maksimal', c.basis) + opt('standard', 'Skor standar (norma)', c.basis) + '</select></div><div style="display:flex;align-items:end"><button class="btn btn-danger btn-xs" data-act="cdel" data-i="' + ci + '">Hapus kelompok</button></div></div>' +
          '<table class="ops" style="margin-top:10px"><tbody><tr><td class="small muted">Batas bawah</td><td class="small muted">Label kategori</td><td class="small muted">Penjelasan (muncul di laporan)</td><td></td><td></td></tr>' + (c.ranges || []).map(function (r, ri) {
            var Q = P + 'ranges.' + ri + '.';
            return '<tr><td class="sc"><input class="inp" type="number" step="any" data-num data-b="' + Q + 'min" value="' + esc(r.min) + '"></td><td style="width:170px"><input class="inp" data-b="' + Q + 'label" value="' + esc(r.label) + '"></td><td><textarea class="inp" rows="1" style="min-height:38px" data-b="' + Q + 'explanation">' + esc(r.explanation || '') + '</textarea></td>' +
              '<td style="width:118px"><label class="check small"><input type="checkbox" data-b="' + Q + 'flag" data-chk' + (r.flag ? ' checked' : '') + '> perlu perhatian</label></td><td class="x"><button class="btn btn-danger btn-xs icon-btn" data-act="rdel" data-i="' + ci + '" data-ri="' + ri + '">×</button></td></tr>';
          }).join('') + '</tbody></table><button class="btn btn-ghost btn-xs" data-act="radd" data-i="' + ci + '" style="margin-top:6px">+ Rentang</button></div>';
      });
      return h + '<button class="btn btn-ghost btn-sm" data-act="cadd">' + I.plus + 'Kelompok kategori</button></div>';
    }
    function lapTab() {
      var P = 'definition.report.';
      var h = '<div class="box"><div class="field"><label class="f">Judul laporan</label><input class="inp" data-b="' + P + 'title" value="' + esc(D.report.title || '') + '"></div>' +
        '<div class="alert help-ph"><b>Kode isian untuk blok Teks:</b> <code>{nama}</code> nama klien · <code>{tes}</code> nama tes · <code>{top1}</code> <code>{top2}</code> <code>{top3}</code> dimensi skor tertinggi · <code>{kode}</code> singkatan 3 teratas (mis. ASI) · <code>{riasec_konsistensi}</code> <code>{riasec_deskripsi}</code> <code>{riasec_profesi}</code> <code>{riasec_onet}</code> <code>{riasec_kode2}</code> <code>{riasec_nama1}</code> <code>{riasec_nama2}</code> <code>{riasec_deskripsi1}</code> <code>{riasec_deskripsi2}</code> <code>{riasec_konsistensi_arti}</code> <code>{riasec_nama3}</code> (khusus tes Holland RIASEC) · <code>{extra_top3}</code> teks tambahan 3 teratas · <code>{skor:KODE}</code> <code>{kategori:KODE}</code> <code>{standar:KODE}</code> <code>{persen:KODE}</code> <code>{benar:KODE}</code> <code>{salah:KODE}</code> (KODE = kode dimensi atau <code>total</code>)</div></div>';
      D.report.blocks.forEach(function (b, i) {
        var B = P + 'blocks.' + i + '.', A = ' data-i="' + i + '"';
        h += '<div class="box"><h2><span class="badge">' + esc(BLOCKS[b.type] || b.type) + '</span><span class="sp"></span><button class="btn btn-ghost btn-xs" data-act="bup"' + A + '>↑</button><button class="btn btn-ghost btn-xs" data-act="bdown"' + A + '>↓</button><button class="btn btn-danger btn-xs" data-act="bdel"' + A + '>Hapus</button></h2>';
        if (b.type !== 'identity' && b.type !== 'signature') h += '<div class="field"><label class="f">Judul blok</label><input class="inp" data-b="' + B + 'title" value="' + esc(b.title || '') + '"></div>';
        if (b.type === 'identity') h += '<div style="display:flex;flex-wrap:wrap;gap:12px">' + ['nama', 'tanggal_lahir', 'usia', 'jenis_kelamin', 'pendidikan', 'instansi', 'pekerjaan', 'kota', 'no_hp', 'email', 'tanggal_pemeriksaan', 'no_laporan'].map(function (k) { return '<label class="check"><input type="checkbox" data-act="bf" data-i="' + i + '" data-k="' + k + '"' + ((b.fields || []).indexOf(k) >= 0 ? ' checked' : '') + '> ' + esc(R.IDENT_LABEL[k] || k) + '</label>'; }).join('') + '</div>';
        if (b.type === 'headline') h += '<div class="grid3"><div><label class="f">Sumber skor</label>' + targetSel(B + 'target', b.target || 'total', false) + '</div><div><label class="f">Tampilkan</label><select class="inp" data-b="' + B + 'show">' + opt('standard', 'Skor standar (norma)', b.show) + opt('score', 'Skor', b.show) + '</select></div><div><label class="f">Keterangan skala</label><input class="inp" data-b="' + B + 'scale_label" value="' + esc(b.scale_label || '') + '" placeholder="(SKALA CFIT)"></div></div>';
        if (b.type === 'psychogram') h += '<div class="field"><label class="f">Keterangan singkatan</label><textarea class="inp" rows="2" data-b="' + B + 'legend">' + esc(b.legend || '') + '</textarea></div><p class="small muted">Kolom skala diambil dari label kategori dimensi (tab Skoring).</p>';
        if (b.type === 'ranking') h += '<div class="grid3"><div><label class="f">Label teks tambahan</label><input class="inp" data-b="' + B + 'extra_label" value="' + esc(b.extra_label || '') + '" placeholder="Job Match"></div><div><label class="f">Tampilkan kode huruf teratas</label><input class="inp" type="number" min="0" max="9" data-num data-b="' + B + 'top_code" value="' + esc(b.top_code || 0) + '"></div><div><label class="f">Batasi jumlah (0 = semua)</label><input class="inp" type="number" min="0" data-num data-b="' + B + 'limit" value="' + esc(b.limit || 0) + '"></div></div>';
        if (b.type === 'scores') h += '<label class="check"><input type="checkbox" data-b="' + B + 'show_explanation" data-chk' + (b.show_explanation !== false ? ' checked' : '') + '> Tampilkan penjelasan kategori</label> <label class="check"><input type="checkbox" data-b="' + B + 'show_correct" data-chk' + (b.show_correct ? ' checked' : '') + '> Tampilkan jumlah <b>benar &amp; salah</b> per subtes + total (untuk tes inteligensi/kemampuan)</label>';
        if (b.type === 'text') h += '<div class="field"><label class="f">Isi (boleh memakai kode isian)</label><textarea class="inp" rows="4" data-b="' + B + 'body">' + esc(b.body || '') + '</textarea></div><label class="check"><input type="checkbox" data-act="bnote" data-i="' + i + '"' + (b.style === 'note' ? ' checked' : '') + '> Tampilkan sebagai kotak catatan</label>';
        if (b.type === 'kraepelin_chart') h += '<div class="field"><label class="f">Catatan di bawah grafik</label><input class="inp" data-b="' + B + 'note" value="' + esc(b.note || '') + '" placeholder="Garis biru: jumlah dikerjakan per lajur; garis merah: jumlah salah."></div>';
        if (b.type === 'signature') h += '<p class="small muted">Nama, nomor izin, dan kota diambil otomatis dari psikolog penanggung jawab sesi.</p>';
        h += '</div>';
      });
      return h + '<div class="box" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><select class="inp" id="newBlk" style="max-width:280px">' + Object.keys(BLOCKS).map(function (k) { return opt(k, BLOCKS[k]); }).join('') + '</select><button class="btn btn-ghost btn-sm" data-act="badd">' + I.plus + 'Tambah blok</button></div>';
    }

    render();
    main.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; render(); return; }
      var b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT' && b.type !== 'checkbox') return;
      act(b.dataset.act, b);
    });
    main.addEventListener('toggle', function (e) { var d = e.target; if (d.dataset && d.dataset.exsec) EXOPEN[d.dataset.exsec] = d.open; }, true);
    main.addEventListener('input', function (e) {
      var el = e.target;
      if (el.dataset.tkeys) { var qq = getPath(T, el.dataset.tkeys.replace(/\.$/, '')); qq.keys = el.value.split(/\n/).map(function (l) { var i = l.lastIndexOf('='); var a2 = (i > 0 ? l.slice(0, i) : l).trim(), sc2 = i > 0 ? Number(l.slice(i + 1)) : 1; return a2 ? { answer: a2, score: isFinite(sc2) ? sc2 : 1 } : null; }).filter(Boolean); return mark(); }
      if (el.dataset.norm !== undefined) {
        D.scoring.norms[+el.dataset.norm].table = el.value.split(/\n/).map(function (l) { var m = l.trim().split(/\s*[=;,\t]\s*|\s+/); return m.length >= 2 && m[0] !== '' && isFinite(m[0]) && isFinite(m[1]) ? [Number(m[0]), Number(m[1])] : null; }).filter(Boolean);
        return mark();
      }
      if (!el.dataset.b || el.dataset.chk !== undefined) return;
      var v = el.dataset.num !== undefined ? (el.value === '' ? 0 : Number(el.value)) : el.dataset.numorblank !== undefined ? (el.value === '' ? '' : Number(el.value)) : el.value;
      setPath(T, el.dataset.b, v); mark();
      if (el.dataset.b === 'name') { var h1 = main.querySelector('.ph h1'); if (h1) h1.textContent = v; }
    });
    main.addEventListener('change', async function (e) {
      var el = e.target;
      if (el.dataset.chk !== undefined && el.dataset.b) { setPath(T, el.dataset.b, el.checked); mark(); return; }
      if (el.dataset.dimkey !== undefined) {
        var old = el.dataset.old, nw = el.value.trim();
        if (old && nw && old !== nw) {
          D.sections.forEach(function (s) { s.questions.forEach(function (q) { if (q.dimension === old) q.dimension = nw; (q.options || []).forEach(function (o) { if (o.dimension === old) o.dimension = nw; }); }); });
          D.scoring.norms.concat(D.scoring.categories).forEach(function (x) { if (x.target === old) x.target = nw; });
          D.report.blocks.forEach(function (bk) { if (bk.target === old) bk.target = nw; });
          el.dataset.old = nw; toast('Kode dimensi diperbarui di semua soal');
        }
        return;
      }
      if (el.dataset.rr !== undefined) { mark(); render(); return; }
      if (el.dataset.img) {
        var f = el.files[0]; if (!f) return;
        try { toast('Mengunggah gambar…'); var url = await api.uploadImage(f); setPath(T, el.dataset.img, url); mark(); render(); toast('Gambar ditambahkan'); }
        catch (err) { fail(err); }
      }
    });

    function swap(arr, i, j) { if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    async function act(a, b) {
      var si = +b.dataset.si, qi = +b.dataset.qi, i = +b.dataset.i, sec = D.sections[si], q = sec && sec.questions[qi];
      switch (a) {
        case 'save': return save();
        case 'preview': return preview();
        case 'idf': { var k = b.dataset.k, L = D.identity_fields = D.identity_fields || []; if (b.checked && L.indexOf(k) < 0) L.push(k); if (!b.checked) D.identity_fields = L.filter(function (x) { return x !== k; }); mark(); return; }
        case 'json': try { var j = JSON.parse(document.getElementById('jsonTa').value); if (!j.sections) throw new Error('JSON harus memiliki "sections".'); T.definition = D = j; ['dimensions', 'norms', 'categories'].forEach(function (k2) { D.scoring = D.scoring || {}; D.scoring[k2] = D.scoring[k2] || []; }); D.report = D.report || { blocks: [] }; mark(); toast('JSON diterapkan'); render(); } catch (err) { toast('JSON tidak valid: ' + err.message); } return;
        case 'sadd': D.sections.push({ id: nextSid(), title: 'Bagian ' + (D.sections.length + 1), instructions: '', time_limit: 0, questions: [] }); break;
        case 'sdel': if (sec.questions.length && !confirm('Hapus bagian beserta ' + sec.questions.length + ' soalnya?')) return; D.sections.splice(si, 1); break;
        case 'sup': swap(D.sections, si, si - 1); break;
        case 'sdown': swap(D.sections, si, si + 1); break;
        case 'qadd': {
          var last = sec.questions[sec.questions.length - 1], nq;
          if (last) { nq = clone(last); nq.id = nextQid(); nq.text = ''; nq.image_url = ''; (nq.options || []).forEach(function (o) { o.image_url = ''; if (last.type === 'single' && !last.options.some(function (x) { return x.label; })) o.label = ''; }); }
          else nq = mkQ('likert4');
          sec.questions.push(nq); break;
        }
        case 'qdel': if (!confirm('Hapus soal ' + (qi + 1) + '?')) return; sec.questions.splice(qi, 1); break;
        case 'qup': swap(sec.questions, qi, qi - 1); break;
        case 'qdown': swap(sec.questions, qi, qi + 1); break;
        case 'qdup': { var c = clone(q); c.id = nextQid(); sec.questions.splice(qi + 1, 0, c); break; }
        case 'oadd': q.options = q.options || []; q.options.push({ id: oid(q), label: '', image_url: '', score: 0, dimension: '' }); break;
        case 'odel': q.options.splice(+b.dataset.oi, 1); break;
        case 'rev': { var vals = q.options.map(function (o) { return o.score; }).reverse(); q.options.forEach(function (o, k3) { o.score = vals[k3]; }); toast('Urutan skor dibalik'); break; }
        case 'key': {
          var m = modal('<h3>Kunci jawaban soal ' + (qi + 1) + '</h3><p class="muted" style="margin-bottom:12px">Centang jawaban yang benar — boleh <b>1, 2, atau 3 kunci</b>. Jawaban benar diberi poin di bawah, lainnya 0.</p>' + q.options.map(function (o, k4) { return '<label class="check" style="margin-bottom:8px"><input type="checkbox" name="kk" value="' + k4 + '"' + (+o.score > 0 ? ' checked' : '') + '> ' + String.fromCharCode(65 + k4) + '. ' + esc(o.label || '(gambar)') + '</label>'; }).join('') + '<div class="field" style="max-width:160px"><label class="f">Poin jawaban benar</label><input class="inp" id="kpt" type="number" step="any" value="' + (Math.max.apply(null, q.options.map(function (o) { return +o.score || 0; }).concat([0])) || 1) + '"></div><div class="ft"><button class="btn btn-ghost" data-close>Batal</button><button class="btn" id="kok">Simpan</button></div>');
          m.el.querySelector('#kok').onclick = function () { var on = [].map.call(m.el.querySelectorAll('input[name=kk]:checked'), function (x) { return +x.value; }), pt = +m.el.querySelector('#kpt').value || 1; if (!on.length) return toast('Pilih minimal satu kunci.'); q.options.forEach(function (o, k5) { o.score = on.indexOf(k5) >= 0 ? pt : 0; }); normKeys(q); m.close(); mark(); render(); if (on.length > 1) toast('Soal ini sekarang meminta peserta memilih ' + on.length + ' jawaban.'); };
          return;
        }
        case 'imgdel': setPath(T, b.dataset.p, ''); break;
        case 'asc': if (b.checked) D.scoring.order = 'asc'; else delete D.scoring.order; mark(); return;
        case 'kprac': q.config.practice = b.checked; mark(); render(); return;
        case 'reseed': q.config.seed = Math.floor(Math.random() * 900000) + 100000; break;
        case 'exact': if (b.checked) { q.scoring = 'exact'; q.points = q.points || 1; } else { delete q.scoring; } mark(); render(); return;
        case 'ktog': { var sid = sec.id, cur = OPEN[sid] === undefined ? !(sec.questions.length > 30) : OPEN[sid]; OPEN[sid] = !cur; render(); return; }
        case 'kpaste': return keyPaste(si);
        case 'nimp': return normImportModal({ D: D, done: function (msg) { mark(); render(); toast(msg + '. Jangan lupa Simpan Tes.'); } });
        case 'exadd': sec.examples = sec.examples || []; sec.examples.push({ text: '', image_url: '', n_opt: 0, key: '', explain: '' }); EXOPEN[sec.id] = true; break;
        case 'exdel': if (!confirm('Hapus contoh ' + (i + 1) + '?')) return; sec.examples.splice(i, 1); break;
        case 'imgadd': return importModal({ D: D, nextQid: nextQid, nextSid: nextSid, tab: 'gambar', sec: si, autoCrop: true, done: function (r) { OPEN[sec.id] = true; mark(); render(); toast(r.added + ' gambar dimasukkan. Jangan lupa Simpan Tes.'); } });
        case 'import': return importModal({ D: D, nextQid: nextQid, nextSid: nextSid, done: function (r) { OPEN = {}; mark(); render(); toast(r.added + (r.images ? ' gambar' : ' soal') + ' dimasukkan' + (r.bad && r.bad.length ? ' — ' + r.bad.length + ' kunci perlu dicek: ' + r.bad.slice(0, 3).join(', ') : '') + '. Jangan lupa Simpan Tes.'); } });
        case 'bulk': return bulk(si);
        case 'dadd': { var n = dims().length + 1, key = 'D' + n; while (dims().some(function (d) { return d.key === key; })) key = 'D' + (++n); dims().push({ key: key, name: 'Dimensi ' + n, short: key, description: '', extra: '' }); break; }
        case 'ddel': if (!confirm('Hapus dimensi ' + dims()[i].key + '? Soal yang memakai dimensi ini perlu diubah.')) return; dims().splice(i, 1); break;
        case 'nadd': D.scoring.norms.push({ target: 'total', name: 'Skor standar', table: [] }); break;
        case 'ndel': D.scoring.norms.splice(i, 1); break;
        case 'cadd': D.scoring.categories.push({ target: '*', basis: 'score', ranges: [{ min: 0, label: 'Rendah', explanation: '' }, { min: 10, label: 'Tinggi', explanation: '' }] }); break;
        case 'cdel': D.scoring.categories.splice(i, 1); break;
        case 'radd': D.scoring.categories[i].ranges.push({ min: 0, label: '', explanation: '' }); break;
        case 'rdel': D.scoring.categories[i].ranges.splice(+b.dataset.ri, 1); break;
        case 'badd': { var t = document.getElementById('newBlk').value, nb = { type: t, title: '' }; if (t === 'identity') nb.fields = ['nama', 'tanggal_lahir', 'usia', 'jenis_kelamin', 'tanggal_pemeriksaan', 'no_laporan']; if (t === 'headline') { nb.target = 'total'; nb.show = 'standard'; } if (t === 'text') nb.body = ''; D.report.blocks.push(nb); break; }
        case 'bdel': D.report.blocks.splice(i, 1); break;
        case 'bup': swap(D.report.blocks, i, i - 1); break;
        case 'bdown': swap(D.report.blocks, i, i + 1); break;
        case 'bf': { var bk = D.report.blocks[i], F = bk.fields = bk.fields || []; if (b.checked) F.push(b.dataset.k); else bk.fields = F.filter(function (x) { return x !== b.dataset.k; }); mark(); return; }
        case 'bnote': D.report.blocks[i].style = b.checked ? 'note' : ''; mark(); return;
        default: return;
      }
      mark(); render();
    }
    function bulk(si) {
      var m = modal('<h3>Tambah banyak soal</h3><p class="muted" style="margin-bottom:12px">Tempel daftar soal, <b>satu soal per baris</b>. Awali baris dengan <code>(R)</code> untuk butir unfavorable (skor dibalik).</p>' +
        '<div class="field"><textarea class="inp" id="bt" rows="10" placeholder="Saya senang membaca buku\nSaya mudah bergaul\n(R) Saya mudah cemas"></textarea></div>' +
        '<div class="grid2"><div class="field"><label class="f">Format jawaban</label><select class="inp" id="bp">' + opt('likert4', 'Skala 1–4 (Sangat tidak sesuai … Sangat sesuai)') + opt('likert5', 'Skala 1–5 (Sangat tidak setuju … Sangat setuju)') + opt('dass', 'Skala 0–3 (format DASS)') + opt('yesno', 'Ya (1) / Tidak (0)') + opt('suka', 'Suka (1) / Tidak suka (0)') + opt('mc4', 'Pilihan ganda A–D (atur teks & kunci setelahnya)') + opt('mc5', 'Pilihan ganda A–E') + opt('mc6', 'Pilihan ganda A–F') + opt('blank5', 'Pilihan A–E tanpa kunci (isi kunci via Tempel kunci)') + opt('pair', 'Paksa-pilih 2 pernyataan (PAPI/EPPS)') + opt('short', 'Isian singkat (isi kunci via Tempel kunci)') + '</select></div>' +
        '<div class="field"><label class="f">Atau buat soal kosong bernomor</label><input class="inp" id="bn" type="number" min="0" max="500" placeholder="mis. 40 → membuat Soal 1–40 tanpa teks"></div>' +
        '<div class="field"><label class="f">Dimensi</label>' + '<select class="inp" id="bd">' + dims().map(function (d) { return opt(d.key, d.key + ' — ' + d.name); }).join('') + '</select></div></div>' +
        '<div class="ft"><button class="btn btn-ghost" data-close>Batal</button><button class="btn" id="bok">Tambahkan</button></div>', true);
      m.el.querySelector('#bok').onclick = function () {
        var lines = m.el.querySelector('#bt').value.split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
        var p = m.el.querySelector('#bp').value, d = m.el.querySelector('#bd').value, bn = +m.el.querySelector('#bn').value || 0;
        if (!lines.length && bn) { var st = D.sections[si].questions.length; for (var k6 = 1; k6 <= bn; k6++) lines.push('Soal ' + (st + k6)); }
        lines.forEach(function (l) {
          var rev = /^\(R\)\s*/i.test(l); l = l.replace(/^\(R\)\s*/i, '');
          if (p === 'pair') { var pr = l.split(/\s*(?:\||\t)\s*/), nq = mkQ('pair', 'Pilih pernyataan yang paling menggambarkan diri Anda', d); nq.options[0].label = pr[0] || 'Pernyataan A'; nq.options[1].label = pr[1] || 'Pernyataan B'; nq.options.forEach(function (o) { o.dimension = d; }); D.sections[si].questions.push(nq); return; }
          D.sections[si].questions.push(mkQ(p, l, d, rev));
        });
        m.close(); mark(); render(); toast(lines.length + ' soal ditambahkan');
      };
    }
    function validate() {
      var errs = [], ids = {};
      if (!String(T.name || '').trim()) errs.push('Nama tes belum diisi.');
      if (!D.sections.length) errs.push('Tes belum memiliki bagian.');
      D.sections.forEach(function (s, si) {
        s.questions.forEach(function (q, qi) {
          if (ids[q.id]) q.id = nextQid(); ids[q.id] = 1;
          var where = 'Bagian ' + (si + 1) + ' soal ' + (qi + 1);
          if (!String(q.text || '').trim() && !q.image_url && q.type !== 'kraepelin') errs.push(where + ': teks soal kosong.');
          if (['single', 'likert', 'multi', 'ranking'].indexOf(q.type) >= 0 && (!q.options || q.options.length < 2)) errs.push(where + ': minimal 2 pilihan jawaban.');
        });
      });
      var keys = dims().map(function (d) { return d.key; });
      if (new Set(keys).size !== keys.length) errs.push('Ada kode dimensi yang sama.');
      return errs;
    }
    async function save() {
      normAll(D);
      var errs = validate();
      if (errs.length) { modal('<h3>Periksa kembali</h3><ul>' + errs.slice(0, 12).map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + (errs.length > 12 ? '<li>… dan ' + (errs.length - 12) + ' lainnya</li>' : '') + '</ul><div class="ft"><button class="btn" data-close>Mengerti</button></div>'); return; }
      try {
        var r = await api.saveTest(T); dirty = false; ST.tests = null; toast('Tes tersimpan');
        if (id === 'baru') { guard = null; location.hash = '#/tes/' + r.id; return; }
        T = r; D = T.definition; render();
      } catch (err) { fail(err); }
    }
    function preview() {
      var ans = {};
      D.sections.forEach(function (s) { s.questions.forEach(function (q) {
        if (q.type === 'kraepelin') { var cf = q.config || {}, cols = []; for (var c = 0; c < (+cf.columns || 50); c++) { var dg = R.kraepelinColumn(cf, c), n = 10 + Math.floor(Math.random() * 8) + Math.round(c / 10), t = ''; for (var k = 0; k < n && k < dg.length - 1; k++) t += Math.random() < .03 ? (dg[k] + dg[k + 1] + 1) % 10 : (dg[k] + dg[k + 1]) % 10; cols.push(t); } ans[q.id] = cols; return; }
        if (q.type === 'text') { if ((q.keys || []).length && Math.random() > .3) ans[q.id] = q.keys[0].answer; return; }
        if (q.type === 'ranking') { ans[q.id] = (q.options || []).map(function (x) { return x.id; }).sort(function () { return Math.random() - .5; }); return; }
        var o = q.options || []; if (!o.length) return; if (q.type === 'multi') ans[q.id] = o.filter(function () { return Math.random() > .5; }).map(function (x) { return x.id; }); else ans[q.id] = o[Math.floor(Math.random() * o.length)].id; }); });
      var psy = (ST.psys || [])[0] || { name: 'Nama Psikolog, S.Psi., Psikolog', license: 'SIPP/SILP', city: 'Kota' };
      var doc = R.buildReport(T, { client_name: 'Contoh Klien', identity: { nama: 'Contoh Klien', tanggal_lahir: '2008-03-14', jenis_kelamin: 'Perempuan', pendidikan: 'Kelas 12', instansi: 'SMA Contoh', kota: 'Surakarta' }, submitted_at: new Date().toISOString() }, ans, psy);
      modal('<h3>Pratinjau laporan (jawaban acak)</h3><div style="background:#EEF0F6;border-radius:14px;padding:12px">' + R.render(doc, { logo: LOGO, org: C.ORG_NAME, web: C.WEBSITE_URL }) + '</div><div class="ft"><button class="btn" data-close>Tutup</button></div>', true);
    }
    (async function () { try { await refs(); } catch (e) {} })();
  }

  /* ============================================================ PSIKOLOG */
  async function viewPsy() {
    var main = shell('psikolog', '<div style="text-align:center;padding:60px"><span class="spinner"></span></div>');
    await refs(true);
    main.innerHTML = '<div class="ph"><div><h1>Psikolog</h1><p>Data psikolog penanggung jawab untuk tanda tangan laporan.</p></div><div class="acts"><button class="btn" data-p="new">' + I.plus + 'Tambah Psikolog</button></div></div>' +
      '<div class="box"><table class="tbl resp"><thead><tr><th>Nama</th><th>No. izin (SIPP/SILP)</th><th>Kota</th><th>Status</th><th></th></tr></thead><tbody>' +
      ST.psys.map(function (p) { return '<tr><td><b>' + esc(p.name) + '</b></td><td class="mono" style="font-weight:600">' + esc(p.license || '-') + '</td><td>' + esc(p.city || '-') + '</td><td>' + (p.active !== false ? '<span class="badge a">Aktif</span>' : '<span class="badge n">Nonaktif</span>') + '</td><td style="text-align:right"><button class="btn btn-ghost btn-xs" data-p="' + p.id + '">Edit</button></td></tr>'; }).join('') +
      '</tbody></table>' + (ST.psys.length ? '' : '<div class="empty">Belum ada data psikolog.</div>') + '<p class="small muted" style="margin-top:12px">Akun login dashboard dibuat terpisah di Supabase → Authentication, lalu didaftarkan sebagai admin (lihat Panduan).</p></div>';
    main.onclick = function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return;
      var p = b.dataset.p === 'new' ? { name: '', license: '', city: '', active: true } : clone(ST.psys.find(function (x) { return x.id === b.dataset.p; }));
      var m = modal('<h3>' + (p.id ? 'Edit' : 'Tambah') + ' Psikolog</h3><form id="pf"><div class="field"><label class="f">Nama lengkap &amp; gelar</label><input class="inp" id="p1" value="' + esc(p.name) + '" required placeholder="Nama, S.Psi., M.Psi., Psikolog"></div>' +
        '<div class="grid2"><div class="field"><label class="f">No. izin (SIPP/SILP)</label><input class="inp" id="p2" value="' + esc(p.license || '') + '"></div><div class="field"><label class="f">Kota (untuk tanda tangan)</label><input class="inp" id="p3" value="' + esc(p.city || '') + '"></div></div>' +
        '<label class="check"><input type="checkbox" id="p4"' + (p.active !== false ? ' checked' : '') + '> Aktif</label><div class="ft">' + (p.id ? '<button type="button" class="btn btn-danger" id="pdel">Hapus</button><span style="flex:1"></span>' : '') + '<button type="button" class="btn btn-ghost" data-close>Batal</button><button class="btn">Simpan</button></div></form>');
      m.el.querySelector('#pf').onsubmit = async function (ev) {
        ev.preventDefault(); p.name = m.el.querySelector('#p1').value.trim(); p.license = m.el.querySelector('#p2').value.trim(); p.city = m.el.querySelector('#p3').value.trim(); p.active = m.el.querySelector('#p4').checked;
        try { await api.savePsychologist(p); m.close(); toast('Tersimpan'); viewPsy(); } catch (err) { fail(err); }
      };
      var d = m.el.querySelector('#pdel');
      if (d) d.onclick = async function () { if (!confirm('Hapus psikolog ini?')) return; try { await api.deletePsychologist(p.id); m.close(); viewPsy(); } catch (err) { fail(err); } };
    };
  }

  /* ============================================================ PANDUAN */
  function viewGuide() {
    var main = shell('panduan', '');
    main.innerHTML = '<div class="ph"><div><h1>Panduan</h1><p>Alur kerja portal asesmen ACEA.</p></div></div>' +
      '<div class="box"><h2>Alur kerja</h2><ol style="margin:0;padding-left:20px;line-height:1.9">' +
      '<li><b>Siapkan tes</b> di Bank Tes: soal, dimensi, skor tiap pilihan, norma, kategori, dan template laporan. Gunakan <b>Pratinjau Laporan</b> untuk mengecek tampilan.</li>' +
      '<li><b>Buat sesi</b> di Sesi &amp; Token → isi data klien → token dibuat otomatis → kirim via WhatsApp/Email.</li>' +
      '<li>Klien membuka portal, memasukkan token, mengisi data diri &amp; persetujuan, lalu mengerjakan tes. Jawaban tersimpan otomatis.</li>' +
      '<li>Setelah klien selesai, status menjadi <b>Perlu ditinjau</b>. Buka sesi → lihat skor → <b>Susun Draf Laporan</b> → sunting teks bila perlu.</li>' +
      '<li>Klik <b>Setujui &amp; Rilis</b> → nomor laporan dibuat otomatis → klik <b>Kirim via WhatsApp/Email</b>. Klien membuka link dan mengunduh PDF. Klien tidak dapat mengubah laporan.</li></ol></div>' +
      '<div class="box"><h2>Tips skoring</h2><ul style="margin:0;padding-left:20px;line-height:1.8"><li><b>Benar-salah</b>: jawaban benar skor 1, lainnya 0 (tombol “Atur kunci jawaban”).</li><li><b>Likert unfavorable</b>: klik “Balik urutan skor” pada soal tersebut.</li><li><b>Pilih-dimensi</b> (mis. RIASEC paksa-pilih): atur kolom dimensi pada tiap pilihan.</li><li><b>Norma</b>: tempel tabel skor mentah → skor standar dari manual tes.</li><li>Kategori dengan centang <b>perlu perhatian</b> akan memunculkan peringatan merah di halaman sesi.</li></ul></div>' +
      '<div class="box"><h2>Template tes baru (v4)</h2><p style="margin-bottom:8px">Bank Tes berisi template <b>Kraepelin</b> (siap pakai), <b>IST, CFIT 2A/2B/3A/3B, TIKI, PAPI Kostick, EPPS, 16PF, RMIB</b>. Template selain Kraepelin masih <b>nonaktif</b> dan berisi soal kosong — isi dari manual resmi ACEA, lalu centang “Tes aktif”.</p><ol style="margin:0;padding-left:20px;line-height:1.9">' +
        '<li><b>Isi soal</b>: ketik teks atau unggah gambar soal/pilihan (CFIT, IST FA/WU).</li>' +
        '<li><b>Isi kunci</b>: di tiap bagian klik <b>Tempel kunci jawaban…</b> → tempel daftar seperti <code>1 B</code>, <code>2 A,C</code> (2 kunci), <code>3 A=2,B=1</code>, <code>4 48|47</code> (isian), <code>5 A:G B:E</code> (PAPI/EPPS).</li>' +
        '<li><b>Isi norma</b> di tab Skoring: tempel 2 kolom (skor mentah → skor standar). Bisa dibuat per rentang usia.</li>' +
        '<li>Cek dengan <b>Pratinjau Laporan</b>, lalu aktifkan tes.</li></ol></div>' +
      '<div class="box"><h2>Panel Skoring &amp; tes kertas</h2><ul style="margin:0;padding-left:20px;line-height:1.8"><li>Di halaman sesi ada <b>Panel Skoring</b>: koreksi skor dimensi, nilai jawaban isian, atau isi hasil Kraepelin kertas (per lajur: <code>dikerjakan, salah</code>). Setelah itu klik <b>Susun Ulang dari Skor</b>.</li><li>Tes yang dikerjakan di kertas: menu <b>Skoring</b> → pilih tes → ketik huruf jawaban per soal (kursor pindah otomatis) atau skor mentah per aspek. Hasil, norma, kategori, dan grafik Kraepelin muncul langsung; klik <b>Simpan sebagai Sesi</b> untuk membuat laporan.</li><li>Membuat soal lebih cepat: Bank Tes → <b>Impor dari Excel / Word / PDF</b>, atau di editor tab Soal → <b>Impor soal &amp; kunci</b> (termasuk unggah banyak gambar dan memotong soal dari PDF/scan).</li><li>Daftar sesi: filter tes/kelompok/tanggal, centang banyak sesi untuk <b>hapus, batalkan, unduh CSV, salin token</b>.</li></ul></div>' +
      '<div class="box"><h2>Kerahasiaan &amp; etika</h2><p>Soal, kunci, dan norma hanya bisa dibaca akun admin; klien hanya menerima teks soal tanpa skor. Masukkan hanya alat tes yang dimiliki/berlisensi untuk ACEA, dan pastikan laporan ditinjau psikolog sebelum dikirim.</p></div>' +
      '<div class="box"><h2>Mode</h2><p>Mode saat ini: <b>' + (api.isDemo ? 'DEMO (data di browser ini)' : 'Supabase (online)') + '</b>.' + (api.isDemo ? ' <button class="btn btn-danger btn-xs" id="rst">Reset data demo</button>' : '') + '</p></div>';
    var r = document.getElementById('rst'); if (r) r.onclick = function () { if (confirm('Hapus semua data demo dan kembalikan ke contoh awal?')) { api.reset(); ST.tests = ST.psys = null; toast('Data demo direset'); } };
  }

  route();
})();
