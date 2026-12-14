/* ACEA Portal Asesmen — alur klien: token → identitas → tes → kirim */
(function () {
  'use strict';
  var C = window.ACEA_CONFIG, api = window.ACEA_API, esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  var SCREENS = ['scrToken', 'scrIdentity', 'scrSection', 'scrQuestion', 'scrReview', 'scrDone', 'scrPackage'];
  var S = { pkg: null, pkgToken: '', token: '', data: null, answers: {}, secIdx: 0, qIdx: 0, timer: null, pending: {}, saving: 0 };

  var IDF = {
    nama: { label: 'Nama lengkap', type: 'text', req: 1, ac: 'name' },
    tanggal_lahir: { label: 'Tanggal lahir', type: 'date', req: 1, ac: 'bday' },
    jenis_kelamin: { label: 'Jenis kelamin', type: 'select', req: 1, options: ['Laki-laki', 'Perempuan'] },
    pendidikan: { label: 'Pendidikan terakhir', type: 'select', req: 1, options: ['SD / sederajat', 'SMP / sederajat', 'SMA / SMK / sederajat', 'D1 / D2 / D3', 'D4 / S1', 'S2', 'S3'] },
    instansi: { label: 'Sekolah / Instansi / Perusahaan', type: 'text', ac: 'organization' },
    pekerjaan: { label: 'Pekerjaan', type: 'text', req: 1, ph: 'mis. Pelajar, Mahasiswa, Karyawan swasta, Guru' },
    kota: { label: 'Kota domisili', type: 'text', ac: 'address-level2' },
    no_hp: { label: 'No. WhatsApp (untuk pengiriman laporan)', type: 'tel', req: 1, ac: 'tel', ph: '08xxxxxxxxxx' },
    email: { label: 'Email', type: 'email', req: 1, ac: 'email', ph: 'nama@email.com' }
  };

  function show(id) { SCREENS.forEach(function (s) { $(s).classList.toggle('hidden', s !== id); }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function toast(t) { var el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 2600); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function doneKey() { return 'acea_done_' + S.token; }
  function tsKey(sid) { return 'acea_ts_' + S.token + '_' + sid; }
  function sections() { return (S.data && S.data.test && S.data.test.sections) || []; }
  function isAnswered(q) { if (q.type === 'info') return true; var a = S.answers[q.id]; return !(a == null || a === '' || (Array.isArray(a) && !a.length)); }

  /* ---------- init ---------- */
  $('yr').textContent = new Date().getFullYear();
  ['webLink1', 'webLink2'].forEach(function (id) { $(id).href = C.WEBSITE_URL || '#'; });
  var waUrl = 'https://wa.me/' + C.WA_ADMIN + '?text=' + encodeURIComponent('Halo ACEA, saya butuh bantuan terkait asesmen online.');
  document.querySelectorAll('.waLink').forEach(function (a) { a.href = waUrl; });
  if (api.isDemo) $('demoBar').classList.remove('hidden');
  if (api.mode === 'error') { showTokenMsg(api.error.message); }

  var tIn = $('token');
  tIn.addEventListener('input', function () {
    var raw = tIn.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    tIn.value = [raw.slice(0, 4), raw.slice(4, 8), raw.slice(8, 12)].filter(Boolean).join('-');
    $('tokenMsg').classList.add('hidden'); tIn.removeAttribute('aria-invalid');
  });
  function showTokenMsg(t) { var m = $('tokenMsg'); m.textContent = t; m.classList.remove('hidden'); }

  $('tokenForm').addEventListener('submit', function (e) { e.preventDefault(); begin(tIn.value); });

  var qp = new URLSearchParams(location.search).get('t');
  var saved = null; try { saved = sessionStorage.getItem('acea_tok'); } catch (e) {}
  if (qp || saved) { tIn.value = (qp || saved).toUpperCase(); tIn.dispatchEvent(new Event('input')); begin(tIn.value, true); }

  async function begin(tok, silent, viaPkg) {
    tok = String(tok || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(tok)) {
      if (!silent) { tIn.setAttribute('aria-invalid', 'true'); showTokenMsg('Format token belum sesuai. Contoh: ACEA-7K2M-Q9XP'); tIn.focus(); }
      return;
    }
    var b = $('tokenBtn'); b.disabled = true; b.textContent = 'Memeriksa token…';
    try {
      var pk = null;
      if (!viaPkg) { try { pk = await api.portalPackage(tok); } catch (pe) { if (pe && pe.code === 'TOKEN_EXPIRED') throw pe; pk = null; } }
      if (pk) {
        S.pkg = pk; S.pkgToken = tok;
        try { sessionStorage.setItem('acea_tok', tok); } catch (e) {}
        if (qp) history.replaceState(null, '', location.pathname);
        return showPackage();
      }
      var d = await api.portalStart(tok);
      S.token = tok; S.data = d; S.answers = d.answers || {};
      if (!viaPkg) { S.pkg = null; S.pkgToken = ''; try { sessionStorage.setItem('acea_tok', tok); } catch (e) {} }
      if (qp) history.replaceState(null, '', location.pathname);
      route();
    } catch (err) {
      try { sessionStorage.removeItem('acea_tok'); } catch (e) {}
      showTokenMsg(api.errorText(err)); show('scrToken');
    } finally { b.disabled = false; b.textContent = 'Masuk ke Asesmen'; }
  }

  /* ---------- paket: satu token, beberapa tes, urutan ditentukan psikolog ---------- */
  var PST = { issued: ['Belum dikerjakan', 'n'], in_progress: ['Sedang dikerjakan', 'w'], submitted: ['Selesai', 'd'], released: ['Selesai', 'd'] };
  function showPackage() {
    clearInterval(S.timer);
    var P = S.pkg, items = P.items || [], total = items.length;
    var done = items.filter(function (i) { return i.status === 'submitted' || i.status === 'released'; }).length;
    $('pkgTitle').textContent = 'Halo' + (P.client_name && !/^peserta/i.test(P.client_name) ? ', ' + P.client_name : '') + '!';
    $('pkgLead').innerHTML = 'Anda akan mengerjakan <b>' + total + ' tes</b> secara berurutan. Urutan sudah ditentukan oleh psikolog ACEA, jadi kerjakan satu per satu sesuai daftar di bawah. Jawaban tersimpan otomatis, sehingga Anda boleh melanjutkan di lain waktu dengan token yang sama.';
    $('pkgList').innerHTML = items.map(function (it, i) {
      var st = PST[it.status] || ['', 'n'], isCur = P.current && P.current.test_name === it.test_name && (it.status === 'issued' || it.status === 'in_progress') && i === done;
      return '<li class="pkg-it' + (isCur ? ' cur' : '') + (st[1] === 'd' ? ' done' : '') + '"><span class="pkg-no">' + (st[1] === 'd' ? '✓' : (i + 1)) + '</span><span class="pkg-nm">' + esc(it.test_name) + '</span><span class="pkg-st">' + (isCur ? (it.status === 'in_progress' ? 'Lanjutkan' : 'Giliran Anda') : st[0]) + '</span></li>';
    }).join('');
    var act = $('pkgAction');
    if (P.current) {
      act.innerHTML = '<button class="btn" id="pkgGo">' + (P.current.status === 'in_progress' ? 'Lanjutkan: ' : 'Mulai: ') + esc(P.current.test_name) + '</button>' + (done ? '<p class="small muted" style="margin-top:10px">' + done + ' dari ' + total + ' tes sudah selesai.</p>' : '');
      $('pkgGo').onclick = function () { begin(P.current.token, false, true); };
    } else if (P.released_token) {
      act.innerHTML = '<p style="margin-bottom:12px"><b>Laporan Anda sudah tersedia.</b></p><a class="btn" href="laporan.html?t=' + encodeURIComponent(P.released_token) + '">Lihat &amp; Unduh Laporan</a>';
    } else {
      act.innerHTML = '<p><b>Semua tes sudah selesai. Terima kasih!</b></p><p class="small muted" style="margin-top:8px">Psikolog ACEA akan meninjau hasil asesmen Anda, kemudian laporan dikirimkan melalui WhatsApp atau email.</p>';
    }
    show('scrPackage');
  }
  async function backToPackage() {
    try { S.pkg = await api.portalPackage(S.pkgToken); showPackage(); } catch (err) { toast(api.errorText(err)); showPackage(); }
  }

  function route() {
    var st = S.data.status;
    if (st === 'submitted' || st === 'released') return showDone(st);
    if (!S.data.identity) return showIdentity();
    resume();
  }

  /* ---------- identitas ---------- */
  function showIdentity() {
    var t = S.data.test, fields = (t.identity_fields && t.identity_fields.length) ? t.identity_fields : ['nama', 'tanggal_lahir', 'jenis_kelamin', 'pendidikan', 'instansi', 'kota'];
    /* data wajib selalu diminta, apa pun pengaturan tesnya */
    var MUST = ['nama', 'tanggal_lahir', 'jenis_kelamin', 'pendidikan', 'pekerjaan', 'no_hp', 'email'];
    fields = MUST.concat(fields.filter(function (k) { return MUST.indexOf(k) < 0; }));
    $('idDesc').innerHTML = 'Anda akan mengerjakan <b>' + esc(t.name) + '</b>. Lengkapi data diri berikut sebelum memulai.';
    var cur = S.data.identity || { nama: /Peserta \d+$/.test(S.data.client_name || '') ? '' : S.data.client_name };
    $('idFields').innerHTML = fields.map(function (k) {
      var f = IDF[k] || { label: k, type: 'text' }, v = esc(cur[k] || ''), id = 'idf_' + k;
      var lab = '<label class="f" for="' + id + '">' + esc(f.label) + (f.req ? ' <span class="req">*</span>' : '') + '</label>';
      var inp = f.type === 'select'
        ? '<select class="inp" id="' + id + '" name="' + k + '"><option value="">Pilih…</option>' + f.options.map(function (o) { return '<option' + (cur[k] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'
        : '<input class="inp" id="' + id + '" name="' + k + '" type="' + f.type + '" value="' + v + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.ac ? ' autocomplete="' + f.ac + '"' : '') + (f.type === 'date' ? ' max="' + new Date().toISOString().slice(0, 10) + '"' : '') + '>';
      return '<div class="field">' + lab + inp + '</div>';
    }).join('');
    $('idForm').dataset.fields = fields.join(',');
    show('scrIdentity');
  }
  $('idForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var fields = this.dataset.fields.split(','), out = {}, bad = null, msg = $('idMsg');
    fields.forEach(function (k) {
      var el = $('idf_' + k), v = el.value.trim(); out[k] = v;
      var req = IDF[k] && IDF[k].req, inv = req && !v;
      if (k === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) inv = true;
      if (k === 'no_hp' && v && v.replace(/\D/g, '').length < 9) inv = true;
      if (k === 'tanggal_lahir' && v && (new Date(v) > new Date() || new Date(v).getFullYear() < 1920)) inv = true;
      el.setAttribute('aria-invalid', inv ? 'true' : 'false'); if (inv && !bad) bad = el;
    });
    msg.classList.add('hidden');
    if (bad) { msg.textContent = 'Mohon lengkapi semua kolom bertanda * dengan benar (No. WhatsApp minimal 9 angka, email berformat nama@email.com).'; msg.classList.remove('hidden'); bad.focus(); return; }
    if (!$('consent').checked) { msg.textContent = 'Mohon centang persetujuan untuk melanjutkan.'; msg.classList.remove('hidden'); return; }
    var b = $('idBtn'); b.disabled = true; b.textContent = 'Menyimpan…';
    try { await api.portalIdentity(S.token, out); S.data.identity = out; S.data.status = 'in_progress'; resume(); }
    catch (err) { msg.textContent = api.errorText(err); msg.classList.remove('hidden'); }
    finally { b.disabled = false; b.textContent = 'Lanjut'; }
  });

  /* ---------- bagian & timer ---------- */
  function doneList() { return lsGet(doneKey(), []); }
  function markDone(sid) { var d = doneList(); if (d.indexOf(sid) < 0) { d.push(sid); lsSet(doneKey(), d); } }
  function remaining(sec) {
    if (!(+sec.time_limit > 0)) return null;
    var st = lsGet(tsKey(sec.id), null); if (!st) return +sec.time_limit * 60000;
    return st + sec.time_limit * 60000 - Date.now();
  }
  function resume() {
    var secs = sections(), d = doneList();
    var i = secs.findIndex(function (s) { return d.indexOf(s.id) < 0; });
    if (i < 0) return showReview();
    var sec = secs[i], rem = remaining(sec);
    if (rem !== null && lsGet(tsKey(sec.id), null)) {
      if (rem <= 0) { markDone(sec.id); return resume(); }
      S.secIdx = i; return openQuestions(firstUnanswered(sec));
    }
    showSection(i);
  }
  function firstUnanswered(sec) { var k = sec.questions.findIndex(function (q) { return !isAnswered(q); }); return k < 0 ? 0 : k; }
  function showSection(i) {
    var secs = sections(), sec = secs[i]; S.secIdx = i;
    $('secKicker').textContent = 'Bagian ' + (i + 1) + ' dari ' + secs.length;
    $('secTitle').textContent = sec.title || 'Bagian ' + (i + 1);
    $('secTestName').textContent = S.data.test.name;
    var ins = '';
    if (i === 0 && S.data.test.instructions) ins += '<b>Petunjuk umum</b><p>' + esc(S.data.test.instructions) + '</p>';
    if (sec.instructions) ins += (ins ? '<div style="height:10px"></div>' : '') + '<b>Petunjuk bagian ini</b><p>' + esc(sec.instructions) + '</p>';
    $('secInstr').innerHTML = (ins || '<p>Bacalah setiap soal dengan teliti dan pilih jawaban yang paling sesuai.</p>') + exHTML(sec);
    $('secInstr').classList.toggle('hidden', !ins && false);
    var tl = +sec.time_limit > 0;
    $('secInfo').innerHTML = '<div><b>' + sec.questions.length + '</b><span>Soal</span></div><div><b>' + (tl ? sec.time_limit : '∞') + '</b><span>' + (tl ? 'Menit' : 'Tanpa batas waktu') + '</span></div><div><b>' + sec.questions.filter(isAnswered).length + '</b><span>Sudah dijawab</span></div>';
    $('secStart').textContent = sec.questions.some(isAnswered) ? 'Lanjutkan Bagian Ini' : (tl ? 'Mulai — waktu berjalan' : 'Mulai Bagian Ini');
    show('scrSection');
  }
  /* ---------- contoh soal (opsional, tidak dinilai) ---------- */
  function exHTML(sec) {
    var ex = (sec.examples || []).filter(function (e) { return e && (e.text || e.image_url); }); if (!ex.length) return '';
    return '<div class="exs"><b class="exh">Contoh soal' + (ex.length > 1 ? ' (' + ex.length + ')' : '') + '</b>' + ex.map(function (e, i) {
      var n = Math.max(0, Math.min(10, +e.n_opt || 0));
      return '<div class="ex" data-ex="' + i + '"><span class="exno">Contoh ' + (ex.length > 1 ? i + 1 : '') + '</span>' + (e.text ? '<p>' + esc(e.text).replace(/\n/g, '<br>') + '</p>' : '') + (e.image_url ? '<img class="qimg" src="' + esc(e.image_url) + '" alt="Gambar contoh soal">' : '') +
        (n ? '<div class="exopts">' + Array.from({ length: n }, function (_, k) { var L = String.fromCharCode(65 + k); return '<button type="button" class="exo" data-exl="' + L + '">' + L + '</button>'; }).join('') + '</div><p class="small muted">Coba pilih jawabannya. Contoh ini tidak dinilai.</p>' : '') +
        ((e.key || e.explain) ? (n ? '' : '<button type="button" class="btn btn-ghost btn-sm exshow">Lihat jawaban &amp; pembahasan</button>') + '<div class="exans hidden">' + (e.key ? '<b>Jawaban: ' + esc(e.key) + '</b>' : '') + (e.explain ? '<p>' + esc(e.explain).replace(/\n/g, '<br>') + '</p>' : '') + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  $('secInstr').addEventListener('click', function (e) {
    var box = e.target.closest('.ex'); if (!box) return;
    var sec = sections()[S.secIdx], ex = (sec.examples || []).filter(function (x) { return x && (x.text || x.image_url); })[+box.dataset.ex] || {};
    if (e.target.closest('.exshow')) { box.querySelector('.exans').classList.remove('hidden'); e.target.closest('.exshow').remove(); return; }
    var b = e.target.closest('.exo'); if (!b) return;
    var keys = String(ex.key || '').toUpperCase().replace(/[^A-Z]/g, '').split('');
    box.querySelectorAll('.exo').forEach(function (x) { x.classList.remove('ok', 'bad'); });
    b.classList.add(!keys.length || keys.indexOf(b.dataset.exl) >= 0 ? 'ok' : 'bad');
    var an = box.querySelector('.exans'); if (an) an.classList.remove('hidden');
  });
  $('secStart').addEventListener('click', function () {
    var sec = sections()[S.secIdx];
    if (+sec.time_limit > 0 && !lsGet(tsKey(sec.id), null)) lsSet(tsKey(sec.id), Date.now());
    openQuestions(firstUnanswered(sec));
  });
  function startTimer() {
    clearInterval(S.timer);
    var sec = sections()[S.secIdx], el = $('timer');
    if (!(+sec.time_limit > 0)) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    function tick() {
      var r = remaining(sec);
      if (r <= 0) { clearInterval(S.timer); toast('Waktu bagian ini telah habis.'); markDone(sec.id); return resume(); }
      var s = Math.ceil(r / 1000); $('timerTxt').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      el.classList.toggle('warn', s <= 60);
    }
    tick(); S.timer = setInterval(tick, 1000);
  }

  /* ---------- soal ---------- */
  function openQuestions(q) {
    S.qIdx = q || 0; show('scrQuestion'); startTimer();
    /* lanjutkan Kraepelin yang terputus (mis. halaman dimuat ulang) */
    var cq = sections()[S.secIdx].questions[S.qIdx];
    if (cq && cq.type === 'kraepelin' && !isAnswered(cq) && lsGet(kreLs(cq), null)) return kreStart(cq);
    renderQ();
  }
  function renderQ() {
    var secs = sections(), sec = secs[S.secIdx], q = sec.questions[S.qIdx], n = sec.questions.length;
    $('runTitle').innerHTML = esc(S.data.test.name) + '<small>Bagian ' + (S.secIdx + 1) + '/' + secs.length + ' · ' + esc(sec.title || '') + '</small>';
    $('progBar').style.width = (sec.questions.filter(isAnswered).length / n * 100) + '%';
    var a = S.answers[q.id], h = '<div class="qno">Soal ' + (S.qIdx + 1) + ' dari ' + n + '</div>';
    h += '<div class="qtext">' + esc(q.text).replace(/\n/g, '<br>') + '</div>';
    if (q.image_url) h += '<img class="qimg" src="' + esc(q.image_url) + '" alt="Gambar soal ' + (S.qIdx + 1) + '">';
    if (q.type === 'info') {
      h += '<p class="small muted">Halaman ini berisi informasi. Baca dengan saksama, lalu tekan <b>Berikutnya</b>.</p>';
    } else if (q.type === 'kraepelin') {
      h = kreHTML(q);
    } else if (q.type === 'ranking') {
      var ord = rankOrder(q);
      h += '<p class="small muted" style="margin:-8px 0 12px">Urutkan dari yang <b>paling disukai (1)</b> sampai yang paling tidak disukai. Gunakan tombol ▲ ▼.</p><ol class="rank">' + ord.map(function (id, i) {
        var o = q.options.find(function (x) { return x.id === id; }) || { label: id };
        return '<li><span class="rn">' + (i + 1) + '</span><span class="rl">' + esc(o.label || '') + '</span><button type="button" class="rb" data-mv="-1" data-id="' + esc(id) + '" aria-label="Naikkan ' + esc(o.label || '') + '"' + (i === 0 ? ' disabled' : '') + '>▲</button><button type="button" class="rb" data-mv="1" data-id="' + esc(id) + '" aria-label="Turunkan ' + esc(o.label || '') + '"' + (i === ord.length - 1 ? ' disabled' : '') + '>▼</button></li>';
      }).join('') + '</ol>' + (Array.isArray(a) && a.length ? '<p class="small" style="color:#2E7D4F">✓ Urutan tersimpan.</p>' : '<button type="button" class="btn btn-ghost" id="rankOk">Urutan ini sudah sesuai</button>');
    } else if (q.type === 'text' && q.short) {
      h += '<label class="sr-only" for="txtAns">Jawaban</label><input class="inp" id="txtAns" maxlength="200" autocomplete="off" placeholder="Ketik jawaban singkat…" value="' + esc(a || '') + '">';
    } else if (q.type === 'text') {
      h += '<label class="sr-only" for="txtAns">Jawaban</label><textarea class="inp" id="txtAns" rows="5" maxlength="3000" placeholder="Tulis jawaban Anda di sini…">' + esc(a || '') + '</textarea>';
    } else {
      var multi = q.type === 'multi', lik = q.type === 'likert';
      var pk = +q.pick || 0, nSel = Array.isArray(a) ? a.length : 0;
      if (multi) h += pk ? '<p class="pickhint' + (nSel === pk ? ' done' : '') + '">Pilih <b>' + pk + ' jawaban</b> · ' + nSel + ' dari ' + pk + ' dipilih</p>' : '<p class="small muted" style="margin:-8px 0 12px">Boleh memilih lebih dari satu jawaban.</p>';
      h += '<div class="opts' + (lik ? ' likert' : '') + '" role="' + (multi ? 'group' : 'radiogroup') + '" aria-label="Pilihan jawaban">' + q.options.map(function (o, i) {
        var on = multi ? (Array.isArray(a) && a.indexOf(o.id) >= 0) : a === o.id;
        var mk = lik ? (i + 1) : String.fromCharCode(65 + i);
        return '<button type="button" class="opt' + (multi ? ' multi' : '') + '" data-id="' + esc(o.id) + '" ' + (multi ? 'role="checkbox" aria-checked="' + on + '"' : 'role="radio" aria-checked="' + on + '"') + '><span class="mk">' + (multi && on ? '✓' : mk) + '</span><span>' + (o.image_url ? '<img src="' + esc(o.image_url) + '" alt="Pilihan ' + mk + '"><br>' : '') + esc(o.label || '') + '</span></button>';
      }).join('') + '</div>';
    }
    $('qBox').innerHTML = h;
    var kre = q.type === 'kraepelin';
    $('prevBtn').parentNode.classList.toggle('hidden', kre && !isAnswered(q));
    $('qGrid').classList.toggle('hidden', kre);
    $('prevBtn').disabled = S.qIdx === 0;
    $('nextBtn').textContent = S.qIdx === n - 1 ? (S.secIdx === secs.length - 1 ? 'Selesai' : 'Selesai Bagian Ini') : 'Berikutnya';
    $('qGrid').innerHTML = sec.questions.map(function (qq, i) { return '<button type="button" data-i="' + i + '" class="' + (isAnswered(qq) ? 'done ' : '') + (i === S.qIdx ? 'cur' : '') + '" aria-label="Soal ' + (i + 1) + (isAnswered(qq) ? ', sudah dijawab' : '') + '">' + (i + 1) + '</button>'; }).join('');
    var ta = $('txtAns');
    if (ta) { ta.addEventListener('input', function () { clearTimeout(ta._t); var v = ta.value; ta._t = setTimeout(function () { setAnswer(q.id, v.trim()); }, 700); }); }
  }
  function rankOrder(q) { var a = S.answers[q.id]; var ids = q.options.map(function (o) { return o.id; }); if (Array.isArray(a) && a.length) { var o = a.filter(function (x) { return ids.indexOf(x) >= 0; }); ids.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; } return ids; }
  $('qBox').addEventListener('click', function (e) {
    var sec0 = sections()[S.secIdx], q0 = sec0.questions[S.qIdx];
    var rb = e.target.closest('.rb');
    if (rb) { var ord = rankOrder(q0).slice(), i0 = ord.indexOf(rb.dataset.id), j0 = i0 + (+rb.dataset.mv); if (j0 < 0 || j0 >= ord.length) return; ord.splice(j0, 0, ord.splice(i0, 1)[0]); setAnswer(q0.id, ord); renderQ(); var f = document.querySelector('.rb[data-id="' + rb.dataset.id + '"][data-mv="' + rb.dataset.mv + '"]'); if (f && !f.disabled) f.focus(); return; }
    if (e.target.id === 'rankOk') { setAnswer(q0.id, rankOrder(q0)); renderQ(); return; }
    var ka = e.target.closest('[data-kact]'); if (ka) return kreStart(q0, ka.dataset.kact === 'practice');
    var kk = e.target.closest('.kkey'); if (kk) return kreKey(+kk.dataset.k);
    var b = e.target.closest('.opt'); if (!b) return;
    var sec = sections()[S.secIdx], q = sec.questions[S.qIdx], id = b.dataset.id;
    if (q.type === 'multi') {
      var cur = Array.isArray(S.answers[q.id]) ? S.answers[q.id].slice() : [];
      var i = cur.indexOf(id), pk = +q.pick || 0;
      if (i >= 0) cur.splice(i, 1); else { if (pk && cur.length >= pk) { cur.shift(); toast('Maksimal ' + pk + ' jawaban — pilihan paling awal diganti.'); } cur.push(id); }
      setAnswer(q.id, cur); renderQ();
      if (pk && cur.length === pk && S.qIdx < sec.questions.length - 1) { clearTimeout(S._adv); S._adv = setTimeout(function () { if (sections()[S.secIdx] === sec) { S.qIdx++; renderQ(); } }, 450); }
    } else {
      setAnswer(q.id, id); renderQ();
      if (S.qIdx < sec.questions.length - 1) { clearTimeout(S._adv); S._adv = setTimeout(function () { if (sections()[S.secIdx] === sec) { S.qIdx++; renderQ(); } }, 280); }
    }
  });
  $('qGrid').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.qIdx = +b.dataset.i; renderQ(); });
  $('prevBtn').addEventListener('click', function () { if (S.qIdx > 0) { S.qIdx--; renderQ(); } });
  $('nextBtn').addEventListener('click', function () {
    flushText();
    var sec = sections()[S.secIdx];
    if (S.qIdx < sec.questions.length - 1) { S.qIdx++; return renderQ(); }
    var left = sec.questions.filter(function (q) { return !isAnswered(q); }).length;
    if (left && !confirm('Masih ada ' + left + ' soal yang belum dijawab di bagian ini. Tetap lanjutkan?')) return;
    clearInterval(S.timer); markDone(sec.id); resume();
  });
  /* ---------- Kraepelin ---------- */
  var KR = window.ACEA_REPORT;
  function kcfg(q) { var c = q.config || {}; return { columns: +c.columns || 50, digits: +c.digits || 60, seconds: +c.seconds || 15, seed: +c.seed || 12345, practice: c.practice !== false, practice_seconds: +c.practice_seconds || 30 }; }
  function kreLs(q) { return 'acea_kre_' + S.token + '_' + q.id; }
  function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  function kreHTML(q) {
    var c = kcfg(q), a = S.answers[q.id];
    if (S.kre && S.kre.q === q.id) return '<div id="kreRun"></div>';
    if (Array.isArray(a) && a.length) return '<div class="kre-done"><b>Tes Kraepelin selesai.</b><p>' + a.length + ' lajur telah dikerjakan. Tekan <b>Berikutnya</b> untuk melanjutkan.</p></div>';
    if (S.krpDone && S.krpDone.q === q.id) {
      var R2 = S.krpDone;
      return '<div class="kre-intro"><h3>Latihan selesai</h3><p>Anda menjawab <b>' + R2.n + '</b> penjumlahan, <b>' + R2.ok + '</b> benar.</p>' +
        '<p class="kre-warn">Tes sebenarnya terdiri dari <b>' + c.columns + ' lajur</b>, masing-masing <b>' + c.seconds + ' detik</b> (± ' + mmss(c.columns * c.seconds) + ' menit). Waktu langsung berjalan dan tidak bisa dihentikan. Pada tes sebenarnya tidak ada tanda benar/salah.</p>' +
        '<div class="row-acts"><button type="button" class="btn" data-kact="start">Mulai Tes Sebenarnya</button><button type="button" class="btn btn-ghost" data-kact="practice">Ulangi Latihan</button></div></div>';
    }
    return '<div class="kre-intro"><h3>Tes Kraepelin</h3>' + (q.text ? '<p>' + esc(q.text) + '</p>' : '') +
      '<div class="kre-demo"><div class="kre-pair sm"><span>8</span><span>7</span></div><span>8 + 7 = 1<b>5</b> → tekan</span><span class="kkey sm">5</span></div>' +
      '<ol><li>Di layar muncul <b>dua angka</b> bersusun. Jumlahkan, lalu pilih <b>angka terakhir</b> dari hasilnya.</li><li>Jawab dengan <b>klik/ketuk tombol angka</b> atau tekan <b>angka di keyboard</b>.</li><li>Setiap lajur punya waktu <b>' + c.seconds + ' detik</b>. Jika waktu habis, otomatis pindah ke lajur berikutnya — lanjutkan saja dari angka yang muncul.</li><li>Total <b>' + c.columns + ' lajur</b> (± ' + mmss(c.columns * c.seconds) + ' menit). Kerjakan secepat dan seteliti mungkin.</li></ol>' +
      '<div class="row-acts">' + (c.practice ? '<button type="button" class="btn" data-kact="practice">Mulai Latihan (' + c.practice_seconds + ' detik, tidak dinilai)</button><button type="button" class="btn btn-ghost" data-kact="start">Lewati latihan</button>' : '<button type="button" class="btn" data-kact="start">Mulai Tes</button>') + '</div></div>';
  }
  function kreStart(q, practice) {
    if (S.kre) clearInterval(S.kre.tm);
    var c = kcfg(q), k = kreLs(q), t0;
    if (practice) { t0 = Date.now(); c = Object.assign({}, c, { columns: 1, seconds: c.practice_seconds, seed: c.seed + 99991 }); }
    else { t0 = lsGet(k, null); if (!t0) { t0 = Date.now(); lsSet(k, t0); } S.krpDone = null; }
    S.kre = { q: q.id, qq: q, c: c, t0: t0, col: -1, pos: 0, practice: !!practice, ok: 0, n: 0, ans: practice ? [] : lsGet(k + '_a', []) };
    renderQ(); S.kre.tm = setInterval(kreTick, 100); kreTick();
  }
  function kreTick() {
    var K = S.kre; if (!K) return;
    var el = (Date.now() - K.t0) / 1000, col = Math.floor(el / K.c.seconds);
    if (col >= K.c.columns) return kreFinish();
    if (col !== K.col) {
      if (K.col >= 0 && !K.practice) kreSaveCol();
      while (K.ans.length <= col) K.ans.push('');
      var first = K.col < 0; K.col = col; K.digits = KR.kraepelinColumn(K.c, col);
      K.pos = Math.min((K.ans[col] || '').length, K.digits.length - 1); kreDraw();
      if (!first) kreFlash('Lajur ' + (col + 1));
    }
    var left = K.c.seconds - (el - col * K.c.seconds), bar = document.getElementById('kreBar'), sec = document.getElementById('kreSec'), tot = document.getElementById('kreTot');
    if (bar) { bar.style.width = Math.max(0, left / K.c.seconds * 100) + '%'; bar.parentNode.classList.toggle('low', left <= 3); }
    if (sec) sec.textContent = Math.max(0, Math.ceil(left));
    if (tot) tot.textContent = mmss(K.c.columns * K.c.seconds - el);
  }
  function kreFlash(t) { var f = document.getElementById('kreFlash'); if (!f) return; f.textContent = t; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  function kreSaveCol() { var K = S.kre; lsSet(kreLs(K.qq) + '_a', K.ans); setAnswer(K.q + '__partial', K.ans.slice()); }
  function kreDraw() {
    var K = S.kre, box = document.getElementById('kreRun'); if (!box) return;
    var d = K.digits, p = K.pos, typed = K.ans[K.col] || '';
    var head = '<div class="kre-top"><span class="kre-lj">' + (K.practice ? 'LATIHAN' : 'Lajur <b>' + (K.col + 1) + '</b> / ' + K.c.columns) + '</span>' +
      '<span class="kre-sec"><b id="kreSec">' + K.c.seconds + '</b> detik</span>' + (K.practice ? '' : '<span class="kre-tot">Sisa total <b id="kreTot"></b></span>') + '</div><div class="kre-t"><i id="kreBar"></i></div>';
    if (p >= d.length - 1) { box.innerHTML = '<div class="kre">' + head + '<p class="kre-wait">Lajur ini sudah habis.<br>Tunggu lajur berikutnya…</p><div class="kre-flash" id="kreFlash"></div></div>'; return; }
    /* kolom angka: atas = angka berikutnya, bawah = yang sudah dikerjakan (dikerjakan dari bawah ke atas) */
    var rows = '', i;
    for (i = Math.min(d.length - 1, p + 4); i >= Math.max(0, p - 3); i--) {
      var cls = i === p + 1 || i === p ? ' cur' : (i < p ? ' past' : '');
      rows += '<div class="kd' + cls + '"><span class="dg">' + d[i] + '</span>' + (i < p + 1 && i >= Math.max(0, p - 3) && i < p ? '<span class="an">' + typed[i] + '</span>' : (i === p ? '<span class="an q">?</span>' : '<span class="an"></span>')) + '</div>';
    }
    box.innerHTML = '<div class="kre">' + head + '<div class="kre-body"><div class="kre-strip">' + rows + '</div>' +
      '<div class="kre-pad" role="group" aria-label="Pilih jawaban">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(function (n) { return '<button type="button" class="kkey" data-k="' + n + '" aria-label="Jawab ' + n + '">' + n + '</button>'; }).join('') + '</div></div>' +
      '<div class="kre-cnt">' + (K.practice ? '<span id="kreFb"></span> ' : '') + p + ' dijawab di lajur ini</div><div class="kre-flash" id="kreFlash"></div></div>';
  }
  function kreKey(n) {
    var K = S.kre; if (!K || K.col < 0 || K.pos >= K.digits.length - 1) return;
    var right = (K.digits[K.pos] + K.digits[K.pos + 1]) % 10 === n;
    K.ans[K.col] = (K.ans[K.col] || '') + String(n); K.pos++; K.n++; if (right) K.ok++;
    kreDraw(); kreTick();
    var b = document.querySelector('.kkey[data-k="' + n + '"]'); if (b) { b.classList.add(K.practice ? (right ? 'ok' : 'bad') : 'hit'); setTimeout(function () { b.classList.remove('ok', 'bad', 'hit'); }, 160); }
    if (K.practice) { var fb = document.getElementById('kreFb'); if (fb) { fb.textContent = right ? '✓ Benar' : '✗ Kurang tepat'; fb.className = right ? 'fb-ok' : 'fb-bad'; } }
  }
  document.addEventListener('keydown', function (e) {
    if (!S.kre) return; var k = e.key; if (/^Numpad\d$/.test(e.code)) k = e.code.slice(6);
    if (/^[0-9]$/.test(k)) { e.preventDefault(); if (!e.repeat) kreKey(+k); }
  });
  function kreFinish() {
    var K = S.kre; clearInterval(K.tm); S.kre = null;
    if (K.practice) { S.krpDone = { q: K.q, n: K.n, ok: K.ok }; return renderQ(); }
    while (K.ans.length < K.c.columns) K.ans.push('');
    K.ans = K.ans.slice(0, K.c.columns); lsSet(kreLs(K.qq) + '_a', K.ans);
    setAnswer(K.q, K.ans); toast('Tes Kraepelin selesai.'); renderQ();
  }

  function flushText() { var ta = $('txtAns'); if (ta) { clearTimeout(ta._t); var q = sections()[S.secIdx].questions[S.qIdx]; if ((S.answers[q.id] || '') !== ta.value.trim()) setAnswer(q.id, ta.value.trim()); } }

  /* ---------- autosave ---------- */
  function setState(kind) {
    var el = $('saveState'); el.className = 'save' + (kind === 'busy' ? ' busy' : kind === 'err' ? ' err' : '');
    el.lastChild.textContent = kind === 'busy' ? 'Menyimpan…' : kind === 'err' ? 'Gagal tersimpan — mencoba lagi' : 'Tersimpan otomatis';
  }
  function setAnswer(qid, val) { S.answers[qid] = val; S.pending[qid] = val; push(); }
  async function push() {
    var ids = Object.keys(S.pending); if (!ids.length) return;
    setState('busy');
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i], v = S.pending[id];
      try { await api.portalSave(S.token, id, v); if (S.pending[id] === v) delete S.pending[id]; }
      catch (err) {
        if (err.code === 'SESSION_CLOSED' || err.code === 'TOKEN_INVALID') { S.pending = {}; toast(api.errorText(err)); return begin(S.token, true); }
        setState('err'); clearTimeout(push._r); push._r = setTimeout(push, 3000); return;
      }
    }
    setState(Object.keys(S.pending).length ? 'busy' : 'ok');
  }
  window.addEventListener('beforeunload', function (e) { if (Object.keys(S.pending).length) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- review & kirim ---------- */
  function allQ() { return sections().reduce(function (a, s) { return a.concat(s.questions.filter(function (q) { return q.type !== 'info'; })); }, []); }
  function showReview() {
    clearInterval(S.timer);
    var qs = allQ(), ans = qs.filter(isAnswered).length;
    $('revSummary').innerHTML = '<div><b>' + qs.length + '</b><span>Total soal</span></div><div><b>' + ans + '</b><span>Dijawab</span></div><div><b>' + (qs.length - ans) + '</b><span>Belum dijawab</span></div>';
    var w = $('revWarn'); w.classList.toggle('hidden', ans === qs.length);
    w.textContent = 'Masih ada ' + (qs.length - ans) + ' soal yang belum dijawab. Anda masih bisa memeriksa kembali bagian terakhir jika tidak berbatas waktu.';
    var last = sections()[sections().length - 1];
    $('revBack').classList.toggle('hidden', !last || +last.time_limit > 0);
    show('scrReview');
  }
  $('revBack').addEventListener('click', function () {
    var secs = sections(), last = secs[secs.length - 1];
    lsSet(doneKey(), doneList().filter(function (x) { return x !== last.id; }));
    S.secIdx = secs.length - 1; openQuestions(firstUnanswered(last));
  });
  $('revSubmit').addEventListener('click', async function () {
    var b = this; b.disabled = true; b.textContent = 'Mengirim…';
    try {
      await push();
      if (Object.keys(S.pending).length) throw new Error('Sebagian jawaban belum tersimpan. Periksa koneksi internet Anda lalu coba lagi.');
      await api.portalSubmit(S.token);
      try { localStorage.removeItem(doneKey()); sections().forEach(function (s) { localStorage.removeItem(tsKey(s.id)); }); } catch (e) {}
      showDone('submitted');
    } catch (err) { toast(api.errorText(err)); }
    finally { b.disabled = false; b.textContent = 'Kirim Jawaban'; }
  });

  /* ---------- selesai ---------- */
  function showDone(st) {
    clearInterval(S.timer);
    var name = (S.data.test && S.data.test.name) || 'asesmen';
    if (st === 'released') {
      $('doneTitle').textContent = 'Laporan Anda sudah tersedia';
      $('doneText').innerHTML = 'Laporan hasil <b>' + esc(name) + '</b> telah ditinjau dan disetujui oleh psikolog ACEA.';
      $('doneAction').innerHTML = '<a class="btn" href="laporan.html?t=' + encodeURIComponent(S.token) + '">Lihat &amp; Unduh Laporan</a>';
    } else {
      $('doneTitle').textContent = 'Terima kasih!';
      $('doneText').innerHTML = 'Jawaban Anda untuk <b>' + esc(name) + '</b> sudah kami terima. Psikolog ACEA akan meninjau hasil asesmen Anda, kemudian laporan akan dikirimkan melalui WhatsApp atau email.';
      $('doneAction').innerHTML = '';
    }
    if (S.pkg && st !== 'released') {
      $('doneTitle').textContent = 'Tes ini selesai';
      $('doneText').innerHTML = 'Jawaban Anda untuk <b>' + esc(name) + '</b> sudah kami terima.';
      $('doneAction').innerHTML = '<button class="btn" id="pkgNext">Lanjut</button>';
      $('pkgNext').onclick = backToPackage;
    }
    show('scrDone');
  }
})();
