// 주머니(육성) 화면 사진에서 재료 개수를 읽는 인식기. 모든 처리는 이 브라우저 안에서만 한다.
// 칸 간격으로 격자를 찾고 → 아이콘과 숫자를 기준 무늬와 비교(정규화 상관)한다.
(() => {
  const COL = 154.05,
    TW = 128.5,
    TH = 154.5,
    ROW = 175.65; // 1080p 기준 칸 크기
  const clampI = (v, a, b) => (v < a ? a : v > b ? b : v);
  function pixels(el) {
    let w = el.naturalWidth || el.width,
      h = el.naturalHeight || el.height;
    const k = Math.min(1, 2600 / Math.max(w, h));
    w = Math.round(w * k);
    h = Math.round(h * k);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high';
    x.drawImage(el, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data,
      g = new Uint8Array(w * h),
      m = new Uint8Array(w * h);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) {
      g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
      m[i] = Math.min(d[j], d[j + 1], d[j + 2]);
    }
    return { w, h, d, g, m, c };
  }
  // 사각형을 nx×ny로 줄여 읽기. ch: 'm'(흰 글자용 최소값) 또는 'rgb'
  function area(I, x, y, w, h, nx, ny, ch) {
    const n = ch == 'm' ? 1 : 3,
      o = new Float32Array(nx * ny * n),
      S = 3;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        for (let b = 0; b < S; b++)
          for (let a = 0; a < S; a++) {
            const px = x + (w * (i + (a + 0.5) / S)) / nx - 0.5,
              py = y + (h * (j + (b + 0.5) / S)) / ny - 0.5,
              x0 = Math.floor(px),
              y0 = Math.floor(py),
              fx = px - x0,
              fy = py - y0;
            for (let t = 0; t < 4; t++) {
              const xx = clampI(x0 + (t & 1), 0, I.w - 1),
                yy = clampI(y0 + (t >> 1), 0, I.h - 1),
                q = ((t & 1 ? fx : 1 - fx) * (t >> 1 ? fy : 1 - fy)) / (S * S),
                p = yy * I.w + xx;
              if (n == 1) o[j * nx + i] += q * I.m[p];
              else for (let c = 0; c < 3; c++) o[(j * nx + i) * 3 + c] += q * I.d[p * 4 + c];
            }
          }
    return o;
  }
  function unit(v) {
    let s = 0;
    for (const x of v) s += x;
    s /= v.length;
    let q = 0;
    const o = new Float32Array(v.length);
    for (let i = 0; i < v.length; i++) {
      o[i] = v[i] - s;
      q += o[i] * o[i];
    }
    q = Math.sqrt(q) || 1;
    for (let i = 0; i < o.length; i++) o[i] /= q;
    o.sd = q / Math.sqrt(v.length);
    return o;
  }
  const dot = (a, b) => {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  };
  const base = (P, r) => {
    const o = new Float32Array(P.length);
    for (let i = 0; i < P.length; i++) {
      let m = 0;
      for (let j = -1; j <= 1; j++) m = Math.max(m, P[i + j] || 0);
      let s = 0,
        n = 0;
      for (let j = -r; j <= r; j++)
        if (Math.abs(j) > 2 && i + j >= 0 && i + j < P.length) {
          s += P[i + j];
          n++;
        }
      o[i] = Math.max(0, m - s / n);
    }
    return o;
  };
  function grid(I) {
    const { w, h, g } = I,
      P = new Float32Array(w),
      cap = 70;
    for (let y = 0; y < h; y += 2)
      for (let x = 1; x < w; x++) P[x] += Math.min(cap, Math.abs(g[y * w + x] - g[y * w + x - 1]));
    for (let x = 0; x < w; x++) P[x] /= h / 2;
    const B = base(P, 9),
      top = [...B].sort((a, b) => b - a)[Math.min(w - 1, 12)] || 1;
    for (let x = 0; x < w; x++) B[x] = Math.min(B[x], top);
    let best = { s: -1 };
    const tryP = (p, a, b) => {
      const t = (p * TW) / COL,
        span = 5 * p + t;
      for (let x = a; x < Math.min(b, w - span + 2); x++) {
        let s = 0;
        for (let c = 0; c < 6; c++)
          s += (B[Math.round(x + c * p)] || 0) + (B[Math.round(x + c * p + t)] || 0);
        if (s > best.s) best = { s, p, x };
      }
    };
    for (let p = 34; p <= w / 5.9; p += 0.5) tryP(p, 0, w);
    const c = { ...best };
    for (let p = c.p - 0.6; p <= c.p + 0.6; p += 0.05) tryP(p, c.x - 3, c.x + 4);
    const { p, x } = best,
      k = p / COL,
      x1 = Math.round(x + 5 * p + TW * k),
      Q = new Float32Array(h);
    for (let y = 1; y < h; y++) {
      for (let i = Math.max(0, Math.round(x)); i < Math.min(w, x1); i += 2)
        Q[y] += Math.min(cap, Math.abs(g[y * w + i] - g[(y - 1) * w + i]));
      Q[y] /= (x1 - x) / 2;
    }
    const C = base(Q, 9),
      q = ROW * k,
      th = TH * k;
    let by = { s: -1 };
    for (let y = 0; y < q; y += 0.5) {
      let s = 0;
      for (let r = -1; r * q + y < h; r++)
        s += Math.min(40, C[Math.round(y + r * q)] || 0) + Math.min(40, C[Math.round(y + r * q + th)] || 0);
      if (s > by.s) by = { s, y };
    }
    const rows = [];
    const at = (v) => Math.max(...[-2, -1, 0, 1, 2].map((d) => C[Math.round(v) + d] || 0));
    for (let r = -1; by.y + r * q < h; r++) {
      const y = by.y + r * q;
      rows.push({ y, t: y >= 0 ? at(y) : 0, b: y + th < h ? at(y + th) : 0 });
    }
    return { x, p, k, q, th, rows, s: best.s / 12 / top };
  }
  const thumb = (I, G, x, y, dx = 0, dy = 0, f = 1) =>
    area(
      I,
      x + (14 + dx) * G.k,
      y + (14 + dy) * G.k,
      100 * G.k,
      104 * f * G.k,
      18,
      Math.round(18 * f),
      'rgb',
    );
  // 숫자: 흰 글자만 남겨 세로로 빈 곳에서 자르고, 붙은 글자는 글자 폭으로 나눈다
  function cut(m, nx, ny, u) {
    const v = [...m].sort((a, b) => a - b),
      bg = v[v.length >> 1],
      hi = v[Math.floor(v.length * 0.985)];
    if (hi - bg < 35) return [];
    const t = bg + (hi - bg) * 0.55;
    const col = [];
    for (let x = 0; x < nx; x++) {
      let n = 0;
      for (let y = 0; y < ny; y++) n += m[y * nx + x] > t;
      col.push(n);
    }
    let seg = [],
      on = -1;
    for (let x = 0; x <= nx; x++) {
      const f = x < nx && col[x] >= 1.5 * u;
      if (f && on < 0) on = x;
      if (!f && on >= 0) {
        if (x - on >= 3 * u) seg.push([on, x]);
        on = -1;
      }
    }
    const o = [];
    for (const [a, b] of seg) {
      const n = Math.max(1, Math.round((b - a + 3.5 * u) / (16.8 * u)));
      for (let i = 0; i < n; i++) o.push([a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n]);
    }
    return o.map(([a, b]) => {
      let y0 = ny,
        y1 = 0;
      for (let y = 0; y < ny; y++)
        for (let x = Math.floor(a); x < b; x++)
          if (m[y * nx + x] > t) {
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y + 1);
          }
      return { a, b, y0, y1 };
    });
  }
  const glyph = (m, nx, ny, s) => {
    const I = { w: nx, h: ny, m },
      v = area(I, s.a, s.y0, s.b - s.a, s.y1 - s.y0, 10, 14, 'm');
    return v;
  };
  function digits(I, G, x, y) {
    const u = 2,
      nx = 88 * u,
      ny = Math.round(21.5 * u),
      m = area(I, x + 40 * G.k, y + 128 * G.k, 88 * G.k, 21.5 * G.k, nx, ny, 'm');
    return cut(m, nx, ny, u)
      .filter((s) => s.y1 - s.y0 > 14 * u)
      .map((s) => ({ v: glyph(m, nx, ny, s), w: (s.b - s.a) / u }));
  }
  // 오른쪽 위 제니: 동전을 찾고 그 옆 숫자(5.4M 같은 줄임 표기)를 읽는다
  const CN = 15;
  function band(I, G) {
    const u = 3 * G.k,
      x0 = I.w * 0.45,
      nx = Math.floor((I.w - x0) / u),
      ny = Math.floor(Math.min(I.h, 115 * G.k) / u);
    return { u, x0, nx, ny, v: area(I, x0, 0, nx * u, ny * u, nx, ny, 'rgb') };
  }
  const patch = (b, x, y) => {
    const o = new Float32Array(CN * CN * 3);
    for (let j = 0; j < CN; j++)
      for (let i = 0; i < CN * 3; i++) o[j * CN * 3 + i] = b.v[((y + j) * b.nx + x) * 3 + i];
    return o;
  };
  function head(I, G, cx, cy) {
    const u = 2,
      nx = Math.min(168, Math.floor((I.w - cx) / G.k - 26)) * u,
      ny = 40 * u;
    if (nx < 40) return [];
    const m = area(I, cx + 26 * G.k, cy - 20 * G.k, (nx / u) * G.k, 40 * G.k, nx, ny, 'm');
    const v = [...m].sort((a, b) => a - b),
      bg = v[v.length >> 1],
      hi = v[Math.floor(v.length * 0.99)];
    if (hi - bg < 40) return [];
    const t = bg + (hi - bg) * 0.55,
      o = [];
    let on = -1;
    for (let x = 0; x <= nx; x++) {
      let f = 0;
      if (x < nx) for (let y = 4 * u; y < 35 * u; y++) f += m[y * nx + x] > t;
      if (f >= 2 && on < 0) on = x;
      if (f < 2 && on >= 0) {
        let y0 = ny,
          y1 = 0;
        for (let y = 4 * u; y < 35 * u; y++)
          for (let i = on; i < x; i++)
            if (m[y * nx + i] > t) {
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y + 1);
            }
        if (x - on >= 2 * u)
          o.push({
            a: on,
            b: x,
            y0,
            y1,
            w: (x - on) / u,
            h: (y1 - y0) / u,
            v: glyph(m, nx, ny, { a: on, b: x, y0, y1 }),
          });
        on = -1;
      }
    }
    return o;
  }
  const b8 = (s, sg) => {
    const r = atob(s),
      o = new Float32Array(r.length);
    for (let i = 0; i < r.length; i++) {
      const c = r.charCodeAt(i);
      o[i] = sg && c > 127 ? c - 256 : c;
    }
    return unit(o);
  };
  let T = null;
  const tpl = () =>
    T ||
    (T = {
      i: SCAN_T.i.map(([k, v]) => [k, b8(v)]),
      d: SCAN_T.d.map(([v, w]) => [b8(v, 1), w]),
      K: b8(SCAN_T.K, 1),
      coin: b8(SCAN_T.coin),
    });
  function read(g) {
    const u = unit(g.v),
      s = tpl()
        .d.map(([t, w], d) => [dot(u, t) - Math.abs(g.w - w) * 0.02, d])
        .sort((a, b) => b[0] - a[0]);
    return { d: s[0][1], s: s[0][0], m: s[0][0] - s[1][0] };
  }
  function zeni(I, G) {
    const b = band(I, G),
      c = tpl().coin;
    let best = { s: 0.8 };
    for (let y = 0; y + CN <= b.ny; y++)
      for (let x = 0; x + CN <= b.nx; x++) {
        const s = dot(unit(patch(b, x, y)), c);
        if (s > best.s) best = { s, x, y };
      }
    if (best.x == null) return null;
    const cx = b.x0 + (best.x + CN / 2) * b.u,
      cy = (best.y + CN / 2) * b.u,
      gs = head(I, G, cx, cy);
    let t = '';
    for (const [i, g] of gs.entries()) {
      if (g.h < 9) {
        t += i == gs.length - 1 ? '' : '.';
        continue;
      }
      if (g.h < 16) return null;
      if (g.w > 20) {
        t += 'M';
        continue;
      }
      const r = read({ v: g.v, w: g.w / 1.1 });
      const k = dot(unit(g.v), tpl().K);
      if (i == gs.length - 1 && k > r.s) {
        t += 'K';
        continue;
      }
      if (r.s < 0.6) return null;
      t += r.d;
    }
    t = t.replace(/\.(?=\d{3}(\.|$))/g, '');
    const q = /^(\d+(?:\.(\d+))?)([KM]?)$/.exec(t);
    if (!q) return null;
    const mul = { K: 1e3, M: 1e6, '': 1 }[q[3]];
    return { text: t, n: Math.round(q[1] * mul), step: q[3] ? mul / 10 ** (q[2] || '').length : 1 };
  }
  function icon(I, G, x, y) {
    let b = ['-', 0];
    for (const dx of [0, -2, 2])
      for (const dy of [0, -2, 2]) {
        const u = unit(thumb(I, G, x, y, dx, dy));
        for (const [k, t] of tpl().i) {
          const s = dot(u, t);
          if (s > b[1]) b = [k, s];
        }
        if (b[1] > 0.97) break;
      }
    return b;
  }
  // 사진 한 장 → 줄 목록
  function scan(el) {
    const I = pixels(el),
      G = grid(I);
    if (G.s < 0.6) return null;
    const rows = [];
    const ok = G.rows.map((r) => r.b >= 18 && r.t >= 4 && r.y + G.th < I.h),
      i0 = ok.indexOf(true),
      i1 = ok.lastIndexOf(true);
    if (i0 < 0) return null;
    for (let i = i0; i <= i1 + 1 && i < G.rows.length; i++) {
      const r = G.rows[i],
        full = i <= i1,
        cells = [];
      if (!full && (r.t < 9 || r.y + 0.55 * G.th > I.h)) break;
      for (let c = 0; c < 6; c++) {
        const x = G.x + c * G.p,
          o = { up: unit(thumb(I, G, x, r.y, 0, 0, 0.5)) };
        if (full) {
          const [k, s] = icon(I, G, x, r.y);
          o.k = s < 0.88 ? '-' : k;
          o.s = s;
          const ds = digits(I, G, x, r.y).map(read);
          o.n = ds.length ? +ds.map((d) => d.d).join('') : null;
          o.ok = G.k > 0.62 && ds.length > 0 && ds.length < 5 && ds.every((d) => d.s > 0.7 && d.m > 0.08);
          o.box = [x + 30 * G.k, r.y + 118 * G.k, 98.5 * G.k, 36 * G.k];
        } else {
          const [k, s] = icon(I, G, x, r.y);
          o.k = s < 0.88 ? '-' : k;
        }
        cells.push(o);
      }
      rows.push({ full, cells, I, tc: i == i0 && i > 0 && G.rows[i - 1].b >= 18 });
    }
    return rows.some((r) => r.full) ? { rows, zeni: zeni(I, G), G } : null;
  }
  // 겹치게 찍은 사진들을 이어 붙여 같은 줄은 한 번만 센다
  const same = (a, b) =>
    a.cells.every((c, i) => dot(c.up, b.cells[i].up) > 0.88 && (!a.full || !b.full || c.n === b.cells[i].n));
  function join(a, b) {
    let best = null;
    for (let k = 1 - b.length; k < a.length; k++) {
      let n = 0,
        ok = true;
      for (let j = 0; j < b.length && ok; j++) {
        const r = a[j + k];
        if (r) {
          n++;
          ok = same(r, b[j]);
        }
      }
      if (ok && n && (!best || n > best.n)) best = { n, k };
    }
    if (!best) return null;
    const o = new Map(a.map((r, i) => [i, r]));
    b.forEach((r, j) => {
      const i = j + best.k,
        q = o.get(i);
      if (q?.full) q.tc &&= r.tc;
      else {
        if (q) r.tc &&= q.tc;
        o.set(i, r);
      }
    });
    return [...o].sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  }
  const SORTS = [
      'g1 g2 g3 a1 a2 a3 b1 b2 b3 f1 f2 f3 cr st sw sf si sl sd',
      'cr a3 f3 g3 b3 a2 f2 g2 b2 st sw sf si sl sd a1 f1 g1 b1',
    ]
      .map((s) => s.split(' '))
      .flatMap((s) => [s, [...s].reverse()]),
    N = 19;
  function total(scans) {
    let ch = scans.map((s) => s.rows);
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < ch.length && !again; i++)
        for (let j = i + 1; j < ch.length; j++) {
          const m = join(ch[i], ch[j]);
          if (m) {
            ch[i] = m;
            ch.splice(j, 1);
            again = true;
            break;
          }
        }
    }
    const out = {};
    for (const c of ch) {
      const seq = [],
        one = {};
      let whole = !c[0].tc && c.at(-1).full;
      for (const r of c)
        for (const o of r.cells) {
          if (o.k == '-') continue;
          const e = (one[o.k] ??= { n: 0, ok: true, cut: false, at: [] });
          if (!r.full) {
            e.cut = true;
            continue;
          }
          e.n += o.n || 0;
          e.ok &&= o.ok;
          e.at.push([r.I, o.box]);
          seq.push(o.k);
        }
      // 이어지지 않는 사진들에 같은 재료가 있으면 더하지 않는다. 값이 다르면 큰 쪽을 쓰고 확인을 부탁한다
      for (const k in one) {
        const a = out[k],
          b = one[k];
        if (!a || !a.at.length) out[k] = b;
        else if (b.at.length && a.n != b.n) {
          out[k] = a.n > b.n ? a : b;
          out[k].ok = false;
        }
      }
      // 앞뒤 재료는 있는데 혼자 없는 재료는 0개로 본다 (정렬 순서를 알아볼 수 있을 때만)
      const fit = SORTS.filter(
        (s) => seq.length > 2 && seq.every((k, i) => !i || s.indexOf(k) >= s.indexOf(seq[i - 1])),
      ).map((s) => s.slice(s.indexOf(seq[0]), s.indexOf(seq.at(-1))));
      const set = new Set(seq);
      for (const k of SORTS[0])
        if (!set.has(k) && ((fit.length && fit.every((s) => s.includes(k))) || (whole && set.size >= N - 3)))
          out[k] ??= { n: 0, ok: true, cut: false, none: true, at: [] };
    }
    return {
      items: out,
      zeni: scans.map((s) => s.zeni).find(Boolean) || null,
      parts: ch.length,
      low: scans.some((s) => s.G.k < 0.62),
    };
  }
  window.Scan = {
    pixels,
    area,
    unit,
    dot,
    grid,
    thumb,
    cut,
    glyph,
    digits,
    band,
    patch,
    head,
    scan,
    total,
    CN,
  };
})();
