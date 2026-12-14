/* =====================================================================
   ACEA Portal Asesmen — lapisan data
   Dua mode dengan fungsi yang sama:
   - SUPABASE : data tersimpan di database Supabase (produksi)
   - DEMO     : data tersimpan di localStorage browser (uji coba)
   ===================================================================== */
(function () {
  'use strict';
  var C = window.ACEA_CONFIG || {};
  var DEMO = !C.SUPABASE_URL || !C.SUPABASE_KEY;

  function fail(code, msg) { var e = new Error(msg || code); e.code = code; return e; }
  function codeOf(message) {
    var m = String(message || '').match(/(TOKEN_INVALID|TOKEN_EXPIRED|SESSION_CLOSED|PAYLOAD_TOO_LARGE|IDENTITY_INCOMPLETE|NOT_ADMIN|NOT_FOUND)/);
    return m ? m[1] : 'ERROR';
  }
  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function randomPart(n) {
    var out = '', buf = new Uint32Array(n);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (var i = 0; i < n; i++) out += ALPHA[buf[i] % ALPHA.length];
    return out;
  }
  function newToken() { return 'ACEA-' + randomPart(4) + '-' + randomPart(4); }
  function normToken(t) { return String(t || '').trim().toUpperCase(); }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* Isi tes tanpa skor/kunci — sama persis dengan fungsi SQL _sanitize_test */
  function sanitize(def) {
    return (def.sections || []).map(function (s) {
      return {
        id: s.id, title: s.title, instructions: s.instructions, time_limit: s.time_limit || 0,
        examples: (s.examples || []).filter(function (e) { return e && (e.text || e.image_url); }),
        questions: (s.questions || []).map(function (q) {
          return {
            id: q.id, type: q.type, text: q.text, image_url: q.image_url, short: q.short || undefined, pick: q.type === 'multi' ? (q.pick || undefined) : undefined,
            config: q.type === 'kraepelin' ? (q.config || {}) : undefined,
            options: (q.options || []).map(function (o) { return { id: o.id, label: o.label, image_url: o.image_url }; })
          };
        })
      };
    });
  }
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  /* ------------------------------------------------------------------ DEMO */
  function DemoBackend() {
    var KEY = 'acea_demo_db_v1';
    function load() {
      var db = null;
      try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; }
      if (!db) db = seed();
      return db;
    }
    function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { throw fail('STORAGE_FULL', 'Penyimpanan browser penuh.'); } }
    function seed() {
      var D = window.ACEA_DEMO_DATA || { tests: [], psychologists: [] };
      var now = new Date().toISOString();
      var db = {
        tests: D.tests.map(function (t) { return Object.assign({ active: true, created_at: now, updated_at: now }, clone(t)); }),
        psychologists: clone(D.psychologists),
        sessions: [], answers: {}
      };
      if (db.tests.length) {
        var exp = new Date(Date.now() + 30 * 864e5).toISOString();
        db.sessions.push({ id: uuid(), token: 'ACEA-DEMO-2026', test_id: db.tests[0].id, psychologist_id: db.psychologists[0] && db.psychologists[0].id,
          client_name: 'Klien Demo', client_phone: '', client_email: '', note: 'Sesi contoh mode demo', status: 'issued', expires_at: exp, created_at: now });
      }
      save(db); return db;
    }
    function findByToken(db, token) {
      var s = db.sessions.find(function (x) { return x.token === normToken(token); });
      if (!s || s.status === 'cancelled') throw fail('TOKEN_INVALID');
      return s;
    }
    function delay(v) { return new Promise(function (r) { setTimeout(function () { r(v); }, 60); }); }
    var authed = false;
    try { authed = sessionStorage.getItem('acea_demo_auth') === '1'; } catch (e) {}

    return {
      mode: 'demo',
      reset: function () { localStorage.removeItem(KEY); },
      /* portal */
      portalStart: function (token) {
        var db = load(), s = findByToken(db, token);
        if ((s.status === 'issued' || s.status === 'in_progress') && s.expires_at && new Date(s.expires_at) < new Date()) throw fail('TOKEN_EXPIRED');
        var t = db.tests.find(function (x) { return x.id === s.test_id; });
        if (s.status === 'submitted' || s.status === 'released') return delay({ status: s.status, client_name: s.client_name, test: { name: t.name } });
        return delay({ status: s.status, client_name: s.client_name, identity: s.identity || null, expires_at: s.expires_at,
          answers: clone(db.answers[s.id] || {}),
          test: { name: t.name, description: t.description, instructions: t.definition.instructions, identity_fields: t.definition.identity_fields, sections: sanitize(t.definition) } });
      },
      portalPackage: function (token) {
        var db = load(), pk = (db.packages || []).find(function (x) { return x.token === normToken(token); });
        if (!pk) return delay(null);
        var kids = db.sessions.filter(function (s) { return s.package_id === pk.id && s.status !== 'cancelled'; }).sort(function (a, b) { return (a.position || 99) - (b.position || 99); });
        var cur = kids.find(function (s) { return s.status === 'issued' || s.status === 'in_progress'; });
        if (cur && pk.expires_at && new Date(pk.expires_at) < new Date()) throw fail('TOKEN_EXPIRED');
        var tn = function (s) { return (db.tests.find(function (t) { return t.id === s.test_id; }) || {}).name; };
        var curJ = null;
        if (cur) {
          if (!cur.identity) { var src = kids.find(function (s) { return s.identity; }); if (src) { cur.identity = src.identity; cur.consent_at = src.consent_at || new Date().toISOString(); cur.started_at = cur.started_at || new Date().toISOString(); cur.status = 'in_progress'; save(db); } }
          curJ = { token: cur.token, status: cur.status, test_name: tn(cur) };
        }
        var rel = kids.filter(function (s) { return s.status === 'released'; }).sort(function (a, b) { return (b.report && b.report.combined ? 1 : 0) - (a.report && a.report.combined ? 1 : 0); })[0];
        return delay({ client_name: pk.client_name, expires_at: pk.expires_at, items: kids.map(function (s) { return { test_name: tn(s), status: s.status }; }), current: curJ, released_token: rel ? rel.token : null });
      },
      portalIdentity: function (token, identity) {
        var db = load(), s = findByToken(db, token);
        if (s.status !== 'issued' && s.status !== 'in_progress') throw fail('SESSION_CLOSED');
        if (['nama', 'tanggal_lahir', 'jenis_kelamin', 'pendidikan', 'pekerjaan', 'no_hp', 'email'].some(function (k) { return !String(identity[k] || '').trim(); })) throw fail('IDENTITY_INCOMPLETE');
        s.identity = identity; s.consent_at = s.consent_at || new Date().toISOString();
        s.started_at = s.started_at || new Date().toISOString(); s.status = 'in_progress';
        save(db); return delay({ ok: true });
      },
      portalSave: function (token, qid, value) {
        var db = load(), s = findByToken(db, token);
        if (s.status !== 'in_progress') throw fail('SESSION_CLOSED');
        (db.answers[s.id] = db.answers[s.id] || {})[qid] = value; save(db); return delay({ ok: true });
      },
      portalSubmit: function (token) {
        var db = load(), s = findByToken(db, token);
        if (s.status === 'submitted' || s.status === 'released') return delay({ ok: true, status: s.status });
        if (s.status !== 'in_progress') throw fail('SESSION_CLOSED');
        s.status = 'submitted'; s.submitted_at = new Date().toISOString(); save(db); return delay({ ok: true, status: 'submitted' });
      },
      portalReport: function (token) {
        var db = load(), s = findByToken(db, token);
        if (s.status !== 'released' || !s.report) return delay({ status: s.status });
        return delay({ status: s.status, report: clone(s.report) });
      },
      /* auth */
      getUser: function () { return delay(authed ? { email: 'demo@acea', name: 'Admin Demo', isAdmin: true } : null); },
      signIn: function () { authed = true; try { sessionStorage.setItem('acea_demo_auth', '1'); } catch (e) {} return delay({ email: 'demo@acea', isAdmin: true }); },
      signOut: function () { authed = false; try { sessionStorage.removeItem('acea_demo_auth'); } catch (e) {} return delay(true); },
      /* tests */
      listTests: function () { return delay(load().tests.map(function (t) { return { id: t.id, code: t.code, name: t.name, description: t.description, active: t.active !== false, updated_at: t.updated_at, nq: countQ(t.definition) }; })); },
      getTest: function (id) { var t = load().tests.find(function (x) { return x.id === id; }); if (!t) throw fail('NOT_FOUND'); return delay(clone(t)); },
      saveTest: function (t) {
        var db = load(); t = clone(t); t.updated_at = new Date().toISOString();
        if (!t.id) { t.id = uuid(); t.created_at = t.updated_at; db.tests.push(t); }
        else { var i = db.tests.findIndex(function (x) { return x.id === t.id; }); if (i < 0) db.tests.push(t); else db.tests[i] = Object.assign(db.tests[i], t); }
        save(db); return delay(clone(t));
      },
      deleteTest: function (id) {
        var db = load();
        if (db.sessions.some(function (s) { return s.test_id === id; })) throw fail('IN_USE', 'Tes ini sudah dipakai di sesi klien. Nonaktifkan saja.');
        db.tests = db.tests.filter(function (x) { return x.id !== id; }); save(db); return delay(true);
      },
      /* paket */
      listPackages: function () { return delay(clone(load().packages || [])); },
      createPackage: function (obj, testIds) {
        var db = load(); db.packages = db.packages || [];
        var now = new Date().toISOString(), pk = Object.assign({ id: uuid(), token: newToken(), created_at: now }, obj); db.packages.push(pk);
        var sess = testIds.map(function (tid, i) {
          return { id: uuid(), token: newToken(), test_id: tid, package_id: pk.id, position: i + 1, status: 'issued', created_at: now, psychologist_id: pk.psychologist_id, client_name: pk.client_name, client_phone: pk.client_phone, client_email: pk.client_email, note: pk.note, expires_at: pk.expires_at };
        });
        db.sessions = db.sessions.concat(sess); save(db); return delay(clone({ pkg: pk, sessions: sess }));
      },
      createPackages: function (objs, testIds) {
        var db = load(); db.packages = db.packages || []; var now = new Date().toISOString(), out = [];
        objs.forEach(function (obj) {
          var pk = Object.assign({ id: uuid(), token: newToken(), created_at: now }, obj); db.packages.push(pk);
          var sess = testIds.map(function (tid, i) { return { id: uuid(), token: newToken(), test_id: tid, package_id: pk.id, position: i + 1, status: 'issued', created_at: now, psychologist_id: pk.psychologist_id, client_name: pk.client_name, client_phone: pk.client_phone, client_email: pk.client_email, note: pk.note, expires_at: pk.expires_at }; });
          db.sessions = db.sessions.concat(sess); out.push({ pkg: pk, sessions: sess });
        });
        save(db); return delay(clone(out));
      },
      updatePackage: function (id, patch) {
        var db = load(), p = (db.packages || []).find(function (x) { return x.id === id; }); if (!p) throw fail('NOT_FOUND');
        Object.assign(p, patch); save(db); return delay(clone(p));
      },
      /* sessions */
      listSessions: function () {
        var db = load();
        return delay(db.sessions.slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }).map(function (s) {
          var t = db.tests.find(function (x) { return x.id === s.test_id; }) || {};
          var o = clone(s); delete o.report; o.test = { name: t.name, code: t.code };
          o.answered = Object.keys(db.answers[s.id] || {}).length; return o;
        }));
      },
      getSession: function (id) { var s = load().sessions.find(function (x) { return x.id === id; }); if (!s) throw fail('NOT_FOUND'); return delay(clone(s)); },
      createSession: function (obj) {
        var db = load(), s = Object.assign({ id: uuid(), token: newToken(), status: 'issued', created_at: new Date().toISOString() }, obj);
        db.sessions.push(s); save(db); return delay(clone(s));
      },
      createSessions: function (objs) {
        var db = load(), now = new Date().toISOString(), out = objs.map(function (o) { return Object.assign({ id: uuid(), token: newToken(), status: 'issued', created_at: now }, o); });
        db.sessions = db.sessions.concat(out); save(db); return delay(clone(out));
      },
      updateSession: function (id, patch) {
        var db = load(), s = db.sessions.find(function (x) { return x.id === id; }); if (!s) throw fail('NOT_FOUND');
        Object.assign(s, patch); save(db); return delay(clone(s));
      },
      deleteSession: function (id) { var db = load(); db.sessions = db.sessions.filter(function (x) { return x.id !== id; }); delete db.answers[id]; save(db); return delay(true); },
      deleteSessions: function (ids) { var db = load(); db.sessions = db.sessions.filter(function (x) { return ids.indexOf(x.id) < 0; }); ids.forEach(function (id) { delete db.answers[id]; }); save(db); return delay(true); },
      updateSessions: function (ids, patch) { var db = load(); db.sessions.forEach(function (x) { if (ids.indexOf(x.id) >= 0) Object.assign(x, patch); }); save(db); return delay(true); },
      saveAnswers: function (sid, obj) { var db = load(), a = db.answers[sid] = db.answers[sid] || {}; Object.keys(obj).forEach(function (k) { if (obj[k] === null) delete a[k]; else a[k] = obj[k]; }); save(db); return delay(true); },
      getAnswers: function (sid) { return delay(clone(load().answers[sid] || {})); },
      release: function (id, report) {
        var db = load(), s = db.sessions.find(function (x) { return x.id === id; }); if (!s) throw fail('NOT_FOUND');
        var no = s.report_no;
        if (!no) {
          var y = new Date().getFullYear();
          var n = db.sessions.filter(function (x) { return x.report_no && new Date(x.released_at).getFullYear() === y; }).length + 1;
          no = 'ACEA/LPP/' + String(n).padStart(3, '0') + '/' + ROMAN[new Date().getMonth()] + '/' + y;
        }
        s.report = Object.assign({}, report, { report_no: no }); s.report_no = no; s.status = 'released';
        s.released_at = s.released_at || new Date().toISOString(); save(db);
        return delay({ report_no: no, report: clone(s.report) });
      },
      /* psychologists */
      listPsychologists: function () { return delay(clone(load().psychologists)); },
      savePsychologist: function (p) {
        var db = load(); p = clone(p);
        if (!p.id) { p.id = uuid(); db.psychologists.push(p); }
        else { var i = db.psychologists.findIndex(function (x) { return x.id === p.id; }); if (i < 0) db.psychologists.push(p); else db.psychologists[i] = p; }
        save(db); return delay(p);
      },
      deletePsychologist: function (id) { var db = load(); db.psychologists = db.psychologists.filter(function (x) { return x.id !== id; }); save(db); return delay(true); },
      uploadImage: function (file) {
        return new Promise(function (res, rej) {
          if (file.size > 400 * 1024) return rej(fail('TOO_BIG', 'Mode demo: gambar maksimal 400 KB. Di Supabase bisa lebih besar.'));
          var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(file);
        });
      }
    };
  }
  function countQ(def) { return (def && def.sections || []).reduce(function (n, s) { return n + (s.questions || []).length; }, 0); }

  /* -------------------------------------------------------------- SUPABASE */
  function SupabaseBackend() {
    if (!window.supabase || !window.supabase.createClient) throw fail('SDK', 'Pustaka Supabase gagal dimuat. Periksa koneksi internet.');
    var sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    function chk(r) { if (r.error) { var e = fail(codeOf(r.error.message), r.error.message); e.raw = r.error; throw e; } return r.data; }
    function rpc(name, args) { return sb.rpc(name, args).then(chk); }
    return {
      mode: 'supabase', client: sb,
      portalStart: function (t) { return rpc('portal_start', { p_token: normToken(t) }); },
      portalPackage: function (t) { return rpc('portal_package', { p_token: normToken(t) }); },
      portalIdentity: function (t, id) { return rpc('portal_identity', { p_token: normToken(t), p_identity: id }); },
      portalSave: function (t, q, v) { return rpc('portal_save', { p_token: normToken(t), p_question: q, p_value: v }); },
      portalSubmit: function (t) { return rpc('portal_submit', { p_token: normToken(t) }); },
      portalReport: function (t) { return rpc('portal_report', { p_token: normToken(t) }); },

      getUser: async function () {
        var r = await sb.auth.getSession(); var s = r.data && r.data.session; if (!s) return null;
        var adm = await sb.rpc('is_admin'); return { email: s.user.email, isAdmin: !!adm.data };
      },
      signIn: async function (email, pw) {
        chk(await sb.auth.signInWithPassword({ email: email, password: pw }));
        var adm = await sb.rpc('is_admin');
        if (!adm.data) { await sb.auth.signOut(); throw fail('NOT_ADMIN', 'Akun ini belum terdaftar sebagai admin. Jalankan 03_jadikan_admin.sql untuk email ini.'); }
        return { email: email, isAdmin: true };
      },
      signOut: function () { return sb.auth.signOut(); },
      resetPassword: function (email) { return sb.auth.resetPasswordForEmail(email, { redirectTo: C.PORTAL_URL + '/admin/' }).then(chk); },

      listTests: async function () {
        var d = chk(await sb.from('tests').select('id,code,name,description,active,updated_at,definition').order('created_at'));
        return d.map(function (t) { var o = Object.assign({}, t, { nq: countQ(t.definition) }); delete o.definition; return o; });
      },
      getTest: async function (id) { return chk(await sb.from('tests').select('*').eq('id', id).single()); },
      saveTest: async function (t) {
        var row = { code: t.code, name: t.name, description: t.description, active: t.active !== false, definition: t.definition };
        if (t.id) return chk(await sb.from('tests').update(row).eq('id', t.id).select().single());
        return chk(await sb.from('tests').insert(row).select().single());
      },
      deleteTest: async function (id) {
        var r = await sb.from('tests').delete().eq('id', id);
        if (r.error && /foreign key/i.test(r.error.message)) throw fail('IN_USE', 'Tes ini sudah dipakai di sesi klien. Nonaktifkan saja.');
        return chk(r);
      },
      listSessions: async function () {
        var d = [], step = 1000;
        for (var from = 0; from < 10000; from += step) {
          var part = chk(await sb.from('sessions').select('id,token,test_id,psychologist_id,client_name,client_phone,client_email,note,status,expires_at,identity,started_at,submitted_at,released_at,sent_at,report_no,created_at,package_id,position,tests(name,code),answers(count)').order('created_at', { ascending: false }).range(from, from + step - 1));
          d = d.concat(part); if (part.length < step) break;
        }
        return d.map(function (s) { s.test = s.tests || {}; s.answered = (s.answers && s.answers[0] && s.answers[0].count) || 0; delete s.tests; delete s.answers; return s; });
      },
      listPackages: async function () { return chk(await sb.from('packages').select('*').order('created_at', { ascending: false })); },
      createPackage: async function (obj, testIds) {
        var pk = null;
        for (var i = 0; i < 4 && !pk; i++) {
          var r = await sb.from('packages').insert(Object.assign({ token: newToken() }, obj)).select().single();
          if (!r.error) pk = r.data; else if (!/duplicate|unique/i.test(r.error.message)) chk(r);
        }
        if (!pk) throw fail('TOKEN', 'Gagal membuat token unik, coba lagi.');
        var made = null;
        for (var j = 0; j < 4 && !made; j++) {
          var rows = testIds.map(function (tid, k) { return { token: newToken(), test_id: tid, package_id: pk.id, position: k + 1, psychologist_id: obj.psychologist_id || null, client_name: obj.client_name, client_phone: obj.client_phone || null, client_email: obj.client_email || null, note: obj.note || null, expires_at: obj.expires_at || null }; });
          var r2 = await sb.from('sessions').insert(rows).select();
          if (!r2.error) made = r2.data; else if (!/duplicate|unique/i.test(r2.error.message)) { await sb.from('packages').delete().eq('id', pk.id); chk(r2); }
        }
        if (!made) { await sb.from('packages').delete().eq('id', pk.id); throw fail('TOKEN', 'Gagal membuat token unik, coba lagi.'); }
        return { pkg: pk, sessions: made };
      },
      createPackages: async function (objs, testIds) {
        var pks = null;
        for (var i = 0; i < 4 && !pks; i++) {
          var r = await sb.from('packages').insert(objs.map(function (o) { return Object.assign({ token: newToken() }, o); })).select();
          if (!r.error) pks = r.data; else if (!/duplicate|unique/i.test(r.error.message)) chk(r);
        }
        if (!pks) throw fail('TOKEN', 'Gagal membuat token unik, coba lagi.');
        var ids = pks.map(function (x) { return x.id; }), rows = [];
        pks.forEach(function (pk) { testIds.forEach(function (tid, k) { rows.push({ token: newToken(), test_id: tid, package_id: pk.id, position: k + 1, psychologist_id: pk.psychologist_id || null, client_name: pk.client_name, client_phone: pk.client_phone || null, client_email: pk.client_email || null, note: pk.note || null, expires_at: pk.expires_at || null }); }); });
        var made = null;
        for (var j = 0; j < 4 && !made; j++) {
          rows.forEach(function (x) { x.token = newToken(); });
          var r2 = await sb.from('sessions').insert(rows).select();
          if (!r2.error) made = r2.data; else if (!/duplicate|unique/i.test(r2.error.message)) { await sb.from('packages').delete().in('id', ids); chk(r2); }
        }
        if (!made) { await sb.from('packages').delete().in('id', ids); throw fail('TOKEN', 'Gagal membuat token unik, coba lagi.'); }
        return pks.map(function (pk) { return { pkg: pk, sessions: made.filter(function (x) { return x.package_id === pk.id; }) }; });
      },
      updatePackage: async function (id, patch) { return chk(await sb.from('packages').update(patch).eq('id', id).select().single()); },
      getSession: async function (id) { return chk(await sb.from('sessions').select('*').eq('id', id).single()); },
      createSession: async function (obj) {
        for (var i = 0; i < 4; i++) {
          var r = await sb.from('sessions').insert(Object.assign({ token: newToken() }, obj)).select().single();
          if (!r.error) return r.data;
          if (!/duplicate|unique/i.test(r.error.message)) chk(r);
        }
        throw fail('TOKEN', 'Gagal membuat token unik, coba lagi.');
      },
      createSessions: async function (objs) {
        for (var i = 0; i < 4; i++) {
          var rows = objs.map(function (o) { return Object.assign({ token: newToken() }, o); });
          var r = await sb.from('sessions').insert(rows).select();
          if (!r.error) return r.data;
          if (!/duplicate|unique/i.test(r.error.message)) chk(r);
        }
        throw fail('TOKEN', 'Gagal membuat token unik, coba lagi.');
      },
      updateSession: async function (id, patch) { return chk(await sb.from('sessions').update(patch).eq('id', id).select().single()); },
      deleteSession: async function (id) { return chk(await sb.from('sessions').delete().eq('id', id)); },
      deleteSessions: async function (ids) { for (var i = 0; i < ids.length; i += 200) chk(await sb.from('sessions').delete().in('id', ids.slice(i, i + 200))); return true; },
      updateSessions: async function (ids, patch) { for (var i = 0; i < ids.length; i += 200) chk(await sb.from('sessions').update(patch).in('id', ids.slice(i, i + 200))); return true; },
      saveAnswers: async function (sid, obj) {
        var up = [], del = [];
        Object.keys(obj).forEach(function (k) { if (obj[k] === null) del.push(k); else up.push({ session_id: sid, question_id: k, value: obj[k], updated_at: new Date().toISOString() }); });
        for (var i = 0; i < up.length; i += 300) chk(await sb.from('answers').upsert(up.slice(i, i + 300), { onConflict: 'session_id,question_id' }));
        if (del.length) chk(await sb.from('answers').delete().eq('session_id', sid).in('question_id', del));
        return true;
      },
      getAnswers: async function (sid) {
        var d = chk(await sb.from('answers').select('question_id,value').eq('session_id', sid));
        var o = {}; d.forEach(function (r) { o[r.question_id] = r.value; }); return o;
      },
      release: function (id, report) { return rpc('admin_release', { p_session: id, p_report: report }); },
      listPsychologists: async function () { return chk(await sb.from('psychologists').select('*').order('created_at')); },
      savePsychologist: async function (p) {
        var row = { name: p.name, license: p.license, city: p.city, active: p.active !== false };
        if (p.id) return chk(await sb.from('psychologists').update(row).eq('id', p.id).select().single());
        return chk(await sb.from('psychologists').insert(row).select().single());
      },
      deletePsychologist: async function (id) { return chk(await sb.from('psychologists').delete().eq('id', id)); },
      uploadImage: async function (file) {
        if (file.size > 3 * 1024 * 1024) throw fail('TOO_BIG', 'Ukuran gambar maksimal 3 MB.');
        var ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
        var path = new Date().toISOString().slice(0, 7) + '/' + Date.now() + '-' + randomPart(6).toLowerCase() + '.' + ext;
        chk(await sb.storage.from('soal').upload(path, file, { cacheControl: '31536000', upsert: false }));
        return sb.storage.from('soal').getPublicUrl(path).data.publicUrl;
      }
    };
  }

  var api;
  try { api = DEMO ? DemoBackend() : SupabaseBackend(); }
  catch (e) { api = { mode: 'error', error: e }; }
  api.isDemo = DEMO;
  api.newToken = newToken;
  api.uuid = uuid;
  api.errorText = function (e) {
    var c = e && e.code;
    return ({
      TOKEN_INVALID: 'Token tidak ditemukan. Periksa kembali token Anda.',
      TOKEN_EXPIRED: 'Masa berlaku token sudah habis. Silakan hubungi tim ACEA untuk token baru.',
      SESSION_CLOSED: 'Sesi asesmen ini sudah ditutup.',
      NOT_ADMIN: 'Akun ini tidak memiliki akses admin.',
      PAYLOAD_TOO_LARGE: 'Jawaban terlalu panjang.',
      IDENTITY_INCOMPLETE: 'Data diri belum lengkap. Nama, tanggal lahir, jenis kelamin, pendidikan, pekerjaan, No. WhatsApp, dan email wajib diisi.'
    })[c] || (e && e.message) || 'Terjadi kesalahan. Coba lagi.';
  };
  window.ACEA_API = api;
})();
