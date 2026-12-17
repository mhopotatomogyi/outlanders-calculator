{
  const $ = (s) => document.querySelector(s),
    f = (n) => Math.round(n).toLocaleString('ko-KR'),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  // ── 데이터 ──
  const M = {
    g1: ['초록색 이슬'],
    g2: ['하늘색 이슬'],
    g3: ['유란의 이슬'],
    a1: ['투명한 호박'],
    a2: ['옅은 빛 호박'],
    a3: ['반짝이는 호박'],
    f1: ['별미 푸드'],
    f2: ['진미 푸드'],
    f3: ['천상 푸드'],
    b1: ['프레시 베리'],
    b2: ['프라임 베리'],
    b3: ['레거시 베리'],
    cr: ['공명의 결정'],
    st: ['원생의 명석'],
    sf: ['적염의 명석'],
    sw: ['창류의 명석'],
    sl: ['뇌명의 명석'],
    si: ['응상의 명석'],
    sd: ['용식의 명석'],
  };
  const BXP = { b1: 100, b2: 500, b3: 2000 };
  // [구간, 모험가 재료, 개수, 동반자 재료, 개수(또는 xp), 모험가 제니, 동반자 제니]
  const L = [
    ['1-20', 'g1', 29, 'xp', 3000, 29000, 30000],
    ['20 돌파', 'a1', 3, 'f1', 3, 9000, 9000],
    ['20-30', 'g1', 40, 'xp', 4000, 40000, 40000],
    ['30 돌파', 'a1', 6, 'f1', 6, 18000, 18000],
    ['30-40', 'g1', 80, 'xp', 8000, 80000, 80000],
    ['40 돌파', 'a2', 6, 'f2', 6, 54000, 54000],
    ['40-50', 'g2', 40, 'xp', 16000, 160000, 160000],
    ['50 돌파', 'a2', 9, 'f2', 9, 81000, 81000],
    ['50-60', 'g2', 80, 'xp', 32000, 320000, 320000],
    ['60 돌파', 'a3', 6, 'f3', 6, 162000, 162000],
    ['60-70', 'g2', 160, 'xp', 64000, 640000, 640000],
    ['70 돌파', 'a3', 12, 'f3', 12, 324000, 324000],
    ['70-80', 'g3', 100, 'xp', 160000, 1600000, 1600000],
  ];
  const EL = ['30', '40', '50', '60', '70', '80', '80-1', '80-2', '80-3', '80-4'];
  // 각인: 단계 → [제니(천), 재료 개수]
  const E = {
    skill: [
      '스킬 강화',
      'cr',
      { 1: [150], 3: [250, 1], 4: [300, 2], 5: [400, 3], 6: [800], 7: [800], 8: [800] },
    ],
    ult: ['오의', 'cr', { 0: [100], 1: [150], 2: [200], 3: [250, 1], 4: [300, 2], 5: [400, 3] }],
    elem: [
      '속성 특화',
      'st',
      { 0: [50], 1: [75, 100], 2: [100, 200], 3: [125, 300], 4: [150, 600], 5: [200, 900] },
    ],
    core: ['코어 패시브', 'st', { 2: [100, 1200], 3: [200, 1800], 4: [300, 3600], 5: [400, 5400] }],
    stat: ['핵심 능력치', 'st', { 5: [300, 6400], 6: [500, 9600], 7: [1000], 8: [1000], 9: [1000] }],
  };
  const CH = [
    ['이슬', ['g1', 'g2', 'g3'], 4],
    ['호박', ['a1', 'a2', 'a3'], 3],
    ['푸드', ['f1', 'f2', 'f3'], 3],
  ];
  // 재료 아이콘
  const IMG = {
    g1: 'img/icons/g1.webp',
    g2: 'img/icons/g2.webp',
    g3: 'img/icons/g3.webp',
    a1: 'img/icons/a1.webp',
    a2: 'img/icons/a2.webp',
    a3: 'img/icons/a3.webp',
    f1: 'img/icons/f1.webp',
    f2: 'img/icons/f2.webp',
    f3: 'img/icons/f3.webp',
    b1: 'img/icons/b1.webp',
    b2: 'img/icons/b2.webp',
    b3: 'img/icons/b3.webp',
    cr: 'img/icons/cr.webp',
    st: 'img/icons/st.webp',
    sf: 'img/icons/sf.webp',
    sw: 'img/icons/sw.webp',
    sl: 'img/icons/sl.webp',
    si: 'img/icons/si.webp',
    sd: 'img/icons/sd.webp',
  };
  const ic = (k) => `<img class="ic t" src="${IMG[k]}" alt="">`;
  const stop = (i) =>
    i == 0 ? 'Lv.1' : i == 13 ? 'Lv.80' : i % 2 ? `Lv.${(i + 3) * 5}` : `Lv.${(i + 2) * 5} 한계 돌파`;

  // ── 캐릭터 ──  이름|희귀도|무기 또는 종족|타입|속성
  const RO = {
    c: `주인공|SSR|모든 무기|모든 타입|모든 속성
엔쇼우|SSR|대검|돌격형|용
프레야|SSR|대검|교란|불
미도리|SSR|태도|돌격형|불
케레스|SSR|쌍검|교란|용
헤이즈|SSR|쌍검|지원형|번개
아케니아|SSR|랜스|지원형|용
로드|SSR|해머|돌격형|얼음
페페|SSR|헤비보우건|교란|물
루카|SSR|활|돌격형|번개
스티리아|SSR|활|지원형|얼음
브릭스|SR|대검|교란|번개
류노스케|SR|태도|지원형|불
라야|SR|쌍검|교란|불
폴리오|SR|랜스|돌격형|물
매들린|SR|활|지원형|물`,
    d: `코지로|SSR|아이루|돌격형|
타이쇼|SSR|아이루|돌격형|용
슈미르|SSR|아이루|돌격형|번개
크롤라|SSR|아이루|돌격형|얼음
델샹|SSR|루타코|교란|물
네가르|SSR|루타코|교란|
제르타|SSR|루타코|교란|불
나일|SSR|메들리|지원형|용
스쿠가|SSR|메들리|지원형|번개
이스타브|SSR|메들리|지원형|얼음
릭스|SR|아이루|돌격형|
토치|SR|아이루|돌격형|물
키톤|SR|아이루|돌격형|
페기|SR|아이루|돌격형|
사니앙|SR|아이루|돌격형|
에이비|SR|루타코|교란|
호난자|SR|루타코|교란|
일루존|SR|루타코|교란|번개
닷지|SR|루타코|교란|
오사르|SR|루타코|교란|
페이존|SR|메들리|지원형|
퓨이|SR|메들리|지원형|
쿠쟈|SR|메들리|지원형|
토리|SR|메들리|지원형|
토라노스케|SR|메들리|지원형|
카치|R|아이루|돌격형|번개
보론|R|아이루|돌격형|물
레안|R|아이루|돌격형|
킨|R|아이루|돌격형|얼음
나이브|R|아이루|돌격형|용
폼폼|R|루타코|교란|물
루루|R|루타코|교란|
얏키|R|루타코|교란|번개
토카|R|루타코|교란|
루탕|R|루타코|교란|
올리|R|루타코|교란|불
케이피|R|메들리|지원형|
그라스|R|메들리|지원형|
프로디|R|메들리|지원형|용
호호우|R|메들리|지원형|
길|R|메들리|지원형|번개
레기아나|R|메들리|지원형|얼음`,
  };
  for (const t in RO)
    RO[t] = RO[t].split('\n').map((l) => {
      const [n, r, k, y, e] = l.split('|');
      return { n, r, k, y, e };
    });
  const EC = { 불: '#f0603f', 물: '#4c9df2', 번개: '#f5d04a', 얼음: '#8fe3ee', 용: '#b06cf5' },
    who = (p) => p.c && RO[p.t].find((x) => x.n == p.c);
  // 초상화: 이름 → img/파일명.webp (없으면 첫 글자로 표시)
  const PIC = {
    주인공: 'hero',
    엔쇼우: 'enshou',
    프레야: 'freya',
    미도리: 'midori',
    케레스: 'keres',
    헤이즈: 'haze',
    아케니아: 'akenia',
    로드: 'rhod',
    페페: 'pepe',
    루카: 'luka',
    스티리아: 'styria',
    브릭스: 'brix',
    류노스케: 'ryunosuke',
    라야: 'raya',
    폴리오: 'folio',
    매들린: 'madelyn',
    레기아나: 'legiana',
    올리: 'olly',
    케이피: 'keipi',
    그라스: 'gras',
    프로디: 'prodi',
    호호우: 'hohou',
    길: 'gil',
    루탕: 'lutang',
    토카: 'toka',
    폼폼: 'pompom',
    루루: 'lulu',
    얏키: 'yakki',
    카치: 'kachi',
    레안: 'lean',
    보론: 'boron',
    나이브: 'naive',
    킨: 'kin',
    쿠쟈: 'kuja',
    크롤라: 'krolla',
    키톤: 'kiton',
    타이쇼: 'taisho',
    토라노스케: 'toranosuke',
    토리: 'tori',
    토치: 'tochi',
    페기: 'peggy',
    페이존: 'pazon',
    퓨이: 'pui',
    호난자: 'honanza',
    나일: 'nail',
    네가르: 'negar',
    닷지: 'datji',
    델샹: 'delsyang',
    릭스: 'rix',
    사니앙: 'saniang',
    슈미르: 'shumir',
    스쿠가: 'skuga',
    에이비: 'abi',
    오사르: 'osar',
    이스타브: 'istav',
    일루존: 'iluzon',
    제르타: 'zerta',
    코지로: 'kojiro',
  };
  const av = (x, t) =>
    x
      ? `<i class="av ${x.r}" aria-hidden="true">${PIC[x.n] ? `<img src="img/${PIC[x.n]}.webp" alt="">` : x.n[0]}</i>`
      : `<i class="av" aria-hidden="true"><svg><use href="#k-${t}"/></svg></i>`;
  const desc = (x, t) => (t == 'c' ? `${x.k}, ${x.e}` : `${x.k}, ${x.y}`);
  // 각인 명석: 모험가 속성에 맞는 명석을 쓴다. 주인공과 직접 추가한 캐릭터는 원생의 명석
  const GEM = { 불: 'sf', 물: 'sw', 번개: 'sl', 얼음: 'si', 용: 'sd' },
    GC = { sf: EC.불, sw: EC.물, sl: EC.번개, si: EC.얼음, sd: EC.용 },
    gem = (p, k) => (k == 'st' && GEM[who(p)?.e]) || k;
  // ── 상태 ──
  const all = () => Object.fromEntries(Object.entries(E).map(([k, v]) => [k, Object.keys(v[2]).map(Number)]));
  const KEY = 'mho-calc-v1';
  let S, last;
  const init = () => ({
    n: 3,
    syn: true,
    plans: [
      { id: 1, t: 'c', c: '주인공', name: '주인공', a: 0, b: 13, e: all() },
      { id: 2, t: 'd', c: '코지로', name: '코지로', a: 0, b: 13 },
    ],
    own: {},
  });
  try {
    S = JSON.parse(localStorage.getItem(KEY));
  } catch {}
  if (!S || !Array.isArray(S.plans)) S = init();
  // 예전 첫 화면 예시를 손대지 않은 저장분은 새 기본값으로 바꿈
  else {
    const o = {
        g1: 260,
        g2: 60,
        a1: 30,
        a2: 4,
        f1: 12,
        b1: 80,
        b2: 24,
        cr: 2,
        st: 1200,
        sd: 3500,
        zeni: 2400000,
      },
      w = S.own || {},
      p = S.plans;
    if (
      p.length == 2 &&
      p[0].c == '엔쇼우' &&
      p[1].c == '코지로' &&
      p.every((x) => x.a == 0 && x.b == 13) &&
      JSON.stringify(p[0].e) == JSON.stringify(all()) &&
      Object.keys({ ...o, ...w }).every((k) => (+w[k] || 0) == (o[k] || 0))
    ) {
      const n = init();
      S.plans = n.plans;
      S.own = n.own;
      S.n = n.n;
      delete S.sel;
    }
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {}
  };
  // 예전 저장분: 무기별 주인공을 하나로 합침
  for (const p of S.plans)
    if (p.c?.startsWith('주인공 (')) {
      if (S.plans.some((q) => q.c == '주인공')) delete p.c;
      else {
        if (p.name == p.c) p.name = '주인공';
        p.c = '주인공';
      }
    }
  const cur = () => S.plans.find((p) => p.id == S.sel) || S.plans[0];
  function need(ps) {
    const N = { zeni: 0, xp: 0 };
    for (const k in M) N[k] = 0;
    for (const p of ps) {
      for (let i = p.a; i < p.b; i++) {
        const r = L[i],
          c = p.t == 'c';
        N[r[c ? 1 : 3]] += r[c ? 2 : 4];
        N.zeni += r[c ? 5 : 6];
      }
      if (p.e)
        for (const k in E)
          for (const i of p.e[k]) {
            const v = E[k][2][i];
            N.zeni += v[0] * 1000;
            N[gem(p, E[k][1])] += v[1] || 0;
          }
    }
    return N;
  }
  function mix(x) {
    x = Math.ceil(Math.max(0, x) / 100) * 100;
    const b3 = Math.floor(x / 2000);
    x -= b3 * 2000;
    const b2 = Math.floor(x / 500);
    return { b3, b2, b1: (x - b2 * 500) / 100 };
  }
  function calc() {
    const N = need(S.plans),
      O = (k) => S.own[k] || 0,
      short = {},
      made = {};
    for (const k in M) short[k] = Math.max(0, N[k] - O(k));
    if (S.syn)
      for (const [, [x, y, z], r] of CH) {
        const c2 = Math.floor(Math.max(0, O(x) - N[x]) / r),
          h2 = O(y) + c2,
          m3 = Math.min(short[z], Math.floor(Math.max(0, h2 - N[y]) / r));
        made[y] = Math.min(c2, Math.max(0, N[y] + m3 * r - O(y)));
        made[z] = m3;
        short[y] = Math.max(0, N[y] - h2);
        short[z] -= m3;
      }
    if (S.syn) {
      let left = Math.max(0, O('st') - N.st);
      for (const p of S.plans) {
        const g = gem(p, 'st');
        if (p.t != 'c' || g == 'st' || !short[g] || !left) continue;
        const u = Math.min(left, short[g]);
        short[g] -= u;
        left -= u;
        made[g] = (made[g] || 0) + u;
        made.st = (made.st || 0) + u;
      }
    }
    Object.assign(N, mix(N.xp));
    const own = Object.keys(BXP).reduce((s, k) => s + O(k) * BXP[k], 0);
    Object.assign(short, mix(N.xp - own));
    short.zeni = Math.max(0, N.zeni - O('zeni'));
    short.xp = Math.max(0, N.xp - own);
    return { N, short, made };
  }

  // ── 의뢰 사냥 (난이도 V, 1회 보수: 하위·중위·상위) ──
  const EI = { en: 'img/icons/energy.webp', bo: 'img/icons/bottle.webp', ru: 'img/icons/ruta.webp' };
  const COST = 20,
    DG = [
      ['기념품 강화 소재', 'g3', [72, 8, 1]],
      ['기념품 한계 돌파 소재', 'a3', [9, 0, 1]],
      ['동반자 육성 소재', 'b3', [10, 18, 1]],
      ['동반자 한계 돌파 소재', 'f3', [9, 0, 1]],
      ['제니', 'zeni', 80000],
    ];
  function energy(N, short) {
    const O = (k) => S.own[k] || 0;
    const ch = ([, [x, y, z], q], [d1, d2, d3]) => {
      const ok = (n) => {
        const a = O(x) + n * d1 - N[x];
        if (a < 0) return false;
        const b = O(y) + n * d2 + Math.floor(a / q) - N[y];
        return b >= 0 && O(z) + n * d3 + Math.floor(b / q) >= N[z];
      };
      let hi = 1;
      if (ok(0)) return 0;
      while (!ok(hi)) hi *= 2;
      let lo = 0;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        ok(m) ? (hi = m) : (lo = m);
      }
      return hi;
    };
    const bx = DG[2][2].reduce((s, c, i) => s + c * BXP['b' + (i + 1)], 0);
    const n = [
        ch(CH[0], DG[0][2]),
        ch(CH[1], DG[1][2]),
        Math.ceil(short.xp / bx),
        ch(CH[2], DG[3][2]),
        Math.ceil(short.zeni / DG[4][2]),
      ],
      t = n.reduce((a, b) => a + b, 0);
    return { n, t, e: t * COST };
  }
  // 기간: 자연 회복 120 + 에너지병 1개(40) + 루타 코인 최대 5회(회당 40, 값은 차례로 50·100·200·200·500)
  const NAT = 120,
    FILL = 40,
    RUTA = [0, 50, 150, 350, 550, 1050],
    D = () => (S.day ??= { b: true, r: 0, e: 0, n: 0 });
  // 제니 수급 컨텐츠: [주기(일), 묶음 이름, [[키, 이름, 1회 제니, 최대 횟수]]]
  const IN = [
    [
      1,
      '일일',
      [
        ['dh', '연속 사냥', 40000, 1],
        ['da', '일일 활약도', 10000, 1],
      ],
    ],
    [
      7,
      '주간',
      [
        ['ws', '솔로 격투대회', 70000, 1],
        ['wp', '파티 격투대회', 70000, 1],
        ['wa', '주간 활약도', 50000, 1],
        ['wb', '현상금 교환', 10000, 40],
        ['wc', '협동 교환', 10000, 10],
        ['wg', '모험단 교환', 10000, 10],
      ],
    ],
    [30, '월간', [['mg', '모집 일반 교환', 10000, 5]]],
  ];
  const inc = () => (S.inc ??= {}),
    gsum = (g) => g[2].reduce((s, [k, , z]) => s + z * (inc()[k] || 0), 0),
    perDay = () => IN.reduce((s, g) => s + gsum(g) / g[0], 0);
  // 날마다 쌓이는 에너지와 제니로 부족분을 모두 채우는 가장 빠른 날을 찾는다
  function solve(N, short) {
    const b = energy(N, short),
      other = b.t - b.n[4],
      d = D(),
      base = NAT + (d.b ? FILL : 0),
      per = base + d.r * FILL,
      have = d.e + d.n * FILL,
      day = perDay();
    let days = 0,
      z;
    for (; ; days++) {
      z = Math.ceil(Math.max(0, short.zeni - Math.floor(day * days + 1e-6)) / DG[4][2]);
      if (have + days * per >= (other + z) * COST) break;
    }
    const t0 = other + z,
      e = t0 * COST,
      n = [...b.n.slice(0, 4), z],
      buy = d.r ? Math.min(days * d.r, Math.ceil(Math.max(0, e - have - days * base) / FILL)) : 0,
      coin = d.r ? Math.floor(buy / d.r) * RUTA[d.r] + RUTA[buy % d.r] : 0,
      t = new Date();
    t.setDate(t.getDate() + days);
    return {
      n,
      t: t0,
      e,
      per,
      days,
      coin,
      day,
      got: Math.min(short.zeni, Math.floor(day * days + 1e-6)),
      when:
        (t.getFullYear() != new Date().getFullYear() ? t.getFullYear() + '년 ' : '') +
        `${t.getMonth() + 1}월 ${t.getDate()}일쯤`,
    };
  }
  // ── 화면 ──
  const FO = '';
  const man = (z) => (z ? (z / 10).toLocaleString('ko-KR') + '만' : '없음');
  const cost = (k, i, p) => {
    const v = E[k][2][i];
    return `${E[k][0]} ${EL[i]}, ${f(v[0] * 1000)} 제니${v[1] ? `, ${M[gem(p, E[k][1])][0]} ${f(v[1])}개` : ''}`;
  };
  function tree(p, P) {
    const K = Object.keys(E),
      up = '<i><svg aria-hidden="true"><use href="#up"/></svg></i>';
    let h =
      '<div></div>' +
      K.map((k) => {
        const z = p.e[k].reduce((s, i) => s + E[k][2][i][0], 0);
        return `<button class="th${k == 'skill' ? ' sk' : ''}" id="${P}r${k}" data-row="${k}" aria-label="${E[k][0]} 전체 선택 또는 해제, 선택한 제니 ${man(z)}"><i><svg aria-hidden="true"><use href="#e-${k}"/></svg></i>${E[k][0]}<em class="${z ? '' : 'no'}">${man(z)}</em></button>`;
      }).join('');
    for (let i = -1; i < 6; i++) {
      const al = i % 2 ? ' al' : '';
      h +=
        `<div class="tl${al}">${i < 0 ? '' : EL[i]}</div>` +
        K.map(
          (k) =>
            `<div class="tc ln${k == 'skill' ? ' sk' : ''}${i == 5 && !E[k][2][6] ? ' end' : ''}${al}">${i < 0 ? (k in { skill: 1, ult: 1, elem: 1 } ? `<span class="nd na" role="img" aria-label="${E[k][0]} 1, 비용 데이터 없음" title="비용 데이터 없음">${up}</span>` : '') : E[k][2][i] ? `<button class="nd" id="${P}${k}${i}" data-c="${k}" data-i="${i}" aria-pressed="${p.e[k].includes(i)}" aria-label="${cost(k, i, p)}" title="${cost(k, i, p)}">${up}</button>` : ''}</div>`,
        ).join('');
    }
    h +=
      '<div class="tl last">80</div>' +
      K.map((k) => {
        const x = Object.keys(E[k][2])
            .map(Number)
            .filter((i) => i > 5),
          n = x.filter((i) => p.e[k].includes(i)).length;
        return x.length
          ? `<div class="tc ln last${k == 'skill' ? ' sk' : ''}"><button class="nd" id="${P}x${k}" data-ext="${k}" aria-pressed="${n == x.length ? 'true' : n ? 'mixed' : 'false'}" aria-label="${E[k][0]} 80 추가 단계, ${x.length}개 중 ${n}개 켜짐. 누르면 ${n == x.length ? '모두 꺼짐' : '하나 더 켜짐'}">${up}</button><div class="pips">${x.map((i) => `<button id="${P}${k}${i}" data-c="${k}" data-i="${i}" aria-pressed="${p.e[k].includes(i)}" aria-label="${cost(k, i, p)}" title="${cost(k, i, p)}"><i></i></button>`).join('')}</div></div>`
          : '<div></div>';
      }).join('');
    return `<div class="tree">${FO}<div class="tg">${h}</div></div>`;
  }

  const opts = (a, b, v) => {
    let h = '';
    for (let i = a; i <= b; i++) h += `<option value="${i}"${i == v ? ' selected' : ''}>${stop(i)}</option>`;
    return h;
  };
  const short1 = (i) => stop(i).replace(' 한계 돌파', ' 돌파');
  function list() {
    const c = cur();
    $('#list').innerHTML =
      S.plans
        .map(
          (p) =>
            `<div class="wr"><button class="who" id="w${p.id}" data-w="${p.id}" aria-current="${p == c}">${av(who(p), p.t)}<div><span>${esc(p.name) || '이름 없음'}</span><small>${p.a == p.b ? short1(p.a) : short1(p.a) + ' ~ ' + short1(p.b)}</small></div></button><button class="wx" data-x="${p.id}" aria-label="${esc(p.name) || '이름 없음'} 목록에서 빼기"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 2 8 8m0-8-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>`,
        )
        .join('') || '<p class="hint">아직 캐릭터가 없습니다.</p>';
    $('#tip').hidden = S.plans.length < 2;
  }
  function tiles(p) {
    const N = need([p]);
    Object.assign(N, mix(N.xp));
    return Object.keys(M)
      .filter((k) => N[k])
      .map((k) => `<div title="${M[k][0]}"><img class="t" src="${IMG[k]}" alt="${M[k][0]}">${f(N[k])}</div>`)
      .join('');
  }
  const incIn = () => {
      $('#il').innerHTML = IN.map(
        ([d, t, a]) =>
          `<div class="ig"><span>${t} 컨텐츠</span><b id="is${d}"></b></div>` +
          a
            .map(([k, n, z, m]) => {
              const c = inc()[k] || 0;
              return `<div class="ir"><label><input type="checkbox" id="i-${k}" data-i="${k}"${c ? ' checked' : ''}><span>${n}<small>${m > 1 ? `1회 ${f(z)}, 최대 ${m}회` : f(z)}</small></span></label>${m > 1 ? `<span class="ic0"><input id="n-${k}" data-c="${k}" inputmode="numeric" aria-label="${n} 횟수" value="${c || ''}" placeholder="0">/ ${m}회</span>` : ''}</div>`;
            })
            .join(''),
      ).join('');
    },
    IM = Object.fromEntries(IN.flatMap((g) => g[2]).map((a) => [a[0], a[3]]));
  const dayIn = () => {
    incIn();
    for (const [i, k] of [
      ['#d-e', 'e'],
      ['#d-n', 'n'],
    ])
      $(i).value = D()[k] ? f(D()[k]) : '';
  };
  function plans() {
    const id = document.activeElement?.id,
      p = cur();
    if (!p)
      $('#plan').innerHTML =
        '<h2>육성할 캐릭터를 선택하세요</h2><p class="hint" style="margin:6px 0 14px">고른 캐릭터에 필요한 재료를 바로 계산합니다.</p><button class="gold" data-open>캐릭터 선택</button>';
    else {
      const P = `p${p.id}`,
        c = p.t == 'c';
      const w = who(p);
      $('#plan').innerHTML =
        `<div class="hd id">${av(w, p.t)}<div>${w ? `<h2 class="nm">${esc(p.name)}</h2>` : `<input class="nm" id="${P}n" data-name aria-label="이름" maxlength="20" value="${esc(p.name)}">`}<p class="hint">${w ? `${w.r}, ${w.k}, ${w.y}${w.e ? ', ' + w.e + (c ? (w.e.length < 3 ? '속성' : '') : '속성 보너스') : ''}` : '직접 추가한 캐릭터입니다. 이름을 눌러 바꿀 수 있습니다.'}</p></div><button class="txt" id="${P}x" data-del>목록에서 빼기</button></div>
<div class="lv"><label>현재<select id="${P}a" data-lv="a">${opts(0, 13, p.a)}</select></label><svg viewBox="0 0 20 44" aria-hidden="true"><path d="m7 15 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><label>목표<select id="${P}b" data-lv="b">${opts(0, 13, p.b)}</select></label></div>
<div class="route">${L.map((r, i) => `<button id="${P}s${i}" data-s="${i}" class="${i % 2 ? 'br ' : ''}${i >= p.a && i < p.b ? 'on' : ''}" style="--c:var(--${i < 5 ? 'g' : i < 12 ? 'b' : 'p'})" title="${r[0]}" aria-label="${r[0]}까지 목표로 설정">${i % 2 ? '' : r[0].split('-')[1]}</button>`).join('')}</div><p class="hint">막대나 마름모(돌파)를 누르면 거기까지 목표가 됩니다.</p>
${c ? `<div class="sec"><div class="hd"><h3>각인</h3><button class="txt" id="${P}ef" data-ea="1">전체 선택</button><button class="txt" id="${P}en" data-ea="0">모두 해제</button></div>${tree(p, P)}</div>` : ''}
<div class="sec"><h3>이 캐릭터에 필요한 재료</h3><div class="tiles">${tiles(p) || '<p class="hint" style="grid-column:1/-1;text-align:left">필요한 재료가 없습니다.</p>'}</div></div>
<div class="sum"><span>필요 제니</span><span class="zc"></span><b>${f(need([p]).zeni)}</b></div>`;
    }
    list();
    if (id && /^[pw]\d/.test(id)) document.getElementById(id)?.focus({ preventScroll: true });
    out();
  }
  const G = [
      ...CH.map((c) => [c[0], c[1]]),
      ['동반자 경험치', ['b1', 'b2', 'b3']],
      ['각인 재료', ['cr', 'st', ...Object.keys(GC)]],
    ],
    RC = { 1: 'var(--g)', 2: 'var(--b)', 3: 'var(--p)' };
  function mats() {
    $('#mats').innerHTML = G.map(
      ([t, ks]) =>
        `<div><div class="gh"><b>${t}</b><span>보유</span><span>부족</span></div>` +
        ks
          .map(
            (k) =>
              `<div class="m" id="m-${k}" style="--c:${GC[k] || RC[k[1]] || 'var(--gold)'}">${ic(k)}<div class="n">${M[k][0]}<small></small><div class="bar"><i></i></div></div><input id="o-${k}" data-o="${k}" inputmode="numeric" aria-label="${M[k][0]} 보유량" placeholder="0" value="${S.own[k] ? f(S.own[k]) : ''}"><span class="s"></span></div>`,
          )
          .join('') +
        '</div>',
    ).join('');
    $('#o-zeni').value = S.own.zeni ? f(S.own.zeni) : '';
  }
  function out() {
    const { N, short, made } = calc();
    $('#zn').textContent = f(N.zeni);
    $('#zs').textContent = f(short.zeni);
    $('#zb').style.width = (N.zeni ? Math.min(100, ((S.own.zeni || 0) / N.zeni) * 100) : 0) + '%';
    const en1 = solve(N, short),
      pd = en1,
      dy = D();
    $('#iv').textContent = pd.day ? `하루 평균 ${f(pd.day)}` : '선택 안 함';
    $('#zg').textContent = pd.got ? `, 컨텐츠로 ${f(pd.got)} 충당` : '';
    for (const g of IN) $('#is' + g[0]).textContent = gsum(g) ? f(gsum(g)) : '';
    $('#dd').textContent = f(pd.days) + '일';
    $('#dw').textContent = !en1.e
      ? '의뢰로 얻을 재료는 모두 충분'
      : !pd.days
        ? '지금 가진 에너지로 충분'
        : `${pd.when}\n하루 ${pd.per} 에너지`;
    $('#dt').textContent = pd.per;
    $('#dc').textContent = dy.r
      ? `하루 ${dy.r * FILL} 에너지` + (pd.coin ? `, 모두 ${f(pd.coin)}개` : '')
      : '1회 40 에너지, 하루 5번까지';
    $('#d-b').checked = dy.b;
    for (const b of $('#d-r').children) b.setAttribute('aria-pressed', b.dataset.r == dy.r);
    $('#he').textContent = f(en1.e);
    $('#er').textContent = `총 ${f(en1.t)}회`;
    $('#el').innerHTML = DG.map(
      ([t, k], i) =>
        `<div class="e${en1.n[i] ? '' : ' z'}">${k == 'zeni' ? '<i class="zc"></i>' : `<img src="${IMG[k]}" alt="">`}<div>${t}</div><span>${en1.n[i] ? f(en1.n[i]) + '회' : '충분'}</span><b>${en1.n[i] ? f(en1.n[i] * COST) : '-'}</b></div>`,
    ).join('');
    let tot = 0,
      en = 0;
    for (const k in M) {
      const r = $('#m-' + k),
        s = r.querySelector('.s'),
        q = N[k],
        xp = k in BXP,
        done = xp ? !short.xp : !short[k],
        none = xp ? !N.xp : !q,
        idle = none || (xp && short.xp > 0 && !short[k]);
      s.textContent = idle ? '-' : done ? '충분' : f(short[k]);
      s.className = 's' + (idle ? ' no' : done ? ' ok' : '');
      r.classList.toggle('z', none && !(k == 'st' && made.st));
      if (k == 'st' || GC[k])
        r.hidden = none && !S.own[k] && !(k == 'st' && Object.keys(GC).some((g) => N[g]));
      if (!none && !xp) {
        tot++;
        if (done) en++;
      }
      r.querySelector('small').textContent =
        `필요 ${f(q)}` + (made[k] ? `, ${k == 'st' || GC[k] ? '교환' : '합성'} ${f(made[k])}` : '');
      r.querySelector('.bar').style.visibility = none || (xp && !q) ? 'hidden' : '';
      r.querySelector('.bar i').style.width =
        (done ? 100 : q ? Math.max(0, Math.min(100, ((q - short[k]) / q) * 100)) : 0) + '%';
    }
    if (N.xp) {
      tot++;
      if (!short.xp) en++;
    }
    $('#kinds').innerHTML = tot ? `재료 ${tot}종 중 <b>${en}종</b> 충분` : '필요한 재료 없음';
    $('#kb').style.width = (tot ? (en / tot) * 100 : 0) + '%';
    save();
  }
  let tm;
  function toast(t, u) {
    $('#toast span').textContent = t;
    $('#undo').hidden = !u;
    $('#toast').hidden = false;
    clearTimeout(tm);
    tm = setTimeout(() => ($('#toast').hidden = true), 6000);
  }
  const keep = () => (last = JSON.stringify(S));
  function view() {
    const v = location.hash == '#mats' ? 'mats' : 'plan';
    document.body.dataset.v = v;
    for (const a of document.querySelectorAll('#nav a')) {
      const h = a.hash.slice(1);
      h == v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    }
  }
  addEventListener('hashchange', () => {
    view();
    scrollTo(0, 0);
  });
  $('#nav').onclick = (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.hash);
    view();
    scrollTo(0, 0);
  };
  const toPlan = () => {
    if (document.body.dataset.v != 'plan') {
      history.replaceState(null, '', '#plan');
      view();
    }
  };

  // 꾹 눌러(0.35초) 끌어서 순서 바꾸기. Alt+방향키로도 이동
  const li = $('#list');
  let dr = null,
    hold = 0,
    skip = false;
  const order = () => {
    const id = [...li.querySelectorAll('.who')].map((b) => +b.dataset.w);
    S.plans.sort((a, b) => id.indexOf(a.id) - id.indexOf(b.id));
    S.sorted = true;
    save();
  };
  function place() {
    const { el, v, g } = dr,
      box = li.getBoundingClientRect(),
      pos = () => (v ? el.offsetTop : el.offsetLeft),
      size = v ? el.offsetHeight : el.offsetWidth;
    const want = () => (v ? dr.y - box.top + li.scrollTop : dr.x - box.left + li.scrollLeft) - g,
      mid = (b) => (v ? b.offsetTop + b.offsetHeight / 2 : b.offsetLeft + b.offsetWidth / 2);
    let n;
    while ((n = el.nextElementSibling) && want() + size > mid(n)) li.insertBefore(n, el);
    while ((n = el.previousElementSibling) && want() < mid(n)) li.insertBefore(n, el.nextElementSibling);
    const d = want() - pos();
    el.style.transform = v ? `translateY(${d}px)` : `translateX(${d}px)`;
  }
  function tick() {
    if (!dr) return;
    const b = li.getBoundingClientRect(),
      p = dr.v ? dr.y : dr.x,
      a = dr.v ? b.top : b.left,
      z = dr.v ? b.bottom : b.right,
      s = p < a + 36 ? -7 : p > z - 36 ? 7 : 0;
    if (s) {
      li[dr.v ? 'scrollTop' : 'scrollLeft'] += s;
      place();
    }
    requestAnimationFrame(tick);
  }
  function endDrag() {
    clearTimeout(hold);
    hold = 0;
    if (!dr) return;
    const el = dr.el;
    dr = null;
    el.style.transform = '';
    el.classList.remove('drag');
    li.classList.remove('sorting');
    order();
    list();
    skip = true;
    setTimeout(() => (skip = false), 60);
  }
  let st = null;
  li.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.wr');
    if (!el || e.target.closest('.wx') || e.button || !e.isPrimary || S.plans.length < 2) return;
    st = { x: e.clientX, y: e.clientY };
    clearTimeout(hold);
    hold = setTimeout(() => {
      hold = 0;
      const v = getComputedStyle(li).flexDirection == 'column',
        r = el.getBoundingClientRect();
      dr = { el, v, x: st.x, y: st.y, g: v ? st.y - r.top : st.x - r.left };
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      el.classList.add('drag');
      li.classList.add('sorting');
      navigator.vibrate?.(15);
      place();
      tick();
    }, 350);
  });
  li.addEventListener('pointermove', (e) => {
    if (dr) {
      dr.x = e.clientX;
      dr.y = e.clientY;
      place();
    } else if (hold && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) {
      clearTimeout(hold);
      hold = 0;
    }
  });
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  li.addEventListener(
    'touchmove',
    (e) => {
      if (dr) e.preventDefault();
    },
    { passive: false },
  );
  li.addEventListener('contextmenu', (e) => {
    if (dr || hold) e.preventDefault();
  });
  li.addEventListener('dragstart', (e) => e.preventDefault());
  li.addEventListener('keydown', (e) => {
    const el = e.target.closest('.who'),
      k = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    if (!el || !k || !e.altKey) return;
    e.preventDefault();
    const i = S.plans.findIndex((p) => p.id == el.dataset.w),
      j = i + k;
    if (j < 0 || j >= S.plans.length) return;
    [S.plans[i], S.plans[j]] = [S.plans[j], S.plans[i]];
    S.sorted = true;
    save();
    list();
    $('#' + el.id).focus();
  });
  li.onclick = (e) => {
    if (skip) return;
    const x = e.target.closest('.wx');
    if (x) {
      const i = S.plans.findIndex((p) => p.id == x.dataset.x),
        p = S.plans[i];
      keep();
      drop(p);
      plans();
      toast(`${p.name}: 목록에서 뺐습니다`, 1);
      (li.querySelectorAll('.wx')[Math.min(i, S.plans.length - 1)] || $('.adds button')).focus();
      return;
    }
    const b = e.target.closest('[data-w]');
    if (b) {
      S.sel = +b.dataset.w;
      toPlan();
      plans();
    }
  };
  $('#plan').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const p = cur(),
      d = b.dataset;
    if ('open' in d) return openPick();
    if ('del' in d) {
      keep();
      drop(p);
      toast(`${p.name}: 목록에서 뺐습니다`, 1);
    } else if (d.s) {
      if (+d.s + 1 != p.b) {
        p.b = +d.s + 1;
        if (p.a >= p.b) p.a = p.b - 1;
      }
    } else if (d.ea) p.e = +d.ea ? all() : Object.fromEntries(Object.keys(E).map((k) => [k, []]));
    else if (d.row) {
      const a = all()[d.row];
      p.e[d.row] = p.e[d.row].length == a.length ? [] : a;
    } else if (d.ext) {
      const k = d.ext,
        n = all()[k].find((i) => i > 5 && !p.e[k].includes(i));
      p.e[k] = n ? [...p.e[k], n] : p.e[k].filter((i) => i < 6);
    } else if (d.c) {
      const a = p.e[d.c],
        i = +d.i;
      p.e[d.c] = a.includes(i) ? a.filter((x) => x != i) : [...a, i];
    }
    plans();
  });
  $('#plan').addEventListener('change', (e) => {
    const k = e.target.dataset.lv,
      p = cur();
    if (k) {
      p[k] = +e.target.value;
      if (p.a > p.b) p[k == 'a' ? 'b' : 'a'] = p[k];
      plans();
    }
  });
  $('#plan').addEventListener('input', (e) => {
    if ('name' in e.target.dataset) {
      cur().name = e.target.value;
      list();
      save();
    }
  });
  const mk = (t, x) => {
    const p = {
      id: S.n++,
      t,
      name: x ? x.n : (t == 'c' ? '모험가 ' : '동반자 ') + (S.plans.filter((p) => p.t == t).length + 1),
      a: 0,
      b: 13,
    };
    if (x) p.c = x.n;
    if (t == 'c') p.e = all();
    S.plans.push(p);
    return p;
  };
  const show = (p) => {
    S.sel = p.id;
    toPlan();
    plans();
    $('#w' + p.id).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  // 선택 창
  let pt = 'c';
  const dlg = $('#pick');
  const sl = (id, first, a) =>
    ($(id).innerHTML = `<option value="">${first}</option>` + a.map((v) => `<option>${v}</option>`).join(''));
  function tab(t) {
    pt = t;
    const u = (k) => [...new Set(RO[t].map((x) => x[k]).filter((v) => v && !v.startsWith('모든')))];
    sl('#f-r', '희귀도', u('r'));
    sl('#f-k', t == 'c' ? '무기' : '종족', u('k'));
    $('#f-k').setAttribute('aria-label', t == 'c' ? '무기' : '종족');
    sl('#f-e', '속성', Object.keys(EC));
    $('#q').value = '';
    for (const b of $('#tabs').children) {
      b.setAttribute('aria-pressed', b.dataset.t == t);
    }
    cards();
    $('#cards').scrollTop = 0;
  }
  const FW = '대검 태도 쌍검 랜스 해머 차지액스 헤비보우건 활 불 물 번개 얼음 용';
  function cards() {
    const q = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean),
      [r, k, e] = ['#f-r', '#f-k', '#f-e'].map((i) => $(i).value),
      has = new Set(S.plans.filter((p) => p.t == pt && p.c).map((p) => p.c)),
      any = (v) => v.startsWith('모든');
    const a = RO[pt].filter(
      (x) =>
        (!r || x.r == r) &&
        (!k || x.k == k || any(x.k)) &&
        (!e || x.e == e || any(x.e)) &&
        q.every((w) => (Object.values(x).join(' ') + (any(x.k) ? FW : '')).toLowerCase().includes(w)),
    );
    $('#cards').innerHTML =
      a
        .map(
          (x) =>
            `<button type="button" class="pc" data-n="${x.n}" aria-pressed="${has.has(x.n)}">${av(x, pt)}<div>${x.n}<small>${x.r}, ${desc(x, pt)}</small></div><span class="ck" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 14 14"><path d="m2 7.500 3.500 3.500L12 3.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`,
        )
        .join('') ||
      '<p class="hint" style="grid-column:1/-1">조건에 맞는 캐릭터가 없습니다. 검색어나 필터를 바꿔 보세요.</p>';
    const c = (t) => S.plans.filter((p) => p.t == t).length;
    $('#cnt').textContent = `모험가 ${c('c')}, 동반자 ${c('d')} 선택됨`;
  }
  function openPick() {
    tab(cur()?.t || 'c');
    dlg.showModal();
  }
  // 뺀 캐릭터의 설정은 보관했다가 다시 고르면 되살림
  function drop(p) {
    if (p.c) (S.off ??= {})[p.t + p.c] = p;
    S.plans = S.plans.filter((q) => q != p);
  }
  function pickOne(t, n) {
    const p = S.plans.find((q) => q.t == t && q.c == n);
    if (p) return drop(p);
    const o = S.off?.[t + n];
    if (o) {
      S.plans.push(o);
      delete S.off[t + n];
      S.sel = o.id;
    } else
      S.sel = mk(
        t,
        RO[t].find((x) => x.n == n),
      ).id;
  }
  $('#tabs').onclick = (e) => e.target.dataset.t && tab(e.target.dataset.t);
  for (const i of ['#q', '#f-r', '#f-k', '#f-e']) $(i).addEventListener('input', cards);
  $('#q').onkeydown = (e) => {
    if (e.key == 'Enter') e.preventDefault();
  };
  $('#cards').onclick = (e) => {
    const b = e.target.closest('.pc');
    if (!b) return;
    const n = b.dataset.n,
      y = $('#cards').scrollTop;
    pickOne(pt, n);
    plans();
    cards();
    $('#cards').scrollTop = y;
    [...document.querySelectorAll('.pc')].find((c) => c.dataset.n == n)?.focus({ preventScroll: true });
  };
  dlg.addEventListener('close', () => {
    toPlan();
    const c = cur();
    if (c) $('#w' + c.id).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  $('#own').onclick = () => {
    keep();
    const p = mk(pt);
    dlg.close();
    show(p);
    $(`#p${p.id}n`).select();
  };
  dlg.onclick = (e) => {
    if (e.target == dlg) dlg.close();
  };
  $('#open').onclick = openPick;
  // ── 게임 사진으로 보유량 입력 (인식기는 scan.js) ──
  const sd = $('#scan');
  let shots = [],
    busy = false;
  const note = (t, w) => {
    const p = document.createElement('p');
    if (w) p.className = 'w';
    p.textContent = t;
    $('#sm').append(p);
  };
  function scanView() {
    const box = $('#sl'),
      R = shots.length ? Scan.total(shots) : null;
    box.textContent = '';
    $('#su').textContent = shots.length ? '사진 더 추가' : '사진 고르기';
    $('#sa').disabled = !R;
    $('#ex').hidden = !!R;
    if (!R) return;
    const row = (k, ic0, name, sub, val, q, at) => {
      const d = document.createElement('div');
      d.className = 'sr' + (q ? ' q' : '') + (k == 'zeni' ? ' zn' : '');
      d.innerHTML = `${ic0}<div>${name}<small>${sub}</small></div><span></span><input data-s="${k}" inputmode="numeric" aria-label="${name} 개수" value="${f(val)}">`;
      if (at?.length == 1) {
        const [I, [x, y, w, h]] = at[0],
          c = document.createElement('canvas');
        c.width = 164;
        c.height = 60;
        c.getContext('2d').drawImage(I.c, x, y, w, h, 0, 0, 164, 60);
        d.children[2].append(c);
      }
      box.append(d);
    };
    const now = (k) => S.own[k] || 0,
      was = (k) => '현재 ' + f(now(k)),
      z = R.zeni;
    if (z) {
      const keep0 = z.step > 1 && Math.abs(now('zeni') - z.n) <= z.step;
      row(
        'zeni',
        '<span class="zc"></span>',
        '제니',
        keep0 ? `사진 ${z.text}, 입력해 둔 값 유지` : z.step > 1 ? `사진 ${z.text}, 대략값` : was('zeni'),
        keep0 ? now('zeni') : z.n,
        false,
      );
    }
    const cut = [];
    let bad = 0;
    for (const k of Object.keys(M)) {
      const e = R.items[k];
      if (!e) continue;
      if (!e.at.length && !e.none) {
        cut.push(M[k][0]);
        continue;
      }
      const q = !e.ok;
      bad += q;
      row(
        k,
        ic(k),
        M[k][0],
        q
          ? '숫자를 확인하세요'
          : e.none
            ? '사진에 없음, ' + was(k)
            : (e.at.length > 1 ? e.at.length + '칸 합계, ' : '') + was(k),
        e.n,
        q,
        e.at,
      );
    }
    if (R.low)
      note('사진 크기가 작아 숫자가 틀릴 수 있습니다. 줄이지 않은 원본 스크린샷을 쓰면 정확합니다.', 1);
    else if (bad) note(`흐리게 읽힌 재료가 ${bad}종 있습니다. 주황색 칸의 숫자를 확인하세요.`, 1);
    if (cut.length)
      note(`화면 아래에 잘린 재료: ${cut.join(', ')}. 더 내려서 찍은 사진을 추가하면 함께 읽습니다.`);
    if (z?.step > 1)
      note(`제니는 게임에 ${z.text}처럼 줄여 나와서 대략값입니다. 정확한 값은 직접 고쳐 주세요.`);
  }
  async function readShots(files) {
    files = [...files].filter((x) => x.type.startsWith('image/'));
    if (busy || !files.length) return;
    busy = true;
    $('#sa').disabled = true;
    let fail = 0;
    for (const [i, x] of files.entries()) {
      $('#sm').textContent = '';
      note(`사진 읽는 중 (${i + 1}/${files.length})`);
      await new Promise((r) => setTimeout(r, 30));
      const u = URL.createObjectURL(x),
        im = new Image();
      try {
        im.src = u;
        await im.decode();
        const r = Scan.scan(im);
        r ? shots.push(r) : fail++;
      } catch {
        fail++;
      }
      URL.revokeObjectURL(u);
    }
    busy = false;
    $('#sm').textContent = '';
    if (fail)
      note(
        `${files.length}장 중 ${fail}장에서 주머니 화면을 찾지 못했습니다. 아래 예시처럼 주머니의 육성란을 찍은 사진인지 확인하세요.`,
        1,
      );
    scanView();
  }
  $('#shot').onclick = () => {
    shots = [];
    $('#sm').textContent = '';
    scanView();
    sd.showModal();
  };
  $('#sx').onclick = () => sd.close();
  sd.onclick = (e) => {
    if (e.target == sd) sd.close();
  };
  sd.addEventListener('close', () => {
    shots = [];
    $('#sl').textContent = '';
  });
  $('#ex .xg').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.currentTarget.classList.toggle('big');
    b.scrollIntoView({ block: 'nearest' });
  };
  $('#sf').onchange = (e) => {
    readShots(e.target.files);
    e.target.value = '';
  };
  for (const t of ['dragover', 'dragleave', 'drop'])
    $('#drop').addEventListener(t, (e) => {
      e.preventDefault();
      $('#drop').classList.toggle('over', t == 'dragover');
      if (t == 'drop') readShots(e.dataTransfer.files);
    });
  document.addEventListener('paste', (e) => {
    if (sd.open && e.clipboardData?.files.length) {
      e.preventDefault();
      readShots(e.clipboardData.files);
    }
  });
  $('#sl').addEventListener('input', (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 11);
    e.target.value = v ? f(v) : '';
    e.target.closest('.sr').classList.remove('q');
  });
  $('#sa').onclick = () => {
    keep();
    const a = [...$('#sl').querySelectorAll('[data-s]')];
    for (const i of a) S.own[i.dataset.s] = +i.value.replace(/\D/g, '');
    sd.close();
    mats();
    out();
    toast(`보유량 ${a.length}종을 입력했습니다`, 1);
  };
  $('#need').addEventListener('input', (e) => {
    const k = e.target.id == 'o-zeni' ? 'zeni' : e.target.dataset.o;
    if (!k) return;
    const v = e.target.value.replace(/\D/g, '').slice(0, 11);
    S.own[k] = +v;
    e.target.value = v ? f(v) : '';
    out();
  });
  for (const i of document.querySelectorAll('[data-ei]')) i.src = EI[i.dataset.ei];
  const fold = () => {
    for (const b of document.querySelectorAll('.fold')) {
      const o = !!S.open?.[b.dataset.fold];
      b.setAttribute('aria-expanded', o);
      b.firstElementChild.textContent = o ? '세부 내용 접기' : '세부 내용 표시';
      $('#f-' + b.dataset.fold).hidden = !o;
    }
  };
  for (const x of ['#en', '#zi'])
    $(x).addEventListener('click', (e) => {
      const b = e.target.closest('.fold');
      if (!b) return;
      const o = (S.open ??= {});
      o[b.dataset.fold] = !o[b.dataset.fold];
      fold();
      save();
    });
  fold();
  $('#il').addEventListener('input', (e) => {
    const { i, c } = e.target.dataset;
    if (i) {
      inc()[i] = e.target.checked ? IM[i] : 0;
      const n = $('#n-' + i);
      if (n) n.value = inc()[i] || '';
    } else if (c) {
      const v = Math.min(IM[c], +e.target.value.replace(/\D/g, ''));
      inc()[c] = v;
      e.target.value = v || '';
      $('#i-' + c).checked = v > 0;
    }
    out();
  });
  for (const b of document.querySelectorAll('[data-ia]'))
    b.onclick = () => {
      S.inc = +b.dataset.ia ? { ...IM } : {};
      incIn();
      out();
    };
  $('#d-b').onchange = (e) => {
    D().b = e.target.checked;
    out();
  };
  $('#d-r').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      D().r = +b.dataset.r;
      out();
    }
  };
  for (const [i, k] of [
    ['#d-e', 'e'],
    ['#d-n', 'n'],
  ])
    $(i).oninput = (e) => {
      const v = e.target.value.replace(/\D/g, '').slice(0, 5);
      D()[k] = +v;
      e.target.value = v ? f(v) : '';
      out();
    };
  $('#syn').checked = S.syn;
  $('#syn').onchange = (e) => {
    S.syn = e.target.checked;
    out();
  };
  $('#clr').onclick = () => {
    keep();
    S.own = {};
    mats();
    out();
    toast('보유량을 비웠습니다', 1);
  };
  $('#undo').onclick = () => {
    S = JSON.parse(last);
    fold();
    dayIn();
    mats();
    plans();
    $('#toast').hidden = true;
  };
  $('#copy').onclick = async () => {
    const { N, short } = calc(),
      t = [
        '[육성 재료] 필요 / 부족',
        `제니 ${f(N.zeni)} / ${f(short.zeni)}`,
        ((p) =>
          `필요 에너지 ${f(p.e)} (의뢰 사냥 ${f(p.t)}회, 하루 ${p.per}씩 약 ${f(p.days)}일${p.got ? `, 컨텐츠 제니 ${f(p.got)} 포함` : ''})`)(
          solve(N, short),
        ),
        ...Object.keys(M)
          .filter((k) => N[k] || short[k])
          .map((k) => `${M[k][0]} ${f(N[k])} / ${f(short[k])}`),
      ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      toast('결과를 복사했습니다');
    } catch {
      toast('복사할 수 없습니다. 브라우저의 복사 권한을 확인하세요');
    }
  };
  dayIn();
  mats();
  plans();
  view();
}
