/* =====================================================================
   ACEA Portal Asesmen — skoring, penyusunan & tampilan laporan
   ===================================================================== */
(function () {
  'use strict';
  var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function round(n, d) { var p = Math.pow(10, d || 0); return Math.round(n * p) / p; }
  function fmtDT(d) {
    if (!d) return '–'; var x = new Date(d); if (isNaN(x)) return '–';
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    return x.getDate() + ' ' + MONTHS[x.getMonth()] + ' ' + x.getFullYear() + ', ' + p2(x.getHours()) + '.' + p2(x.getMinutes());
  }
  function fmtDur(a, b) {
    if (!a || !b) return '–'; var ms = new Date(b) - new Date(a); if (isNaN(ms) || ms < 0) return '–';
    var m = Math.round(ms / 60000); if (m < 1) return 'kurang dari 1 menit';
    var h = Math.floor(m / 60), mm = m % 60; return (h ? h + ' jam ' : '') + (mm || !h ? mm + ' menit' : '').trim();
  }
  var SHORTNAME = function (n) { var i = String(n || '').indexOf(' — '); return i >= 0 ? n.slice(i + 3) : n; };
  var CLC = ['#364C84', '#6F8BCB', '#8FA32B', '#4F7A9E', '#C26A1B', '#7A68B0', '#2E8B8B', '#B5546B'];
  function fmtDate(d) {
    if (!d) return '';
    var x = (d instanceof Date) ? d : new Date(String(d).length === 10 ? d + 'T00:00:00' : d);
    if (isNaN(x)) return String(d);
    return x.getDate() + ' ' + MONTHS[x.getMonth()] + ' ' + x.getFullYear();
  }
  function age(birth, at) {
    if (!birth) return '';
    var b = new Date(birth + 'T00:00:00'), a = at ? new Date(at) : new Date();
    if (isNaN(b)) return '';
    var m = (a.getFullYear() - b.getFullYear()) * 12 + (a.getMonth() - b.getMonth()) - (a.getDate() < b.getDate() ? 1 : 0);
    if (m < 0) return '';
    return Math.floor(m / 12) + ' tahun ' + (m % 12) + ' bulan';
  }

  /* ------------------------------------------------------------ SKORING */
  function pickRange(ranges, x) {
    var rs = (ranges || []).slice().sort(function (a, b) { return num(a.min) - num(b.min); });
    var hit = null, idx = -1;
    rs.forEach(function (r, i) { if (x >= num(r.min)) { hit = r; idx = i; } });
    if (!hit && rs.length) { hit = rs[0]; idx = 0; }
    return hit ? { label: hit.label, explanation: hit.explanation || '', flag: !!hit.flag, index: idx, labels: rs.map(function (r) { return r.label; }) } : null;
  }
  function confFor(list, key) {
    list = list || [];
    return list.find(function (c) { return c.target === key; }) || (key !== 'total' ? list.find(function (c) { return c.target === '*'; }) : null) || null;
  }
  /* norma: boleh dibedakan per rentang usia (tahun) */
  function normFor(list, key, ageY) {
    var cands = (list || []).filter(function (n) { return n.target === key || (n.target === '*' && key !== 'total'); });
    if (!cands.length) return null;
    var withAge = cands.filter(function (n) { return n.age_min != null && n.age_min !== '' || n.age_max != null && n.age_max !== ''; });
    if (ageY != null && withAge.length) {
      var hit = withAge.find(function (n) { return (n.age_min === '' || n.age_min == null || ageY >= +n.age_min) && (n.age_max === '' || n.age_max == null || ageY < +n.age_max + 1); });
      if (hit) return hit;
    }
    return cands.find(function (n) { return withAge.indexOf(n) < 0; }) || cands[0];
  }
  function lookupNorm(norm, x) {
    var rows = (norm.table || []).map(function (r) { return [num(r[0]), num(r[1])]; }).sort(function (a, b) { return a[0] - b[0]; });
    if (!rows.length) return null;
    var v = rows[0][1]; rows.forEach(function (r) { if (x >= r[0]) v = r[1]; });
    return v;
  }
  function normText(s) { return String(s == null ? '' : s).toLowerCase().replace(/[’']/g, '').replace(/[.,;:!?"()\[\]]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function textScore(q, a) {
    var keys = q.keys || []; if (!keys.length || a == null || a === '') return 0;
    var t = normText(a), tn = t.replace(',', '.'), best = 0;
    keys.forEach(function (k) {
      var kv = normText(k.answer), sc = num(k.score == null ? 1 : k.score), hit = false;
      if (kv === '') return;
      if (isFinite(+tn) && isFinite(+kv.replace(',', '.')) && tn !== '') hit = +tn === +kv.replace(',', '.');
      else hit = t === kv;
      if (hit && sc > best) best = sc;
    });
    return best;
  }
  /* --- Kraepelin: lajur angka acak dengan seed --- */
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function kraepelinColumn(cfg, col) { var r = rng((+cfg.seed || 12345) + col * 7919), n = +cfg.digits || 60, d = []; for (var i = 0; i < n; i++) d.push(1 + Math.floor(r() * 9)); return d; }
  function kraepelinStats(cfg, val, paper) {
    if (cfg && cfg.method === 'classic') return kraepelinClassic(cfg, val, paper);
    var cols = [];
    if (paper && paper.length) cols = paper.map(function (c) { return { n: num(c.n), err: num(c.err), correct: num(c.n) - num(c.err) }; });
    else {
      var C = +cfg.columns || 50, arr = Array.isArray(val) ? val : [];
      for (var c = 0; c < Math.min(C, arr.length); c++) {
        var dg = kraepelinColumn(cfg, c), typed = String(arr[c] || ''), ok = 0, bad = 0;
        for (var i = 0; i < typed.length && i < dg.length - 1; i++) { if (+typed[i] === (dg[i] + dg[i + 1]) % 10) ok++; else bad++; }
        cols.push({ n: Math.min(typed.length, dg.length - 1), err: bad, correct: ok });
      }
    }
    if (!cols.length) return null;
    var ns = cols.map(function (x) { return x.n; }), N = ns.length, mean = ns.reduce(function (a, b) { return a + b; }, 0) / N;
    var xm = (N - 1) / 2, sxy = 0, sxx = 0; ns.forEach(function (y, i) { sxy += (i - xm) * (y - mean); sxx += (i - xm) * (i - xm); });
    return { cols: cols, PANKER: round(mean, 2), TIANKER: cols.reduce(function (a, b) { return a + b.err; }, 0), JANKER: Math.max.apply(null, ns) - Math.min.apply(null, ns), HANKER: sxx ? round(sxy / sxx, 3) : 0, TOTAL: ns.reduce(function (a, b) { return a + b; }, 0) };
  }


  /* --- Kraepelin metode klasik (UI / UGM): Y = jumlah benar per lajur --- */
  function kraepelinClassic(cfg, val, paper) {
    var cols = [];
    if (paper && paper.length) cols = paper.map(function (c) { var n = num(c.n), er = num(c.err), sk = num(c.skip); return { n: n, err: er, skip: sk, correct: Math.max(0, n - er) }; });
    else {
      var C = +cfg.columns || 50, arr = Array.isArray(val) ? val : [];
      for (var c = 0; c < Math.min(C, arr.length); c++) {
        var dg = kraepelinColumn(cfg, c), typed = String(arr[c] || ''), ok = 0, bad = 0;
        for (var i = 0; i < typed.length && i < dg.length - 1; i++) { if (+typed[i] === (dg[i] + dg[i + 1]) % 10) ok++; else bad++; }
        cols.push({ n: ok + bad, err: bad, skip: 0, correct: ok });
      }
    }
    if (!cols.length) return null;
    var N = cols.length, ys = cols.map(function (x) { return x.correct; }), sum = ys.reduce(function (a, b) { return a + b; }, 0), mean = sum / N;
    var xm = (N + 1) / 2, sxy = 0, sxx = 0; ys.forEach(function (y, i) { sxy += (i + 1 - xm) * (y - mean); sxx += (i + 1 - xm) * (i + 1 - xm); });
    var b = sxx ? sxy / sxx : 0, a = mean - b * xm;
    var ad = ys.reduce(function (t, y) { return t + Math.abs(y - mean); }, 0) / N;
    var sd = Math.sqrt(ys.reduce(function (t, y) { return t + (y - mean) * (y - mean); }, 0) / N);
    var srt = ys.slice().sort(function (p, q) { return p - q; }), med = N % 2 ? srt[(N - 1) / 2] : (srt[N / 2 - 1] + srt[N / 2]) / 2;
    cols.forEach(function (c, i) { c.est = a + b * (i + 1); c.diff = c.correct - c.est; });
    var mn = srt[0], mx = srt[N - 1];
    return {
      classic: true, cols: cols, N: N,
      PANKER: round(mean, 2), JANKER: round(ad, 2), JANKER_R: mx - mn, HANKER: round(b * N, 2),
      TIANKER: cols.reduce(function (t, c) { return t + c.err + (c.skip || 0); }, 0), TOTAL: sum,
      wrong: cols.reduce(function (t, c) { return t + c.err; }, 0), skipped: cols.reduce(function (t, c) { return t + (c.skip || 0); }, 0),
      stat: { min: mn, max: mx, range: mx - mn, median: med, sd: round(sd, 2), b: round(b, 4), y0: round(a, 2), yN: round(a + b * N, 2) }
    };
  }
  /* --- norma Kraepelin per kelompok (pendidikan / jurusan / jenis kelamin) --- */
  var KLABEL = ['Kurang Sekali', 'Kurang', 'Sedang', 'Baik', 'Baik Sekali'];   /* urut naik */
  function kautoGroup(idt) {
    idt = idt || {}; var g = { edu: '', jur: '', sex: '' }, jk = String(idt.jenis_kelamin || ''), pd = String(idt.pendidikan || '');
    if (/^(l|laki|pria)/i.test(jk)) g.sex = 'L'; else if (/^(p|perempuan|wanita)/i.test(jk)) g.sex = 'P';
    if (/\bs[23]\b|magister|doktor|pascasarjana/i.test(pd)) g.edu = 's';
    else if (/\bs1\b|\bd[1-4]\b|sarjana|diploma/i.test(pd)) g.edu = 'sm';
    else if (/smea/i.test(pd)) g.edu = 'smea'; else if (/stm/i.test(pd)) g.edu = 'stm';
    else if (/sma|smk|smu|\bma\b|sederajat/i.test(pd)) g.edu = 'smu';
    return g;
  }
  function kpick(rows, g) {
    g = g || {}; var best = null, bs = -1e9;
    (rows || []).forEach(function (r) {
      if (!g.edu || r.edu !== g.edu) return;
      var sc = 0;
      if (r.jur) { if (g.jur) { if (r.jur === g.jur) sc += 2; else return; } else sc -= 0.5; }
      if (r.sex) { if (g.sex) { if (r.sex === g.sex) sc += 1; else return; } else sc -= 0.5; }
      if (sc > bs) { bs = sc; best = r; }
    });
    return best;
  }
  function kcat(row, dir, x, expl) {
    var c = row.cuts, lv; /* lv 4 = Baik Sekali ... 0 = Kurang Sekali */
    if (dir === 'hi') lv = x >= c[0] ? 4 : x >= c[1] ? 3 : x >= c[2] ? 2 : x >= c[3] ? 1 : 0;
    else lv = x <= c[0] ? 4 : x <= c[1] ? 3 : x <= c[2] ? 2 : x <= c[3] ? 1 : 0;
    var label = KLABEL[lv];
    return { label: label, explanation: (expl && expl[label]) || '', flag: false, index: lv, labels: KLABEL.slice() };
  }
  var KGROUP_NAME = { smea: 'SMEA', stm: 'STM', smu: 'SMU', sm: 'Sarjana Muda', s: 'Sarjana' };
  function kgroupText(row) { return row ? (row.label || ((KGROUP_NAME[row.edu] || row.edu) + (row.jur ? ' ' + row.jur.toUpperCase() : '') + (row.sex ? (row.sex === 'L' ? ' (putra)' : ' (putri)') : ''))) : ''; }

  function score(def, answers, ctx) {
    def = def || {}; answers = answers || {}; ctx = ctx || {};
    var sc = def.scoring || {}, mult = num(sc.multiplier) || 1, asc = sc.order === 'asc';
    var dims = (sc.dimensions || []).slice();
    var acc = {}; function A(k) { return acc[k] = acc[k] || { raw: 0, max: 0, min: 0, answered: 0, items: 0 }; }
    dims.forEach(function (d) { A(d.key); });
    var total = { raw: 0, max: 0 }, nAnswered = 0, nItems = 0, kre = null, textItems = [], AB = { c: 0, w: 0, b: 0 }, hasAb = false;
    /* hitung benar / salah / kosong untuk soal yang punya kunci benar-salah (tes inteligensi) */
    function ab(dk, st) { hasAb = true; var a = A(dk); a.ab = a.ab || { c: 0, w: 0, b: 0 }; a.ab[st]++; AB[st]++; }
    (def.sections || []).forEach(function (s) {
      (s.questions || []).forEach(function (q) {
        if (q.type === 'info') return;
        var a = answers[q.id], opts = q.options || [];
        var given = !(a == null || a === '' || (Array.isArray(a) && !a.length));
        if (q.type === 'kraepelin') {
          kre = kraepelinStats(q.config || {}, given ? a : answers[q.id + '__partial'], answers.__kraepelin);
          nItems++; if (kre) nAnswered++;
          return;
        }
        nItems++;
        if (q.type === 'text') {
          var tmax = (q.keys || []).reduce(function (m, k) { return Math.max(m, num(k.score == null ? 1 : k.score)); }, 0);
          var dk = q.dimension || '_';
          if (tmax > 0) { A(dk).max += tmax; A(dk).items++; total.max += tmax; }
          var isc = answers.__itemscore && answers.__itemscore[q.id];
          if (given || (isc !== undefined && isc !== '')) { var ts = (isc !== undefined && isc !== '' && isFinite(+isc)) ? +isc : textScore(q, a); nAnswered++; if (tmax > 0) ab(dk, ts > 0 ? 'c' : 'w'); A(dk).raw += ts; A(dk).answered++; total.raw += ts; }
          if (tmax > 0 && !(given || (isc !== undefined && isc !== ''))) ab(dk, 'b');
          if (tmax > 0) textItems.push({ id: q.id, text: q.text, answer: given ? a : '', auto: given ? textScore(q, a) : 0, manual: isc, max: tmax });
          return;
        }
        if (q.type === 'ranking') {
          opts.forEach(function (o) { var d = o.dimension || q.dimension || '_'; A(d).max += opts.length; A(d).min += 1; A(d).items++; });
          if (Array.isArray(a) && a.length) {
            nAnswered++;
            opts.forEach(function (o) {
              var d = o.dimension || q.dimension || '_', pos = a.indexOf(o.id), rank = pos >= 0 ? pos + 1 : opts.length;
              A(d).raw += rank; A(d).answered++;
            });
          }
          return;
        }
        if (q.type === 'multi' && q.scoring === 'exact') {
          var pts = num(q.points) || 1, keyIds = opts.filter(function (o) { return num(o.score) > 0; }).map(function (o) { return o.id; }).sort();
          var dm = q.dimension || '_'; A(dm).max += pts; A(dm).items++; total.max += pts;
          if (given) {
            nAnswered++;
            var got = (Array.isArray(a) ? a : [a]).slice().sort();
            var hit = keyIds.length && got.length === keyIds.length && got.every(function (x, i) { return x === keyIds[i]; });
            if (hit) { A(dm).raw += pts; total.raw += pts; }
            A(dm).answered++; ab(dm, hit ? 'c' : 'w');
          } else ab(dm, 'b');
          return;
        }
        var perDimMax = {}, qMax = 0;
        opts.forEach(function (o) {
          var d = o.dimension || q.dimension || '_', v = num(o.score);
          if (q.type === 'multi') { if (v > 0) { perDimMax[d] = (perDimMax[d] || 0) + v; qMax += v; } }
          else { perDimMax[d] = Math.max(perDimMax[d] || 0, v); qMax = Math.max(qMax, v); }
        });
        Object.keys(perDimMax).forEach(function (d) { A(d).max += perDimMax[d]; A(d).items++; });
        total.max += qMax;
        var isAb = q.type !== 'likert' && opts.some(function (o) { return num(o.score) > 0; }) && opts.some(function (o) { return num(o.score) === 0; }) && !opts.some(function (o) { return o.dimension; });
        if (isAb) { var abd = q.dimension || '_'; if (!given) ab(abd, 'b'); else { var ch = (Array.isArray(a) ? a : [a]).map(function (id) { return opts.find(function (x) { return x.id === id; }); }).filter(Boolean); ab(abd, ch.length && ch.reduce(function (t, o) { return t + num(o.score); }, 0) > 0 ? 'c' : 'w'); } }
        if (!given) return;
        nAnswered++;
        (Array.isArray(a) ? a : [a]).forEach(function (id) {
          var o = opts.find(function (x) { return x.id === id; }); if (!o) return;
          var d = o.dimension || q.dimension || '_', v = num(o.score);
          A(d).raw += v; A(d).answered++; total.raw += v;
        });
      });
    });
    /* Kraepelin → dimensi PANKER/TIANKER/JANKER/HANKER/TOTAL bila ada */
    if (kre) ['PANKER', 'TIANKER', 'JANKER', 'JANKER_R', 'HANKER', 'TOTAL'].forEach(function (k) { if (acc[k]) { acc[k].raw = kre[k]; acc[k].max = 0; } });
    /* koreksi skor manual oleh psikolog */
    var ov = answers.__override && typeof answers.__override === 'object' ? answers.__override : null;
    if (ov) {
      var KM = ['PANKER', 'TIANKER', 'JANKER', 'JANKER_R', 'HANKER', 'TOTAL'];
      Object.keys(ov).forEach(function (k) {
        if (k === 'total' || ov[k] === '' || ov[k] == null || !isFinite(+ov[k])) return;
        var before = A(k).raw; A(k).raw = +ov[k];
        if (!(kre && KM.indexOf(k) >= 0) && k !== '_') total.raw += +ov[k] - before;   /* total ikut berubah sebesar selisih koreksi */
      });
      if (ov.total !== '' && ov.total != null && isFinite(+ov.total)) total.raw = +ov.total;
    }
    var ageY = ctx.age != null ? ctx.age : null;
    var kg = Object.assign({}, kautoGroup(ctx.identity), (answers.__kgroup && typeof answers.__kgroup === 'object') ? answers.__kgroup : {});
    Object.keys(kg).forEach(function (k) { if (kg[k] === '' || kg[k] == null) { var au = kautoGroup(ctx.identity)[k]; kg[k] = au || ''; } });
    var dcfg = {}; dims.forEach(function (d) { dcfg[d.key] = d; });
    function finish(key, o) {
      var rev = false, orig = null;
      if (dcfg[key] && dcfg[key].reverse && nAnswered > 0 && o.max > 0 && !(ov && ov[key] !== undefined && ov[key] !== '' && ov[key] != null)) { orig = o.raw; rev = true; o = Object.assign({}, o, { raw: o.max - o.raw }); }
      var r = { key: key, raw: round(o.raw, 3), score: round(o.raw * mult, 2), max: round(o.max * mult, 2), min: round((o.min || 0) * mult, 2) };
      r.percent = r.max > 0 ? round((asc ? (r.max - r.score) / Math.max(1, r.max - r.min) : r.score / r.max) * 100, 1) : 0;
      var n = normFor(sc.norms, key, ageY);
      r.standard = n ? lookupNorm(n, r.score) : null;
      r.standard_name = n ? (n.name || 'Skor standar') : '';
      var c = confFor(sc.categories, key);
      if (c) {
        var basis = c.basis || 'score';
        var x = basis === 'percent' ? r.percent : (basis === 'standard' && r.standard != null ? r.standard : r.score);
        r.category = pickRange(c.ranges, x);
      } else r.category = null;
      var kn = kre && sc.knorms && sc.knorms[key];
      if (kn) {
        var row = kpick(kn.rows, kg);
        if (row) { r.category = kcat(row, kn.dir, r.score, kn.explain); r.norm_group = kgroupText(row); }
        else { r.category = null; r.norm_group = ''; }
      }
      r.overridden = !!(ov && ov[key] !== undefined && ov[key] !== '');
      if (rev) { r.reversed = true; r.original = round(orig * mult, 2); }
      var abx = key === 'total' ? (hasAb ? AB : null) : o.ab; if (abx) { r.correct = abx.c; r.wrong = abx.w; r.blank = abx.b; }
      return r;
    }
    var out = { kgroup: kg, hasAbility: hasAb, dims: {}, total: finish('total', total), answered: nAnswered, items: nItems, list: [], order: asc ? 'asc' : 'desc', kraepelin: kre, textItems: textItems };
    dims.forEach(function (d) {
      var r = finish(d.key, acc[d.key]);
      r.name = d.name; r.short = d.short || d.key; r.description = d.description || ''; r.extra = d.extra || '';
      out.dims[d.key] = r; out.list.push(r);
    });
    var order = out.list.map(function (r, i) { return { r: r, i: i }; })
      .sort(function (a, b) { return (asc ? a.r.score - b.r.score : b.r.score - a.r.score) || a.i - b.i; }).map(function (x) { return x.r; });
    order.forEach(function (r, i) {
      r.rank = i + 1;
      r.tie = (i > 0 && order[i - 1].score === r.score) || (i < order.length - 1 && order[i + 1].score === r.score);
    });
    out.ordered = order;
    /* kelompok dimensi (mis. PAPI: rata-rata skor per kelompok) */
    out.groups = (sc.groups || []).map(function (g) {
      var vals = (g.dims || []).map(function (k) { return out.dims[k] ? out.dims[k].raw : null; }).filter(function (v) { return v != null; });
      var avg = vals.length ? round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length, 1) : 0;
      return { key: g.key, name: g.name, description: g.description || '', dims: g.dims || [], avg: avg, category: pickRange(g.ranges || sc.group_ranges, Math.round(avg)), parts: (g.dims || []).map(function (k) { return out.dims[k] ? { short: out.dims[k].short, raw: out.dims[k].raw } : null; }).filter(Boolean) };
    });
    out.flags = out.list.filter(function (r) { return r.category && r.category.flag; });
    if (out.total.category && out.total.category.flag) out.flags.push(out.total);
    return out;
  }
  function ageYears(birth, at) {
    if (!birth) return null; var b = new Date(birth + 'T00:00:00'), a = at ? new Date(at) : new Date(); if (isNaN(b)) return null;
    return (a - b) / (365.2425 * 864e5);
  }

  /* ------------------------------------------------- PLACEHOLDER TEKS */
  /* ---- Holland RIASEC: konsistensi, interpretasi & profesi dari tabel di scoring.riasec ---- */
  function riasecText(k, ctx) {
    var R = ctx.def && ctx.def.scoring && ctx.def.scoring.riasec, o = ctx.scores.ordered;
    if (!R) return '';
    var L = o.slice(0, 3).map(function (x) { return x.key; }), c2 = L.slice(0, 2).join(''), c3 = L.join('');
    function trimEnd(t) { return String(t || '').replace(/[\s,;]+$/, ''); }
    var t1 = (R.types || {})[L[0]] || {}, cb = (R.combo2 || {})[c2];
    if (k === 'riasec_kode2') return c2;
    if (k === 'riasec_nama3') return L.map(function (x) { return (R.names && R.names[x]) || x; }).join(', ');
    if (k === 'riasec_konsistensi') return (R.consistency || {})[c2] || '-';
    if (k === 'riasec_deskripsi') return (cb && cb.desc) || t1.desc || '';
    var t2 = (R.types || {})[L[1]] || {}, nm = function (x) { return (R.names && R.names[x]) || x; };
    if (k === 'riasec_nama1') return nm(L[0]);
    if (k === 'riasec_nama2') return nm(L[1]);
    if (k === 'riasec_deskripsi1') return t1.desc || '';
    if (k === 'riasec_deskripsi2') return (cb && cb.desc) || t2.desc || '';
    if (k === 'riasec_konsistensi_arti') {
      var kn = (R.consistency || {})[c2];
      if (kn === 'Tinggi') return 'Konsistensi minat tergolong tinggi: dua tipe teratas saling berdekatan pada model heksagon Holland, sehingga minat cenderung selaras dan arah karier yang diminati relatif jelas.';
      if (kn === 'Sedang') return 'Konsistensi minat tergolong sedang: dua tipe teratas cukup berkaitan pada model heksagon Holland, sehingga minat masih dapat dipadukan dalam satu bidang pekerjaan.';
      if (kn === 'Rendah') return 'Konsistensi minat tergolong rendah: dua tipe teratas saling berjauhan pada model heksagon Holland, sehingga minat cenderung beragam dan perlu dipertimbangkan secara cermat dalam memilih bidang karier.';
      return '';
    }
    if (k === 'riasec_profesi') return [cb && cb.jobs ? trimEnd(cb.jobs) : '', trimEnd(t1.jobs)].filter(Boolean).join(', ');
    if (k === 'riasec_onet') {
      var parts = [];
      if ((R.onet || {})[c3]) parts.push('Kombinasi ' + c3 + ' = ' + R.onet[c3]);
      if ((R.onet || {})[c2]) parts.push('Kombinasi ' + c2 + ' = ' + R.onet[c2]);
      return parts.join('\n');
    }
    return '';
  }
  function fill(tpl, ctx) {
    return String(tpl || '').replace(/\{([a-z_0-9]+)(?::([A-Za-z0-9_\-]+))?\}/g, function (m, k, key) {
      var S = ctx.scores, d;
      if (key) {
        d = key === 'total' ? S.total : S.dims[key];
        if (!d) return m;
        if (k === 'skor') return String(d.score);
        if (k === 'kategori') return d.category ? d.category.label : '-';
        if (k === 'standar') return d.standard != null ? String(d.standard) : String(d.score);
        if (k === 'persen') return String(d.percent);
        if (k === 'benar') return String(d.correct != null ? d.correct : '-');
        if (k === 'salah') return String(d.wrong != null ? d.wrong + (d.blank || 0) : '-');
        if (k === 'kosong') return String(d.blank != null ? d.blank : '-');
        return m;
      }
      var o = S.ordered;
      if (/^riasec_/.test(k)) return riasecText(k, ctx);
      if (k === 'nama') return ctx.nama;
      if (k === 'tes') return ctx.tes;
      if (/^top[1-9]$/.test(k)) { d = o[+k.slice(3) - 1]; return d ? d.name : ''; }
      if (k === 'kode') return o.slice(0, 3).map(function (x) { return x.short; }).join('');
      if (k === 'extra_top3') return o.slice(0, 3).filter(function (x) { return x.extra; }).map(function (x) { return '• ' + x.name + ': ' + x.extra; }).join('\n');
      if (k === 'skor_total') return String(S.total.score);
      return m;
    });
  }

  /* ------------------------------------------------ SUSUN DOKUMEN */
  var IDENT_LABEL = {
    nama: 'Nama lengkap', tanggal_lahir: 'Tanggal lahir', usia: 'Usia', jenis_kelamin: 'Jenis kelamin',
    pendidikan: 'Pendidikan terakhir', instansi: 'Sekolah / Instansi', pekerjaan: 'Pekerjaan', kota: 'Kota domisili',
    no_hp: 'No. HP / WhatsApp', email: 'Email', tanggal_pemeriksaan: 'Tanggal pemeriksaan', no_laporan: 'No. laporan'
  };

  function buildReport(test, session, answers, psy) {
    var def = test.definition || {}, rep = def.report || {};
    var idt = session.identity || {}, examDate = session.submitted_at || session.started_at || new Date().toISOString();
    var S = score(def, answers, { age: ageYears(idt.tanggal_lahir, examDate), identity: idt });
    var ctx = { scores: S, nama: idt.nama || session.client_name || 'Klien', tes: test.name, def: def };
    var blocks = (rep.blocks || []).map(function (b) {
      var B = { type: b.type, title: b.title || '' };
      if (b.hidden) B.hidden = true;
      if (b.type === 'identity') {
        B.items = (b.fields || ['nama', 'tanggal_lahir', 'usia', 'jenis_kelamin', 'tanggal_pemeriksaan', 'no_laporan']).map(function (f) {
          var v = '';
          if (f === 'nama') v = idt.nama || session.client_name;
          else if (f === 'tanggal_lahir') v = fmtDate(idt.tanggal_lahir);
          else if (f === 'usia') v = age(idt.tanggal_lahir, examDate);
          else if (f === 'tanggal_pemeriksaan') v = fmtDate(examDate);
          else if (f === 'no_laporan') v = '{no_laporan}';
          else v = idt[f] || '';
          return { key: f, label: IDENT_LABEL[f] || f, value: v || '-' };
        });
      } else if (b.type === 'test_header') {
        B.title = b.title || ('Hasil Tes ' + test.name);
        B.name = idt.nama || session.client_name || '-'; B.datetime = fmtDT(examDate);
        B.show_extra = b.show_extra !== false;
        B.extra = [['Usia', age(idt.tanggal_lahir, examDate)], ['Jenis kelamin', idt.jenis_kelamin], ['Pendidikan', idt.pendidikan], ['Sekolah / Instansi', idt.instansi]].filter(function (x) { return x[1] && x[1] !== '-'; });
        B.report_no = '{no_laporan}';
      } else if (b.type === 'test_history') {
        B.rows = [{ name: 'Tes ' + test.name, start: fmtDT(session.started_at), end: fmtDT(session.submitted_at), dur: fmtDur(session.started_at, session.submitted_at) }];
      } else if (b.type === 'papi_wheel') {
        var items = [], cls = [];
        (S.groups || []).forEach(function (g, gi) {
          cls.push({ name: String(g.name).toUpperCase(), color: CLC[gi % CLC.length], n: (g.dims || []).length });
          (g.dims || []).forEach(function (k) { var d = S.dims[k]; if (d) items.push({ code: d.short || k, name: SHORTNAME(d.name), score: d.score, max: d.max, rev: !!d.reversed, g: gi }); });
        });
        B.items = items; B.clusters = cls; B.note = b.note || '';
      } else if (b.type === 'grouped_aspects') {
        B.show_summary = b.show_summary !== false;
        B.groups = (S.groups || []).map(function (g, gi) {
          return { name: g.name, color: CLC[gi % CLC.length], avg: g.avg, category: g.category ? g.category.label : '', explanation: g.category ? g.category.explanation : '',
            rows: (g.dims || []).map(function (k) { var d = S.dims[k]; return d ? { code: d.short || k, name: SHORTNAME(d.name), score: d.score, max: d.max, category: d.category ? d.category.label : '', index: d.category ? d.category.index : -1, explanation: d.category ? d.category.explanation : '', reversed: !!d.reversed, original: d.reversed ? d.original : null } : null; }).filter(Boolean) };
        });
      } else if (b.type === 'riasec_table') {
        var RP = (def.scoring && def.scoring.riasec && def.scoring.riasec.profil) || {}, RN = (def.scoring && def.scoring.riasec && def.scoring.riasec.names) || {};
        B.title = b.title || 'MINAT (RIASEC)';
        B.rows = ['R', 'I', 'A', 'S', 'E', 'C'].map(function (L) {
          var d = S.dims[L], p = RP[L] || {};
          var KT = (def.scoring.riasec.kategori || []), kat = '';
          for (var ki = 0; ki < KT.length; ki++) { if (d && d.score <= KT[ki].max) { kat = KT[ki].label; break; } }
          if (!kat && KT.length && d) kat = KT[KT.length - 1].label;
          return { key: L, name: String(RN[L] || L).toUpperCase(), desc: p.desc || '', jobs: p.jobs || '', kategori: kat, rank: d && d.rank <= 3 && S.answered > 0 ? d.rank : '' };
        });
      } else if (b.type === 'kraepelin_krapal') {
        var KK = S.kraepelin; B.classic = !!(KK && KK.classic);
        if (B.classic) {
          var sumN = KK.cols.reduce(function (t, c) { return t + c.n; }, 0);
          B.cols = KK.cols.map(function (c) { return [c.correct, c.err + (c.skip || 0)]; });
          B.mean = KK.PANKER;
          B.stats = [['Titik Puncak (Tertinggi)', KK.stat.max], ['Titik Terendah', KK.stat.min], ['Garis Timbang', KK.PANKER], ['Total Hitungan', sumN], ['Jumlah Jawaban Benar', KK.TOTAL],
            ['Persentase Jawaban Benar', (sumN ? round(KK.TOTAL * 100 / sumN, 2) : 0) + '%'], ['Jumlah Jawaban Salah', KK.wrong + (KK.skipped || 0)], ['Persentase Jawaban Salah', (sumN ? round((KK.wrong + (KK.skipped || 0)) * 100 / sumN, 2) : 0) + '%']];
        } else { B.cols = []; B.stats = []; }
        B.levels = ['KS', 'K', 'S', 'B', 'BS']; B.level_names = ['Kurang sekali', 'Kurang', 'Sedang', 'Baik', 'Baik sekali'];
        B.roles = [['Kecepatan Kerja', 'PANKER'], ['Ketelitian Kerja', 'TIANKER'], ['Keajegan Kerja', 'JANKER'], ['Keajegan Kerja (rentang)', 'JANKER_R'], ['Ketahanan Kerja', 'HANKER']].map(function (x) {
          var d = S.dims[x[1]]; return d && d.category ? { name: x[0], index: d.category.index, label: d.category.label, explanation: d.category.explanation, norm: d.norm_group || '' } : null;
        }).filter(Boolean);
        B.norm_note = (S.kgroup && S.kgroup.text) || '';
        B.show_explanation = b.show_explanation !== false;
      } else if (b.type === 'headline') {
        var d = b.target === 'total' || !b.target ? S.total : S.dims[b.target];
        if (d) {
          B.value = (b.show === 'standard' && d.standard != null) ? d.standard : d.score;
          B.scale_label = b.scale_label || '';
          B.category = d.category ? d.category.label : '';
          B.explanation = d.category ? d.category.explanation : '';
        }
      } else if (b.type === 'psychogram') {
        var keys = (b.dims && b.dims.length) ? b.dims : S.list.map(function (x) { return x.key; });
        var first = keys.map(function (k) { return S.dims[k]; }).find(function (x) { return x && x.category; });
        B.scale = first ? first.category.labels : [];
        B.legend = b.legend || '';
        B.show_score = b.show_score !== false; B.show_explanation = b.show_explanation !== false;
        B.rows = keys.map(function (k) { var d = S.dims[k]; return d ? { name: d.name, description: d.description, index: d.category ? d.category.index : -1, category: d.category ? d.category.label : '', score: d.score, max: d.max, explanation: d.category ? d.category.explanation : '', reversed: !!d.reversed, original: d.reversed ? d.original : null } : null; }).filter(Boolean);
      } else if (b.type === 'ranking') {
        var lst = S.ordered.slice(0, b.limit ? +b.limit : undefined);
        B.extra_label = b.extra_label || '';
        B.code = b.top_code ? S.ordered.slice(0, +b.top_code).map(function (x) { return { short: x.short, name: x.name }; }) : [];
        B.asc = S.order === 'asc';
        B.items = lst.map(function (d) { return { rank: d.rank, name: d.name, short: d.short, score: d.score, max: d.max, percent: d.percent, tie: d.tie, category: d.category ? d.category.label : '', description: d.description, extra: d.extra }; });
      } else if (b.type === 'scores') {
        var ks = (b.dims && b.dims.length) ? b.dims : S.list.map(function (x) { return x.key; });
        B.show_explanation = b.show_explanation !== false;
        B.show_correct = !!b.show_correct && S.hasAbility;
        if (B.show_correct && ks.indexOf('total') < 0) ks = ks.concat(['total']);
        B.rows = ks.map(function (k) { var d = k === 'total' ? S.total : S.dims[k]; return d ? { name: d.name || 'Total', description: d.description || '', score: d.score, max: d.max, standard: d.standard, category: d.category ? d.category.label : '', explanation: d.category ? d.category.explanation : '', norm: d.norm_group || '', correct: d.correct, wrong: d.wrong, blank: d.blank, total: k === 'total' } : null; }).filter(Boolean);
      } else if (b.type === 'kraepelin_chart') {
        var K = S.kraepelin;
        B.classic = !!(K && K.classic);
        B.cols = K ? K.cols.map(function (c) { return B.classic ? [c.correct, c.err] : [c.n, c.err]; }) : [];
        B.reg = K && K.classic ? [K.stat.y0, K.stat.b] : null;
        B.note = b.note || '';
      } else if (b.type === 'kraepelin_stats') {
        var K2 = S.kraepelin; B.rows = [];
        if (K2 && K2.classic) {
          var st = K2.stat;
          B.rows = [['Jumlah lajur', K2.N], ['Total Y (jumlah benar)', K2.TOTAL], ['Y minimum', st.min], ['Y maksimum', st.max], ['Rentang', st.range], ['Median', st.median], ['Standar deviasi', st.sd], ['Koefisien regresi b', st.b], ['Y(0)', st.y0], ['Y(' + K2.N + ')', st.yN], ['Salah', K2.wrong], ['Terlewat', K2.skipped]];
        }
        var grp = {}; ['PANKER', 'JANKER', 'HANKER', 'TIANKER'].forEach(function (k) { var d = S.dims[k]; if (d && d.norm_group) grp[k] = d.norm_group; });
        B.norms = Object.keys(grp).map(function (k) { return [k, grp[k]]; });
      } else if (b.type === 'kraepelin_detail') {
        var K3 = S.kraepelin; B.rows = K3 && K3.classic ? K3.cols.map(function (c, i) { return [i + 1, c.correct, round(c.est, 2), round(c.diff, 2)]; }) : [];
      } else if (b.type === 'groups') {
        B.show_explanation = b.show_explanation !== false;
        B.rows = (S.groups || []).map(function (g) { return { name: g.name, description: g.description, avg: g.avg, category: g.category ? g.category.label : '', explanation: g.category ? g.category.explanation : '', parts: g.parts }; });
      } else if (b.type === 'text') {
        B.style = b.style || '';
        B.body = fill(b.body, ctx);
      } else if (b.type === 'signature') {
        B.city = (psy && psy.city) || '';
        B.date = fmtDate(new Date());
        B.role = 'Psikolog Penanggung Jawab';
        B.name = psy ? psy.name : '';
        B.license = psy ? psy.license : '';
      }
      return B;
    });
    return { version: 1, kgroup: S.kgroup, title: rep.title || 'Laporan Hasil Asesmen', test_name: test.name, exam_date: examDate, report_no: session.report_no || null, blocks: blocks, generated_at: new Date().toISOString() };
  }

  /* ------------------------------------- LAPORAN TERINTEGRASI (>1 tes) */
  /* items: [{ test, session, answers }]; item pertama = sesi utama (identitas klien) */
  function buildCombined(items, psy) {
    var built = items.map(function (it) { return { it: it, doc: buildReport(it.test, it.session, it.answers, psy), S: score(it.test.definition || {}, it.answers, { age: ageYears((it.session.identity || {}).tanggal_lahir, it.session.submitted_at), identity: it.session.identity }) }; });
    var first = built[0].doc, names = built.map(function (b) { return b.it.test.name; });
    var blocks = [];
    var mid = {};
    items.forEach(function (it) { var ii = it.session.identity || {}; Object.keys(ii).forEach(function (k) { if ((mid[k] == null || mid[k] === '') && ii[k] != null && ii[k] !== '') mid[k] = ii[k]; }); });
    var cn = (items.filter(function (it) { return it.session.client_name; })[0] || { session: {} }).session.client_name;
    var msess = Object.assign({}, items[0].session, { identity: mid, client_name: items[0].session.client_name || cn });
    var t0 = items[0].test, d0 = JSON.parse(JSON.stringify(t0.definition || {}));
    d0.report = { title: '', blocks: [{ type: 'identity', fields: ['nama', 'tanggal_lahir', 'usia', 'jenis_kelamin', 'pendidikan', 'pekerjaan', 'instansi', 'tanggal_pemeriksaan', 'no_laporan'] }] };
    var idb = buildReport({ name: t0.name, description: t0.description, definition: d0 }, msess, items[0].answers, psy).blocks[0];
    if (idb) blocks.push(idb);
    var rows = [];
    built.forEach(function (b) {
      var S = b.S, tn = b.it.test.name, pick;
      var withCat = S.list.filter(function (d) { return d.category; });
      if (withCat.length && withCat.length <= 8) pick = withCat;
      else if (withCat.length) { var top = Math.max.apply(null, withCat.map(function (d) { return d.category.index; })); pick = withCat.filter(function (d) { return d.category.index === top || d.category.index === 0; }).slice(0, 8); }
      else pick = S.ordered.slice(0, 3);
      pick.forEach(function (d) { rows.push({ test: tn, name: d.name || d.key, score: d.score, category: d.category ? d.category.label : '' }); });
    });
    blocks.push({ type: 'overview', title: 'Ringkasan Hasil Seluruh Tes', rows: rows });
    built.forEach(function (b, i) {
      blocks.push({ type: 'section_title', label: 'Bagian ' + (i + 1), title: b.it.test.name, subtitle: b.it.test.description || '' });
      b.doc.blocks.forEach(function (bl) { if (['identity', 'signature', 'test_header', 'test_history'].indexOf(bl.type) < 0) blocks.push(bl); });
    });
    blocks.push({ type: 'text', title: 'Kesimpulan Terintegrasi', style: '', body: 'Berdasarkan hasil ' + names.join(' dan ') + ', diperoleh gambaran bahwa …\n\n(Psikolog: padukan temuan antar tes — misalnya kecepatan/ketahanan kerja dengan gaya kerja, kepemimpinan, dan sifat sosial — menjadi satu kesimpulan.)' });
    blocks.push({ type: 'text', title: 'Rekomendasi', style: 'note', body: '(Tuliskan rekomendasi pengembangan / penempatan / tindak lanjut.)' });
    blocks.push({ type: 'test_history', title: 'Riwayat Pengerjaan Tes', rows: items.map(function (it) { return { name: 'Tes ' + it.test.name, start: fmtDT(it.session.started_at), end: fmtDT(it.session.submitted_at), dur: fmtDur(it.session.started_at, it.session.submitted_at) }; }) });
    blocks.push(first.blocks.filter(function (b) { return b.type === 'signature'; })[0] || { type: 'signature', city: '', date: fmtDate(new Date()), role: 'Psikolog Penanggung Jawab', name: psy ? psy.name : '', license: psy ? psy.license : '' });
    return { version: 1, combined: true, session_ids: items.map(function (i) { return i.session.id; }), title: 'Laporan Hasil Asesmen Terintegrasi', test_name: names.join(' + '), exam_date: first.exam_date, report_no: items[0].session.report_no || null, blocks: blocks, generated_at: new Date().toISOString() };
  }

  /* ------------------------------------------------------- TAMPILAN */
  function paras(t) { return String(t || '').split(/\n+/).filter(function (x) { return x.trim(); }).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  var BAR = ['#364C84', '#95B1EE', '#6F8BCB'];
  var TINT = ['#EEF3FD', '#F5F9DC', '#F3F4F8'];

  var _wid = 0;
  function papiWheel(items, cls) {
    var n = items.length; if (!n) return '';
    var W = 460, cx = 230, cy = 230, r0 = 14, r9 = 108, a1r = 114, a2r = 142, b1r = 149, b2r = 175, st = 360 / n, s0 = -90, id = 'wp' + (++_wid) + '_';
    function P(r, deg) { var t = deg * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
    function f(v) { return v.toFixed(1); }
    function ann(ra, rb, d0, d1) { var p1 = P(rb, d0), p2 = P(rb, d1), p3 = P(ra, d1), p4 = P(ra, d0), lg = (d1 - d0) > 180 ? 1 : 0; return 'M' + f(p1[0]) + ' ' + f(p1[1]) + 'A' + rb + ' ' + rb + ' 0 ' + lg + ' 1 ' + f(p2[0]) + ' ' + f(p2[1]) + 'L' + f(p3[0]) + ' ' + f(p3[1]) + 'A' + ra + ' ' + ra + ' 0 ' + lg + ' 0 ' + f(p4[0]) + ' ' + f(p4[1]) + 'Z'; }
    var g = '<svg class="rpt-wheelsvg" viewBox="0 0 ' + W + ' ' + W + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram profil PAPI Kostick">';
    for (var s = 1; s <= 9; s++) g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(r0 + (r9 - r0) * s / 9) + '" fill="' + (s === 9 ? '#F7F9FE' : 'none') + '" stroke="' + (s % 3 === 0 ? '#B7C3E2' : '#DCE2F1') + '" stroke-width="' + (s % 3 === 0 ? 1.1 : .7) + '"/>';
    for (var i = 0; i < n; i++) { var pa = P(r0, s0 + i * st), pb = P(r9, s0 + i * st); g += '<line x1="' + f(pa[0]) + '" y1="' + f(pa[1]) + '" x2="' + f(pb[0]) + '" y2="' + f(pb[1]) + '" stroke="#DCE2F1" stroke-width=".8"/>'; }
    [3, 6, 9].forEach(function (sv) { var q = P(r0 + (r9 - r0) * sv / 9, s0 - 4); g += '<text x="' + f(q[0]) + '" y="' + f(q[1]) + '" font-size="8" fill="#8A93AD" text-anchor="end">' + sv + '</text>'; });
    items.forEach(function (it, i) {
      var d0 = s0 + i * st, d1 = d0 + st, m = (d0 + d1) / 2, col = (cls[it.g] || {}).color || '#364C84', tp = P((a1r + a2r) / 2, m);
      g += '<path d="' + ann(a1r, a2r, d0, d1) + '" fill="' + col + '" stroke="#fff" stroke-width="1.5"/><text x="' + f(tp[0]) + '" y="' + f(tp[1] + 5) + '" font-size="15" font-weight="800" fill="#fff" text-anchor="middle">' + esc(it.code) + '</text>';
    });
    var idx = 0;
    cls.forEach(function (c, ci) {
      var d0 = s0 + idx * st + 1, d1 = s0 + (idx + c.n) * st - 1; idx += c.n; var m = ((d0 + d1) / 2 + 360) % 360, bottom = m > 0 && m < 180, rm = (b1r + b2r) / 2, pid = id + ci;
      g += '<path d="' + ann(b1r, b2r, d0, d1) + '" fill="' + c.color + '" fill-opacity=".13" stroke="' + c.color + '" stroke-width="1"/>';
      var A = P(rm, bottom ? d1 : d0), Bp = P(rm, bottom ? d0 : d1);
      g += '<path id="' + pid + '" d="M' + f(A[0]) + ' ' + f(A[1]) + 'A' + rm + ' ' + rm + ' 0 0 ' + (bottom ? 0 : 1) + ' ' + f(Bp[0]) + ' ' + f(Bp[1]) + '" fill="none"/><text font-size="' + (c.n < 3 ? 8.5 : 10.5) + '" font-weight="800" fill="' + c.color + '" letter-spacing=".4" dominant-baseline="middle"><textPath href="#' + pid + '" startOffset="50%" text-anchor="middle">' + esc(c.name) + '</textPath></text>';
    });
    var pts = items.map(function (it, i) { var q = P(r0 + (r9 - r0) * Math.max(0, Math.min(9, +it.score || 0)) / 9, s0 + i * st + st / 2); return q; });
    g += '<polygon points="' + pts.map(function (q) { return f(q[0]) + ',' + f(q[1]); }).join(' ') + '" fill="#364C84" fill-opacity=".24" stroke="#364C84" stroke-width="2.2" stroke-linejoin="round"/>';
    pts.forEach(function (q, i) { var it = items[i], lp = P(r0 + (r9 - r0) * Math.max(0, Math.min(9, +it.score || 0)) / 9 + 10, s0 + i * st + st / 2); g += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="3.4" fill="#364C84" stroke="#fff" stroke-width="1"/><text x="' + f(lp[0]) + '" y="' + f(lp[1] + 3.5) + '" font-size="9.5" font-weight="700" fill="#1F2A4D" text-anchor="middle">' + esc(it.score) + '</text>'; });
    return g + '</svg>';
  }
  function krapalChart(cols, mean) {
    if (!cols.length) return '<p class="rpt-legend">Belum ada data lajur.</p>';
    var W = 720, H = 270, L = 40, R = 14, T = 12, Bm = 34, n = cols.length;
    var mx = Math.ceil(Math.max.apply(null, cols.map(function (c) { return c[0]; }).concat([5])) / 5) * 5 + 5;
    function X(i) { return L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1)); }
    function Y(v) { return T + (H - T - Bm) * (1 - v / mx); }
    var g = '<div class="rpt-klegend" style="justify-content:center;margin:0 0 4px"><span><i style="background:#364C84"></i>Total jawaban benar</span><span><i style="background:#D9534F;border-radius:50%"></i>Kesalahan</span><span><i style="background:#E0A526"></i>Garis timbang (rata-rata)</span></div>';
    g += '<svg class="rpt-kchart" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grafik kerja Kraepelin">';
    for (var k = 0; k <= mx; k += 5) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(k).toFixed(1) + '" y2="' + Y(k).toFixed(1) + '" stroke="#E3E7F1"/><text x="' + (L - 6) + '" y="' + (Y(k) + 3.5).toFixed(1) + '" font-size="10" text-anchor="end" fill="#6B7390">' + k + '</text>';
    var step = Math.max(1, Math.ceil(n / 25));
    cols.forEach(function (c, i) { if (i % step === 0 || i === n - 1) g += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 16) + '" font-size="9.5" text-anchor="middle" fill="#6B7390">' + (i + 1) + '</text>'; });
    g += '<text x="' + ((W + L) / 2) + '" y="' + (H - 3) + '" font-size="10" text-anchor="middle" fill="#6B7390">Lajur</text>';
    if (mean != null) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(mean).toFixed(1) + '" y2="' + Y(mean).toFixed(1) + '" stroke="#E0A526" stroke-width="2.4"/>';
    var pts = cols.map(function (c, i) { return [X(i), Y(c[0])]; }), d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = .18;
      var c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t], c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
      d += 'C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    g += '<path d="' + d + '" fill="none" stroke="#364C84" stroke-width="2.4" stroke-linejoin="round"/>';
    if (n <= 60) pts.forEach(function (q) { g += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.4" fill="#364C84"/>'; });
    cols.forEach(function (c, i) { if (c[1] > 0) g += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(0).toFixed(1) + '" r="3.6" fill="none" stroke="#D9534F" stroke-width="1.8"/><title>Lajur ' + (i + 1) + ': ' + c[1] + ' salah/terlewat</title>'; });
    return g + '</svg>';
  }
  function kchart(cols, reg, classic) {
    if (!cols.length) return '<p class="rpt-legend">Belum ada data lajur.</p>';
    var W = 680, H = 240, L = 36, R = 10, T = 14, Bm = 30, n = cols.length;
    var mx = Math.max.apply(null, cols.map(function (c) { return Math.max(c[0], c[1]); }).concat([5]));
    mx = Math.ceil(mx / 5) * 5;
    function X(i) { return L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1)); }
    function Y(v) { return T + (H - T - Bm) * (1 - v / mx); }
    var g = '<svg class="rpt-kchart" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grafik jumlah jawaban per lajur">';
    for (var k = 0; k <= 5; k++) { var v = mx * k / 5, y = Y(v); g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#E3E7F1"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" font-size="10" text-anchor="end" fill="#6B7390">' + round(v, 0) + '</text>'; }
    var step = Math.max(1, Math.ceil(n / 12));
    cols.forEach(function (c, i) { if (i % step === 0 || i === n - 1) g += '<text x="' + X(i) + '" y="' + (H - 12) + '" font-size="10" text-anchor="middle" fill="#6B7390">' + (i + 1) + '</text>'; });
    g += '<text x="' + ((W + L) / 2) + '" y="' + (H - 1) + '" font-size="10" text-anchor="middle" fill="#6B7390">Lajur</text>';
    function line(idx, col, w, dash) { return '<polyline fill="none" stroke="' + col + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="4 3"' : '') + ' stroke-linejoin="round" points="' + cols.map(function (c, i) { return X(i).toFixed(1) + ',' + Y(c[idx]).toFixed(1); }).join(' ') + '"/>'; }
    g += line(0, '#364C84', 2.2) + (classic ? '' : line(1, '#D9534F', 1.6, true));
    if (reg) g += '<line x1="' + X(0).toFixed(1) + '" x2="' + X(n - 1).toFixed(1) + '" y1="' + Y(reg[0] + reg[1]).toFixed(1) + '" y2="' + Y(reg[0] + reg[1] * n).toFixed(1) + '" stroke="#C26A1B" stroke-width="1.8" stroke-dasharray="5 3"/>';
    if (n <= 60) cols.forEach(function (c, i) { g += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(c[0]).toFixed(1) + '" r="2.2" fill="#364C84"/>'; });
    g += '</svg>';
    g += classic
      ? '<div class="rpt-klegend"><span><i style="background:#364C84"></i>Y (jumlah benar per lajur)</span>' + (reg ? '<span><i style="background:#C26A1B"></i>Garis regresi</span>' : '') + '</div>'
      : '<div class="rpt-klegend"><span><i style="background:#364C84"></i>Jumlah dikerjakan</span><span><i style="background:#D9534F"></i>Jumlah salah</span></div>';
    return g;
  }

  function render(doc, opt) {
    opt = opt || {};
    var no = doc.report_no || '(diberikan otomatis saat disetujui)';
    var h = '<article class="rpt">';
    h += '<header class="rpt-head"><img src="' + esc(opt.logo || '') + '" alt="ACEA Psychology Center"><div><div class="rpt-kicker">' + (doc.combined ? '' : esc(doc.test_name || '')) + '</div><h1>' + esc(doc.title) + '</h1></div></header>';
    (doc.blocks || []).forEach(function (b) {
      if (b.hidden) return;
      if (b.type === 'identity') {
        h += '<section class="rpt-id">' + (b.items || []).map(function (it) {
          var v = it.key === 'no_laporan' ? no : it.value;
          return '<div><span>' + esc(it.label) + '</span><b>' + esc(v) + '</b></div>';
        }).join('') + '</section>';
      } else if (b.type === 'headline') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title) + '</h2><div class="rpt-hl"><span class="v">' + esc(b.value) + '</span>' +
          (b.scale_label ? '<span class="s">' + esc(b.scale_label) + '</span>' : '') + (b.category ? '<span class="badge">' + esc(b.category) + '</span>' : '') + '</div>' +
          (b.explanation ? '<div class="rpt-expl"><small>Penjelasan</small>' + paras(b.explanation) + '</div>' : '') + '</section>';
      } else if (b.type === 'psychogram') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title) + '</h2>' + (b.legend ? '<p class="rpt-legend">' + esc(b.legend) + '</p>' : '');
        (b.rows || []).forEach(function (r) {
          if (r.hidden) return;
          var sc = (b.show_score !== false && r.score != null && r.max) ? '<b class="sc">Skor ' + esc(r.score) + '</b> dari ' + esc(r.max) + (r.reversed ? ' <i>(skor asli ' + esc(r.original) + ', dibalik)</i>' : '') : '';
          var ex = (b.show_explanation !== false && r.explanation) ? esc(r.explanation) : '';
          h += '<div class="rpt-pg"><div class="n"><b>' + esc(r.name) + '</b>' + (r.description ? '<small>' + esc(r.description) + '</small>' : '') + '</div><div class="scale">' +
            (b.scale || []).map(function (l, i) { return '<span class="' + (i === r.index ? 'on' : '') + '">' + esc(l) + '</span>'; }).join('') + '</div>' +
            ((sc || ex) ? '<div class="x">' + (sc ? '<span class="sk">' + sc + '</span>' : '') + (sc && ex ? ' — ' : '') + ex + '</div>' : '') + '</div>';
        });
        h += '</section>';
      } else if (b.type === 'ranking') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title) + '</h2>';
        if (b.code && b.code.length) h += '<div class="rpt-code">' + b.code.map(function (c) { return '<span>' + esc(c.short) + '</span>'; }).join('') + '<b>' + esc(b.code.map(function (c) { return c.name; }).join(', ')) + '</b></div>';
        (b.items || []).filter(function (x) { return !x.hidden; }).forEach(function (it, i) {
          var c = i % 3;
          h += '<div class="rpt-card" style="background:' + TINT[c] + '"><div class="top"><span class="rk">' + it.rank + '</span><b>' + esc(it.name) + '</b>' +
            (it.tie ? '<span class="tie">skor sama</span>' : '') + '<span class="sc">' + (b.asc ? 'skor ' + esc(it.score) : esc(it.score) + ' dari ' + esc(it.max)) + '</span></div>' +
            '<div class="bar"><i style="width:' + Math.max(2, Math.min(100, it.percent)) + '%;background:' + BAR[c] + '"></i></div>' +
            paras(it.description) + (it.extra ? '<p><b>' + esc(b.extra_label || 'Catatan') + ':</b> ' + esc(it.extra) + '</p>' : '') + '</div>';
        });
        if ((b.items || []).some(function (x) { return x.tie; })) h += '<p class="rpt-legend">Dimensi dengan skor sama ditandai dan ditulis menurut urutan pada lembar soal; urutannya bukan menunjukkan selisih kemampuan.</p>';
        h += '</section>';
      } else if (b.type === 'scores') {
        var bc = b.show_correct;
        h += '<section class="rpt-sec"><h2>' + esc(b.title) + '</h2><table class="rpt-tbl"><thead><tr><th>Aspek</th>' + (bc ? '<th class="num">Benar</th><th class="num">Salah</th>' : '') + '<th>Skor</th><th>Kategori</th></tr></thead><tbody>';
        (b.rows || []).filter(function (x) { return !x.hidden; }).forEach(function (r) {
          h += '<tr' + (r.total ? ' class="tot"' : '') + '><td><b>' + esc(r.name) + '</b>' + (r.description ? '<small>' + esc(r.description) + '</small>' : '') + '</td>' + (bc ? '<td class="num">' + (r.correct != null ? esc(r.correct) : '–') + '</td><td class="num">' + (r.wrong != null ? esc(r.wrong + (r.blank || 0)) + (r.blank ? '<small>' + r.blank + ' tidak dijawab</small>' : '') : '–') + '</td>' : '') + '<td class="num">' + esc(r.score) + (r.max ? '<small>dari ' + esc(r.max) + '</small>' : '') +
            '</td><td>' + (r.category ? '<span class="badge">' + esc(r.category) + '</span>' : '<span class="muted">–</span>') + (b.show_explanation && r.explanation ? '<small>' + esc(r.explanation) + '</small>' : '') + (r.norm ? '<small class="rpt-norm">Norma: ' + esc(r.norm) + '</small>' : '') + '</td></tr>';
        });
        h += '</tbody></table></section>';
      } else if (b.type === 'test_header') {
        h += '<section class="rpt-th"><div class="th-top"><div class="th-id"><div><span>Nama Lengkap</span><b>' + esc(b.name) + '</b></div><div><span>Tanggal Tes</span><b>' + esc(b.datetime) + '</b></div></div><div class="th-conf">DATA BERSIFAT<br>RAHASIA</div></div>' +
          '<div class="th-title">' + esc(b.title || '') + '</div>' + ((b.show_extra !== false && (b.extra || []).length) ? '<div class="th-extra">' + b.extra.map(function (x) { return '<span><i>' + esc(x[0]) + '</i> ' + esc(x[1]) + '</span>'; }).join('') + '</div>' : '') + '</section>';
      } else if (b.type === 'test_history') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Riwayat Pengerjaan Tes') + '</h2><table class="rpt-tbl rpt-hist"><thead><tr><th>Nama Alat Tes</th><th>Mulai</th><th>Selesai</th><th>Durasi Waktu</th></tr></thead><tbody>' +
          (b.rows || []).filter(function (r) { return !r.hidden; }).map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.start) + '</td><td>' + esc(r.end) + '</td><td>' + esc(r.dur) + '</td></tr>'; }).join('') + '</tbody></table></section>';
      } else if (b.type === 'papi_wheel') {
        var its = (b.items || []).filter(function (x) { return !x.hidden; });
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Diagram Profil PAPI Kostick') + '</h2><div class="rpt-wheel"><div class="wh-svg">' + papiWheel(b.items || [], b.clusters || []) + '</div><table class="rpt-tbl wh-tbl"><thead><tr><th>Area</th><th class="num">Kode</th><th class="num">Skor</th></tr></thead><tbody>' +
          its.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="num"><b>' + esc(x.code) + '</b></td><td class="num"><b>' + esc(x.score) + '</b>' + (x.rev ? '*' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          (its.some(function (x) { return x.rev; }) ? '<p class="rpt-legend">* Skor aspek K dan Z dibalik (9 dikurangi skor asli). Skor 0–3 = rendah, 4–6 = sedang, 7–9 = tinggi.</p>' : '<p class="rpt-legend">Skor 0–3 = rendah, 4–6 = sedang, 7–9 = tinggi.</p>') + (b.note ? '<p class="rpt-legend">' + esc(b.note) + '</p>' : '') + '</section>';
      } else if (b.type === 'grouped_aspects') {
        h += '<section class="rpt-sec rpt-ga"><h2>' + esc(b.title || 'Uraian Hasil per Kelompok Aspek') + '</h2>' + (b.groups || []).filter(function (g) { return !g.hidden; }).map(function (g) {
          var rows = (g.rows || []).filter(function (r) { return !r.hidden; });
          return '<div class="ga-g"><div class="ga-bar" style="background:' + g.color + '"><span>' + esc(String(g.name).toUpperCase()) + '</span>' + (g.category ? '<em>rata-rata ' + esc(g.avg) + ' · ' + esc(g.category) + '</em>' : '') + '</div>' +
            rows.map(function (r) { return '<div class="ga-r"><div class="ga-k" style="background:' + g.color + '">' + esc(r.code) + '</div><div class="ga-s">' + esc(r.score) + '</div><div class="ga-t"><b>' + esc(r.name) + '</b>' + (r.category ? '<span class="ga-p l' + r.index + '">' + esc(r.category) + '</span>' : '') + (r.reversed ? '<i class="ga-rv">skor asli ' + esc(r.original) + ', dibalik</i>' : '') + (r.explanation ? '<p>' + esc(r.explanation) + '</p>' : '') + '</div></div>'; }).join('') +
            (b.show_summary !== false && g.explanation ? '<div class="ga-sum" style="border-color:' + g.color + '"><b>Gambaran kelompok:</b> ' + esc(g.explanation) + '</div>' : '') + '</div>';
        }).join('') + '</section>';
      } else if (b.type === 'riasec_table') {
        var hasK = (b.rows || []).some(function (r) { return r.kategori; });
        h += '<section class="rpt-sec rpt-rs"><table class="rs-tbl"><colgroup>' + (hasK ? '<col style="width:17%"><col style="width:59%"><col style="width:14%"><col style="width:10%">' : '<col style="width:19%"><col style="width:71%"><col style="width:10%">') + '</colgroup><thead><tr><th colspan="' + (hasK ? 4 : 3) + '" class="rs-title">' + esc(b.title) + '</th></tr><tr class="rs-h"><th>MINAT</th><th>URAIAN</th>' + (hasK ? '<th>KATEGORI</th>' : '') + '<th><i>RANK</i></th></tr></thead><tbody>' +
          (b.rows || []).filter(function (r) { return !r.hidden; }).map(function (r) {
            return '<tr' + (r.rank ? ' class="rs-top"' : '') + '><td class="rs-n">' + esc(r.name) + '</td><td class="rs-d"><p>' + esc(r.desc) + '</p>' + (r.jobs ? '<p><b>Job Match :</b> ' + esc(r.jobs) + '</p>' : '') + '</td>' + (hasK ? '<td class="rs-k">' + esc(r.kategori) + '</td>' : '') + '<td class="rs-r">' + (r.rank ? '<span class="rs-b">' + esc(r.rank) + '</span>' : '') + '</td></tr>';
          }).join('') + '</tbody></table></section>';
      } else if (b.type === 'kraepelin_krapal') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Grafik Kerja Kraepelin') + '</h2>' + krapalChart(b.cols || [], b.mean) + '</section>' +
          '<section class="rpt-sec"><div class="rpt-band">DATA DAN KETERANGAN</div><div class="rpt-krw"><table class="rpt-tbl rpt-rolet"><thead><tr><th>Aspek Kerja</th>' + (b.levels || []).map(function (l) { return '<th class="num">' + l + '</th>'; }).join('') + '</tr></thead><tbody>' +
          (b.roles || []).map(function (r) { return '<tr><td>' + esc(r.name) + '</td>' + (b.levels || []).map(function (l, i) { return '<td class="num">' + (i === r.index ? '<b class="xm">X</b>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
          '<table class="rpt-tbl rpt-stt"><thead><tr><th>Data</th><th class="num">Skor</th></tr></thead><tbody>' + (b.stats || []).map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="num"><b>' + esc(r[1]) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' +
          '<p class="rpt-legend"><b>Keterangan:</b> ' + (b.levels || []).map(function (l, i) { return l + ' = ' + (b.level_names || [])[i]; }).join(' · ') + '.' + (b.norm_note ? ' Kelompok norma: ' + esc(b.norm_note) + '.' : '') + '</p>' +
          (b.show_explanation !== false && (b.roles || []).length ? '<div class="rpt-kex">' + b.roles.map(function (r) { return '<div><b>' + esc(r.name) + '</b> <span class="ga-p l' + r.index + '">' + esc(r.label) + '</span><p>' + esc(r.explanation || '') + '</p></div>'; }).join('') + '</div>' : '') + '</section>';
      } else if (b.type === 'kraepelin_chart') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Grafik Kerja Kraepelin') + '</h2>' + kchart(b.cols || [], b.reg, b.classic) + (b.note ? '<p class="rpt-legend">' + esc(b.note) + '</p>' : '') + '</section>';
      } else if (b.type === 'kraepelin_stats') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Statistik Lajur') + '</h2><div class="rpt-kv">' + (b.rows || []).map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' +
          ((b.norms || []).length ? '<p class="rpt-legend">Kelompok norma yang dipakai — ' + b.norms.map(function (n) { return esc(n[0]) + ': ' + esc(n[1]); }).join('; ') + '.</p>' : '') + '</section>';
      } else if (b.type === 'kraepelin_detail') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Rincian per Lajur') + '</h2><table class="rpt-tbl rpt-compact"><thead><tr><th class="num">Lajur (X)</th><th class="num">Y</th><th class="num">Estimasi regresi</th><th class="num">Selisih Y−regresi</th></tr></thead><tbody>' +
          (b.rows || []).map(function (r) { return '<tr><td class="num">' + r[0] + '</td><td class="num"><b>' + r[1] + '</b></td><td class="num">' + r[2] + '</td><td class="num">' + r[3] + '</td></tr>'; }).join('') + '</tbody></table></section>';
      } else if (b.type === 'groups') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Ringkasan per Kelompok') + '</h2><table class="rpt-tbl"><thead><tr><th>Kelompok</th><th class="num">Rata-rata</th><th>Kategori</th></tr></thead><tbody>' +
          (b.rows || []).filter(function (r) { return !r.hidden; }).map(function (r) { return '<tr><td><b>' + esc(r.name) + '</b>' + (r.description ? '<small>' + esc(r.description) + '</small>' : '') + '<small>' + esc(r.parts.map(function (x) { return x.short + ' ' + x.raw; }).join(' · ')) + '</small></td><td class="num">' + esc(r.avg) + '</td><td>' + (r.category ? '<span class="badge">' + esc(r.category) + '</span>' : '–') + (b.show_explanation !== false && r.explanation ? '<small class="gx">' + esc(r.explanation) + '</small>' : '') + '</td></tr>'; }).join('') + '</tbody></table></section>';
      } else if (b.type === 'section_title') {
        h += '<section class="rpt-part"><span>' + esc(b.label || '') + '</span><h2>' + esc(b.title || '') + '</h2>' + (b.subtitle ? '<p>' + esc(b.subtitle) + '</p>' : '') + '</section>';
      } else if (b.type === 'overview') {
        h += '<section class="rpt-sec"><h2>' + esc(b.title || 'Ringkasan Hasil') + '</h2><table class="rpt-tbl"><thead><tr><th>Tes</th><th>Aspek</th><th class="num">Skor</th><th>Kategori</th></tr></thead><tbody>' +
          (b.rows || []).map(function (r) { return '<tr><td>' + esc(r.test) + '</td><td><b>' + esc(r.name) + '</b></td><td class="num">' + esc(r.score) + '</td><td>' + (r.category ? '<span class="badge">' + esc(r.category) + '</span>' : '–') + '</td></tr>'; }).join('') + '</tbody></table></section>';
      } else if (b.type === 'text') {
        h += '<section class="rpt-sec' + (b.style === 'note' ? ' rpt-note' : '') + '"><h2>' + esc(b.title) + '</h2><div class="rpt-txt">' + paras(b.body) + '</div></section>';
      } else if (b.type === 'signature') {
        h += '<section class="rpt-sign"><p>' + esc((b.city ? b.city + ', ' : '') + (b.date || '')) + '</p><p>' + esc(b.role || 'Psikolog Penanggung Jawab') + '</p>' + (b.image ? '<div class="sg-img"><img data-sig="1" src="' + esc(b.image) + '" alt="Tanda tangan" style="width:' + (+b.img_w || 160) + 'px;left:' + (+b.img_x || 0) + 'px;top:' + (+b.img_y || 0) + 'px"></div>' : '<div class="sp"></div>') + '<p><b>' + esc(b.name || '') + '</b></p>' + (b.license ? '<p>' + esc(b.license) + '</p>' : '') + '</section>';
      }
    });
    h += '<footer class="rpt-foot">Dokumen ini bersifat rahasia dan hanya diperuntukkan bagi klien yang bersangkutan. Hasil asesmen tidak untuk disebarluaskan tanpa izin. &middot; ' + esc(opt.org || 'ACEA Psychology Center') + (opt.web ? ' &middot; ' + esc(opt.web.replace(/^https?:\/\//, '')) : '') + '</footer>';
    h += '</article>';
    return h;
  }

  window.ACEA_REPORT = { buildCombined: buildCombined, kautoGroup: kautoGroup, score: score, ageYears: ageYears, kraepelinColumn: kraepelinColumn, kraepelinStats: kraepelinStats, textScore: textScore, fill: fill, buildReport: buildReport, render: render, esc: esc, fmtDate: fmtDate, age: age, IDENT_LABEL: IDENT_LABEL };
})();
