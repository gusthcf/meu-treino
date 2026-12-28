// Motor de animação dos exercícios: esqueleto 3D com ossos de comprimento fixo, desenhado em canvas 2D.
// Uso: const a = T.anim.monta(elemento, "Stiff com barra", { mini, parado, cor }); a.para(); a.toca(); a.fase(0..1); a.fim()
// Eixos (cm): x = para onde a pessoa olha, y = para cima, z = lado direito dela. Chão em y = 0.
// Como descrever um exercício: GUIA.md
window.T = window.T || {};
{
const RAD = Math.PI / 180, { sin, cos, sqrt, abs, max, min, PI, hypot } = Math;
const soma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], vezes = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tam = a => hypot(a[0], a[1], a[2]), uni = a => { const l = tam(a) || 1; return vezes(a, 1 / l); };
const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const lim = (x, a = 0, b = 1) => min(b, max(a, x)), suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const perp = (v, eixo) => soma(v, eixo, -pt(v, eixo)); // parte de v perpendicular ao eixo
const gira = (v, k, g) => { const c = cos(g), s = sin(g), x = cruz(k, v), d = pt(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
const Y = [0, 1, 0];

// ── Corpo: medidas de um homem de 1,75 m ──
const O = { coluna: 54, coxa: 43, canela: 42, braco: 30, ante: 26, punho: 8, tornozelo: 8.4, bola: 13, quadril: 10, ombro: 19, pescoco: 11.5 };

// ── Esqueleto ──
const PADRAO = { quadril: [0, 93, 0], tronco: 0, lombar: 0, toracica: 0, pescoco: 0, cabeca: 0, giro: 0, rola: 0, torce: 0, dobra: 0, escapula: [0, 0], braco: { ang: [4, 60], cot: 8 }, perna: { ang: [0, 0], joe: 0 } };
const direcao = (B, el, az, lado) => { const e = el * RAD, a = az * RAD, h = soma(vezes(B.F, cos(a)), B.S, sin(a) * lado); return { d: soma(vezes(B.U, -cos(e)), h, sin(e)), der: soma(vezes(B.U, sin(e)), h, cos(e)) }; };

// Dois ossos (l1, l2) de a até alvo, joelho/cotovelo apontando para o polo
const dois = (a, alvo, l1, l2, polo) => {
  let v = soma(alvo, a, -1), d = tam(v); const falta = max(0, d - (l1 + l2 - .02), abs(l1 - l2) + .5 - d); v = uni(v); d = max(d, abs(l1 - l2) + .5);
  { const L = l1 + l2 - .01; d = min(L, L - .35 * Math.log(1 + Math.exp((L - d) / .35))); } // perto da extensão total o alvo cede milímetros: o cotovelo e o joelho freiam em vez de estalar
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), h = l1 * sqrt(max(0, 1 - c * c)); let p = perp(polo, v); if (tam(p) < .02) p = perp([.1, 1, .2], v); p = uni(p);
  const m = soma(soma(a, v, l1 * c), p, h); return { m, f: soma(a, v, d), falta, p };
};

const resolve = pose => {
  const p = pose, J = { falta: 0, ar: p.ar || 0 }, B = { F: gira([1, 0, 0], Y, -p.giro * RAD), U: Y, S: gira([0, 0, 1], Y, -p.giro * RAD) };
  if (p.rola) { const e = B.F; B.U = gira(B.U, e, p.rola * RAD); B.S = gira(B.S, e, p.rola * RAD); }
  J.B = B; const N = 12, passo = O.coluna / N; J.col = [];
  // Pernas por ângulo podem partir do joelho ou do tornozelo preso no chão: o quadril sai da conta
  const base = p.raiz ? (() => { const q = p.pernaD || p.perna, r = direcao(B, q.ang[0], q.ang[1], 1), k = soma([p.raiz.p[0], p.raiz.p[1], p.raiz.p[2] || 0], r.d, -O.coxa);
    if (p.raiz.em === "joelho") return k; const s = soma(vezes(r.d, cos(q.joe * RAD)), r.der, -sin(q.joe * RAD)); return soma(k, s, -O.canela); })() : p.quadril;
  let c = [...base]; J.quadril = c;
  for (let i = 0; i <= N; i++) {
    const s = i / N, a = p.tronco + p.lombar * suave(0, .5, s) + p.toracica * suave(.42, .95, s), bc = p.bacia, g = (p.torce * suave(.3, .95, s) + (bc ? bc[0] * (1 - suave(.1, .7, s)) : 0)) * RAD, l = (p.dobra * suave(0, .8, s) + (bc ? bc[1] * (1 - suave(0, .55, s)) : 0)) * RAD; // bacia: [giro, queda] só do quadril, em graus
    let U = gira(B.U, B.S, -a * RAD), F = gira(B.F, B.S, -a * RAD), S = B.S;
    if (l) { U = gira(U, F, l); S = gira(S, F, l); } if (g) { F = gira(F, U, -g); S = gira(S, U, -g); }
    J.col.push({ p: c, U, F, S }); c = soma(c, U, passo);
  }
  const no = s => { const x = lim(s) * N, i = min(N - 1, x | 0), t = x - i, a = J.col[i], b = J.col[i + 1]; return { p: mix3(a.p, b.p, t), U: uni(mix3(a.U, b.U, t)), F: uni(mix3(a.F, b.F, t)), S: uni(mix3(a.S, b.S, t)) }; };
  J.no = no; const alto = J.col[N], om = no(.9);
  // Cabeça: segue a coluna, mais o pescoço e o queixo; "queixo" empurra a cabeça para trás sem inclinar
  { let U = gira(alto.U, alto.S, -p.pescoco * RAD); const F0 = gira(alto.F, alto.S, -p.pescoco * RAD); if (p.tomba) U = gira(U, F0, p.tomba * RAD); J.nuca = alto.p; J.cranio = soma(soma(alto.p, U, O.pescoco), F0, p.queixo || 0); J.cab = { U: gira(U, alto.S, -p.cabeca * RAD), F: gira(F0, alto.S, -p.cabeca * RAD), S: alto.S }; }
  for (const [l, lado] of [["D", 1], ["E", -1]]) {
    let b = p["braco" + l] || p.braco; const q = p["perna" + l] || p.perna, z = v => [v[0], v[1], (v[2] || 0) * lado], esc = p["escapula" + l] || p.escapula;
    // Braço
    let o = soma(soma(soma(om.p, om.S, O.ombro * lado), om.F, -1), om.U, -3.6), alvoDir, ang; if (p.ar && b.ang) o = soma(o, om.U, p.ar * .5);
    if (b.presa) { const m = soma(soma(soma(om.p, om.F, b.presa[0]), om.U, b.presa[1]), om.S, b.presa[2] * lado); b = { ...b, mao: [m[0], m[1], m[2] * lado] }; }
    if (b.reta) { // braço esticado: a mão corre na linha x = r.x (pendurada) ou y = r.y (à frente)
      const L = O.braco + O.ante + O.punho - (b.folga ?? .35), dz = (b.z ?? 18.5) - 18.5, R = sqrt(L * L - dz * dz), q = soma(soma(o, om.U, (b.reta.y != null ? suave(-.35, .95, pt(uni([.8, -.5, 0]), om.U)) : 0) * 6 + esc[1]), om.F, esc[0]);
      if (b.reta.x != null) { const dx = lim(b.reta.x - q[0], -R, R); b = { ...b, mao: [q[0] + dx, q[1] - sqrt(R * R - dx * dx), q[2] * lado + dz] }; } else { const dy = lim(b.reta.y - q[1], -R, R); b = { ...b, mao: [q[0] + sqrt(R * R - dy * dy), q[1] + dy, q[2] * lado + dz] }; }
    }
    const BB = b.rel ? { F: om.F, U: om.U, S: om.S } : B;
    if (b.mao) alvoDir = uni(soma(z(b.mao), o, -1)); else { ang = direcao(BB, b.ang[0], b.ang[1], lado); alvoDir = ang.d; }
    const sobe = suave(-.35, .95, pt(alvoDir, om.U)); // braço acima da linha do ombro leva a escápula junto
    o = soma(soma(soma(o, om.U, sobe * 6 + esc[1]), om.S, ((esc[2] || 0) - sobe * 3.5) * lado), om.F, esc[0]);
    let cot, mao, hinge;
    if (b.mao) { const r = dois(o, z(b.mao), O.braco, O.ante + (b.plana ? 0 : O.punho), z(b.cotovelo || [-.6, -1, .5])); cot = r.m; mao = r.f; J.falta = max(J.falta, r.falta); hinge = vezes(r.p, -1); }
    else { hinge = b.dobra ? uni(perp(z(b.dobra), ang.d)) : ang.der; cot = soma(o, ang.d, O.braco); mao = soma(cot, soma(vezes(ang.d, cos(b.cot * RAD)), hinge, sin(b.cot * RAD)), O.ante + (b.plana ? 0 : O.punho)); }
    const fa = uni(soma(mao, cot, -1)), pun = soma(cot, fa, O.ante); J["ombro" + l] = o; J["cotovelo" + l] = cot; J["punho" + l] = pun; J["mao" + l] = mao; J["dedos" + l] = b.plana ? uni(z(b.plana)) : fa; J["_b" + l] = { hinge, plana: !!b.plana };
    // Perna
    const h = soma(J.quadril, J.col[0].S, O.quadril * lado); let joe, tor, fr, toe, n; J["quadril" + l] = h;
    if (q.pe) {
      const s = (q.sola || 0) * RAD, ab = (q.abre ?? 8) * RAD * lado, F = [cos(ab), 0, sin(ab)]; toe = [F[0] * cos(s), sin(s), F[2] * cos(s)]; n = [-F[0] * sin(s), cos(s), -F[2] * sin(s)];
      const Fg = v => gira(v, Y, -p.giro * RAD); if (p.giro) { toe = Fg(toe); n = Fg(n); }
      const alvo = soma(soma(z(q.pe), n, O.tornozelo), toe, q.ponta ? -O.bola : 0), r = dois(h, alvo, O.coxa, O.canela, q.joelho ? z(q.joelho) : soma(soma(B.F, B.S, .22 * lado), B.U, .4)); joe = r.m; tor = r.f; J.falta = max(J.falta, r.falta); fr = r.p;
    } else {
      const r = direcao(B, q.ang[0], q.ang[1], lado); if (q.tomba) { r.d = gira(r.d, B.F, q.tomba * RAD); r.der = gira(r.der, B.F, q.tomba * RAD); } const k = q.joe * RAD, s = soma(vezes(r.d, cos(k)), r.der, -sin(k)); joe = soma(h, r.d, O.coxa); tor = soma(joe, s, O.canela); fr = r.der;
      const f = soma(vezes(r.der, cos(k)), r.d, sin(k)), pl = (q.tornozelo || 0) * RAD; toe = soma(vezes(f, cos(pl)), s, sin(pl)); n = soma(vezes(s, -cos(pl)), f, sin(pl));
      if (q.sola != null) { const g = q.sola * RAD; toe = soma(vezes(B.F, cos(g)), Y, sin(g)); n = soma(vezes(B.F, -sin(g)), Y, cos(g)); }
    }
    J["joelho" + l] = joe; J["tornozelo" + l] = tor; J["_p" + l] = { fr, toe, n }; J["pe" + l] = soma(tor, n, -O.tornozelo); J["ponta" + l] = soma(J["pe" + l], toe, O.bola);
  }
  return J;
};

// ── Interpolação de poses (os números de qualquer profundidade) ──
const funde = (a, b) => { if (b === undefined) return a; if (typeof b !== "object" || b === null || Array.isArray(b) || typeof a !== "object" || a === null) return b; const r = { ...a }; for (const k in b) r[k] = funde(a[k], b[k]); return r; };
const troca = (a, b) => { // pose seguinte herda da anterior; um membro só guarda um modo (ang, mao, pe, presa ou reta)
  const r = funde(a, b); for (const k of ["braco", "perna"]) if (b[k]) for (const l of ["D", "E"]) if (!b[k + l]) delete r[k + l]; for (const k of ["braco", "bracoD", "bracoE", "perna", "pernaD", "pernaE"]) if (b[k]) { r[k] = funde(a[k] || a[k.slice(0, 5)] || {}, b[k]); const modos = ["ang", "mao", "pe", "presa", "reta"], m = modos.find(x => b[k][x]); if (m) for (const x of modos) if (x !== m) delete r[k][x]; } return r;
};
const entre = (a, b, t) => { if (typeof a === "number" && typeof b === "number") return a + (b - a) * t; if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => entre(x, b[i] ?? x, t)); if (a && b && typeof a === "object" && typeof b === "object") { const r = {}; for (const k in a) r[k] = k in b ? entre(a[k], b[k], t) : a[k]; for (const k in b) if (!(k in a)) r[k] = b[k]; return r; } return t < .5 ? a : b; };
// Curva que passa por todas as poses com aceleração contínua: spline cúbica natural. "nos" acha os pontos de controle uma vez; o quadro só soma quatro pesos
const conta = (f, ...p) => { const a = p.find(x => x !== undefined); if (typeof a === "number") return f(...p.map(x => x ?? a)); if (Array.isArray(a)) return a.map((_, i) => conta(f, ...p.map(x => x?.[i]))); if (a && typeof a === "object") { const r = {}; for (const x of p) for (const k in x) if (!(k in r)) r[k] = conta(f, ...p.map(y => y?.[k])); return r; } return a; };
const nos = (P, volta) => { const n = P.length, q = k => volta ? (k + n) % n : k; let c = P; for (let g = 0; g < 24; g++) { const d = [...c]; for (let i = 0; i < n; i++) if (volta || (i && i < n - 1)) d[i] = conta((p, a, b) => (6 * p - a - b) / 4, P[i], d[q(i - 1)], d[q(i + 1)]); c = d; } return c; };
const pesa = (a, b, c, d, t) => { const u = 1 - t, w0 = u * u * u / 6, w3 = t * t * t / 6, w1 = (3 * t * t * t - 6 * t * t + 4) / 6, w2 = 1 - w0 - w1 - w3, f = (a, b, c, d) => { if (typeof b === "number") return a * w0 + b * w1 + c * w2 + d * w3; if (Array.isArray(b)) { const r = []; for (let i = 0; i < b.length; i++) r.push(f(a?.[i] ?? b[i], b[i], c?.[i] ?? b[i], d?.[i] ?? b[i])); return r; } if (b && typeof b === "object") { const r = {}; for (const k in b) r[k] = f(a?.[k] ?? b[k], b[k], c?.[k] ?? b[k], d?.[k] ?? b[k]); return r; } return t < .5 ? b : c ?? b; }; return f(a, b, c, d); };
const curva = (P, C, u) => { const n = P.length - 1; if (n < 1) return { ...P[0] }; if (n === 1) return entre(P[0], P[1], u); const x = lim(u) * n, i = min(n - 1, x | 0), f = (a, b) => conta((p, q) => 2 * p - q, a, b); return pesa(i ? C[i - 1] : C.a ||= f(C[0], C[1]), C[i], C[i + 1], i + 2 <= n ? C[i + 2] : C.z ||= f(C[n], C[n - 1]), x - i); };

// Ciclo sem fim: passa por todas as poses e volta à primeira sem emenda. espelha = a segunda metade troca os lados
const espelho = p => { const r = { ...p }; for (const k of ["braco", "perna"]) { r[k + "D"] = p[k + "E"] || p[k]; r[k + "E"] = p[k + "D"] || p[k]; } for (const k of ["torce", "rola", "dobra", "giro"]) if (p[k]) r[k] = -p[k]; if (p.bacia) r.bacia = p.bacia.map(x => -x); return r; };
const redonda = (C, u) => { const n = C.length, x = (((u % 1) + 1) % 1) * n, i = x | 0, q = k => C[(k + n) % n]; return pesa(q(i - 1), q(i), q(i + 1), q(i + 2), x - i); };

// ── Ritmo do treino ──
// Velocidade em forma de sino: nasce e morre em zero junto com a aceleração, para nada arrancar nem parar seco.
// Subida: arranca cedo, segura um pouco no ponto difícil e trava macio. Descida: velocidade controlada e freio longo no fim.
const sino = v => { const N = 200, V = [], S = [0]; for (let i = 0; i <= N; i++) V.push(v(i / N)); for (let i = 0; i < N; i++) S.push(S[i] + (V[i] + V[i + 1] + 4 * v((i + .5) / N)) / 6); const T = S[N]; // devolve posição, e em .a a aceleração
  const f = x => { if (x <= 0) return 0; if (x >= 1) return 1; const q = x * N, i = q | 0, t = q - i, t2 = t * t, t3 = t2 * t; return ((2 * t3 - 3 * t2 + 1) * S[i] + (t3 - 2 * t2 + t) * V[i] + (3 * t2 - 2 * t3) * S[i + 1] + (t3 - t2) * V[i + 1]) / T; };
  f.a = x => x <= 0 || x >= 1 ? 0 : (v(min(1, x + .01)) - v(max(0, x - .01))) * 50 * N / T; return f; };
const SOBE = sino(x => suave(0, .4, x) * suave(0, .62, 1 - x) * (1 - .2 * Math.exp(-(((x - .5) / .17) ** 2)))), DESCE = sino(x => suave(0, .5, x) * suave(0, .5, 1 - x));

// ── Pincel: cada forma é o contorno de elipsoides projetados, unidos dois a dois ──
const NDIR = 40, DIR = Array.from({ length: NDIR }, (_, i) => [cos(i / NDIR * 2 * PI), sin(i / NDIR * 2 * PI)]);
class Cena {
  constructor(vista) {
    const a = vista.giro * RAD, b = vista.alto * RAD; this.r = [cos(a), 0, -sin(a)]; this.v = [sin(a) * cos(b), sin(b), cos(a) * cos(b)]; this.u = [-sin(a) * sin(b), cos(b), -cos(a) * sin(b)];
    // A ordem de desenho usa o eixo mais próximo da câmera, para objetos compridos não trocarem de lugar
    const q = Math.round(vista.giro / 90) * 90, o = abs(vista.giro - q) <= 32 ? q * RAD : a; this.o = [sin(o), 0, cos(o)]; this.itens = [];
  }
  bola(p, r) { return { x: pt(p, this.r), y: -pt(p, this.u), d: pt(p, this.o), r, p }; }
  ovo(p, eixos) { let a = 0, b = 0, c = 0; for (const e of eixos) { const x = pt(e, this.r), y = -pt(e, this.u); a += x * x; b += x * y; c += y * y; } return { x: pt(p, this.r), y: -pt(p, this.u), d: pt(p, this.o), a, b, c, p }; }
  item(prof, f) { this.itens.push({ prof, f }); }
  desenha(ctx, est) { this.itens.sort((a, b) => a.prof - b.prof); for (const i of this.itens) i.f(ctx, est); }
}
const apoio = (b, i, mais, esc) => { const [nx, ny] = DIR[i]; if (b.r !== undefined) { const r = b.r * esc + mais; return [b.x + nx * r, b.y + ny * r]; } const q = sqrt(b.a * nx * nx + 2 * b.b * nx * ny + b.c * ny * ny) || 1e-6, k = esc / q; return [b.x + (b.a * nx + b.b * ny) * k + nx * mais, b.y + (b.b * nx + b.c * ny) * k + ny * mais]; };
// Fecho convexo de um grupo de elipses
const fecho = (P, bs, mais = 0, esc = 1, dx = 0, dy = 0) => { for (let i = 0; i < NDIR; i++) { let m = -1e9, q; const d = DIR[i]; for (const b of bs) { const a = apoio(b, i, mais, esc), s = a[0] * d[0] + a[1] * d[1]; if (s > m) { m = s; q = a; } } i ? P.lineTo(q[0] + dx, q[1] + dy) : P.moveTo(q[0] + dx, q[1] + dy); } P.closePath(); };
const corrente = (bs, mais = 0, esc = 1, dx = 0, dy = 0) => { const P = new Path2D(); if (bs.length === 1) fecho(P, bs, mais, esc, dx, dy); for (let i = 1; i < bs.length; i++) fecho(P, [bs[i - 1], bs[i]], mais, esc, dx, dy); return P; };
// Curva pelos perfis [t, frente, lado, raio]
const perfil = (L, n) => { const r = []; for (let i = 0; i <= n; i++) { const t = mix(L[0][0], L[L.length - 1][0], i / n); let k = 0; while (k < L.length - 2 && t > L[k + 1][0]) k++; const a = L[max(0, k - 1)], b = L[k], c = L[k + 1], d = L[min(L.length - 1, k + 2)], h = c[0] - b[0], x = (t - b[0]) / h, x2 = x * x, x3 = x2 * x;
  r.push([t, ...[1, 2, 3].map(j => { const m1 = k ? (c[j] - a[j]) / (c[0] - a[0]) * h : c[j] - b[j], m2 = k + 2 < L.length ? (d[j] - b[j]) / (d[0] - b[0]) * h : c[j] - b[j]; return (2 * x3 - 3 * x2 + 1) * b[j] + (x3 - 2 * x2 + x) * m1 + (3 * x2 - 2 * x3) * c[j] + (x3 - x2) * m2; })]); } return r; };

const COXA = perfil([[0, .2, 0, 9.4], [.16, .9, .4, 9.6], [.42, 1.5, .5, 8.7], [.72, .8, 0, 6.9], [.92, .5, 0, 5.8], [1, .5, 0, 5.6]], 9);
const CANELA = perfil([[0, .5, 0, 5.6], [.1, .1, 0, 5.1], [.3, -1.5, .3, 5.9], [.5, -1.1, .2, 5.1], [.76, 0, 0, 3.8], [1, .3, 0, 3.5]], 9);
const BRACO = perfil([[0, 0, -.6, 7], [.16, 0, .5, 7.1], [.4, .5, .3, 5.8], [.62, .6, 0, 5.4], [.86, .2, 0, 4.4], [1, 0, 0, 4.2]], 8);
const BOJO = BRACO.map(([t]) => 1.5 * suave(.18, .52, t) * (1 - suave(.6, .95, t))); // o braço engrossa na frente quando o cotovelo dobra
const ANTE = perfil([[0, 0, 0, 4.2], [.2, .3, .3, 4.8], [.45, .2, .1, 4.3], [.8, 0, 0, 3.1], [1, 0, 0, 2.8]], 7);
// Tronco: [altura na coluna, frente, meia largura, meia profundidade, meia altura]
const TRONCO = [[-.1, -.6, 11, 9, 5], [.02, -1.4, 15.6, 11, 7], [.16, -.4, 14.8, 10, 6], [.32, .3, 13.4, 9, 6], [.48, .5, 14.6, 9.8, 6], [.64, .6, 16.6, 11, 6], [.78, .3, 17, 11, 6], [.9, -.6, 14.4, 8.8, 5], [1, -.8, 7.5, 6.6, 4]];

// Músculos: peça onde ficam, [t, frente, lado, raio]..., e para onde a superfície olha [frente, lado]
const MUSC = {
  peito: ["tronco", [[[.72, 5.6, 4.6, 5.4], [.74, 5.4, 9, 5.6], [.82, 3.2, 14.5, 3.6]]], [1, .1]],
  abdomen: ["tronco", [[[.1, 6.4, 3.1, 3], [.17, 6.6, 3.1, 3]], [[.25, 6.2, 3.2, 3], [.31, 6.2, 3.2, 3]], [[.39, 6.6, 3.3, 3], [.45, 6.8, 3.3, 3]], [[.52, 7.4, 3.3, 2.7], [.56, 7.6, 3.3, 2.7]]], [1, 0]],
  obliquo: ["tronco", [[[.12, 3.2, 11, 3.6], [.3, 3.4, 9.6, 3.7], [.46, 4.6, 9.8, 3.4]]], [.5, .8]],
  serratil: ["tronco", [[[.66, 3, 14, 3]], [[.58, 2.6, 13.4, 3]], [[.5, 2.2, 12.6, 2.8]]], [.3, 1]],
  costas: ["tronco", [[[.77, -4.4, 12.4, 5], [.62, -5.2, 9.6, 6.8], [.43, -5, 6.6, 5.8], [.22, -5.2, 3.8, 3.4]]], [-.9, .45]],
  meio: ["tronco", [[[.9, -5, 5.4, 4], [.78, -6.6, 5, 4.4], [.64, -7, 3.4, 3.2]]], [-1, 0]],
  trapezio: ["tronco", [[[1.02, -3, 2, 3.4], [.95, -4, 9, 3.6], [.88, -5.4, 2.4, 4.4], [.74, -6.6, 2, 3.4], [.6, -6.8, 1.2, 2]]], [-.8, .1]],
  lombar: ["tronco", [[[.06, -8.4, 3.4, 3], [.24, -6.6, 3.4, 3.1], [.42, -6.2, 3.4, 2.8]]], [-1, 0]],
  gluteo: ["tronco", [[[.06, -6, 7.4, 6.4], [-.06, -6.6, 7.6, 6.8]]], [-1, .35]],
  ombro: ["braco", [[[-.02, 0, 1.5, 5.6], [.16, .2, 2.2, 5.2], [.4, .3, 1.8, 2.6]]], [0, 1]],
  "ombro frente": ["braco", [[[0, 3, .4, 4.6], [.2, 2.8, .8, 4.2], [.4, 1.8, .8, 2.4]]], [1, .3]],
  "ombro atras": ["braco", [[[0, -3, .4, 4.6], [.2, -2.8, .8, 4.2], [.4, -1.6, .8, 2.4]]], [-1, .3]],
  biceps: ["braco", [[[.3, 2, -.4, 3], [.56, 2.9, -.2, 3.7], [.8, 2, 0, 2.8], [.92, 1.4, 0, 1.8]]], [1, 0]],
  triceps: ["braco", [[[.2, -2, .2, 3], [.42, -2.6, .3, 3.9], [.66, -2.6, 0, 3.2], [.88, -1.4, 0, 1.9]]], [-1, .2]],
  antebraco: ["ante", [[[.08, .8, .6, 3], [.28, .9, .8, 3.5], [.6, .4, .3, 2.3]]], [.4, .8]],
  quadriceps: ["coxa", [[[.14, 3.6, 1.6, 5.4], [.42, 4.2, 2, 5.6], [.7, 3.2, 1.4, 4.2], [.86, 2.2, .4, 2.6]]], [1, .2]],
  posterior: ["coxa", [[[.12, -4, 0, 5], [.42, -3.2, .2, 5], [.72, -2.6, .3, 3.9], [.94, -2.2, .3, 2.4]]], [-1, 0]],
  adutor: ["coxa", [[[.05, 0, -4.4, 4], [.35, 0, -4.4, 3.6], [.6, 0, -3, 2.2]]], [.2, -1]],
  panturrilha: ["canela", [[[.08, -2, .4, 3.4], [.26, -3.4, .6, 4.1], [.44, -2.8, .4, 3.3], [.66, -1, 0, 1.9]]], [-1, .15]],
};
const NOMES = Object.keys(MUSC);
const RESPIRA = s => suave(.2, .55, s) * (1 - suave(.75, .95, s)); // quanto cada altura do tronco abre com o ar (cm)

// Lados de um membro como curva contínua (pelos pontos do meio), para a silhueta não mostrar os cortes. l = [x, y, x, y...]
const liso = (P, l, cont) => { const n = l.length; cont ? P.lineTo(l[0], l[1]) : P.moveTo(l[0], l[1]); if (n < 6) { P.lineTo(l[n - 2], l[n - 1]); return; } for (let i = 2; i < n - 2; i += 2) { const f = i >= n - 4; P.quadraticCurveTo(l[i], l[i + 1], f ? l[i + 2] : (l[i] + l[i + 2]) / 2, f ? l[i + 3] : (l[i + 1] + l[i + 3]) / 2); } };
// ── Volume: cada peça ganha um degradê atravessado no membro, virado para a luz (de cima, à esquerda) ──
const LUZ = [-.55, -.83], raioDe = b => b.r !== undefined ? b.r : sqrt(max(b.a, b.c));
const degrade = (ctx, tons, bs, solto) => {
  const a = bs[0], b = bs[bs.length - 1]; let w = 0; for (const x of bs) w += raioDe(x) / bs.length; let dx = b.x - a.x, dy = b.y - a.y; const L = hypot(dx, dy), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; let gx = LUZ[0], gy = LUZ[1];
  if (!solto && L > .01) { const nx = -dy / L, ny = dx / L, K = max(-1, min(1, (nx * LUZ[0] + ny * LUZ[1]) * 1.2)) * min(1, L / w), q = (K < 0 ? -1 : 1) / max(.32, abs(K)); gx = nx * q; gy = ny * q; } // membro na direção da luz fica no tom do meio, sem trocar de lado de repente
  else w += L / 2; w *= 1.12; const g = ctx.createLinearGradient(mx + gx * w, my + gy * w, mx - gx * w, my - gy * w); g.addColorStop(.04, tons[0]); g.addColorStop(.46, tons[1]); g.addColorStop(.86, tons[2]); g.addColorStop(1, tons[3] || tons[2]); return g;
};

// Sombra de contato: só aparece sobre o que já está pintado, nunca contra o fundo
const contato = (ctx, E, P) => { if (!E.vao) return; ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = E.c.contorno; ctx.fill(P); ctx.globalCompositeOperation = "source-over"; };

// ── Desenho do corpo ──
const corpo = (C, J, ex) => {
  const ex0 = ex, { itens } = C, ordem = ex.ordem || {}, luz = ex._luz;
  // sombra curta em volta (separa do que está atrás) e a peça com degradê
  const pinta = (ctx, E, bs, tom, fora, solto) => { if (fora) contato(ctx, E, corrente(fora, E.vao)); const P = corrente(bs); ctx.fillStyle = degrade(ctx, E.c[tom], bs, solto); ctx.fill(P); return P; };
  // Pele de braço e perna: faixas de tom que correm ao longo do membro e dobram junto com ele (sem bola no joelho nem no cotovelo)
  const eixos = bs => { const n = bs.length, d = [], r = []; for (let i = 0; i < n - 1; i++) d.push([bs[i + 1].x - bs[i].x, bs[i + 1].y - bs[i].y]); for (let i = 0; i < n; i++) { let x = 0, y = 0; for (let k = -3; k < 3; k++) { const q = d[i + k]; if (q) { const w = 3.5 - abs(k + .5); x += q[0] * w; y += q[1] * w; } } const l = hypot(x, y) || 1; r.push([-y / l, x / l, max(-1, min(1, (-y * LUZ[0] + x * LUZ[1]) / l * 1.2)) * min(1, l / 30), min(1, l / 30)]); } return r; };
  // Dobra do joelho e do cotovelo: a junta vira um leque de cortes que gira de um osso para o outro, redondo por fora, sem bola nem quina
  const LEQUE = 4, dobra = (bs, k) => { const ex = eixos(bs), n = bs.length - 1, a = bs[0], j = bs[k], b = bs[n], x1 = j.x - a.x, y1 = j.y - a.y, x2 = b.x - j.x, y2 = b.y - j.y, l1 = hypot(x1, y1), l2 = hypot(x2, y2), g = abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)), w = suave(.3, 1.1, g) * suave(8, 18, min(l1, l2)); if (g < .3 || w < .01) return { bs, ex, k0: k, km: k, k1: k };
    const vira = (e, px, py) => { let x = mix(e[0], px, w), y = mix(e[1], py, w); const l = hypot(x, y) || 1; x /= l; y /= l; const f = abs(e[2]) < 1e-3 ? 1 : min(1, abs(e[3])); return [x, y, max(-1, min(1, (x * LUZ[0] + y * LUZ[1]) * 1.2)) * f, f]; };
    const E2 = ex.map((e, i) => i < k ? vira(e, -y1 / l1, x1 / l1) : i > k ? vira(e, -y2 / l2, x2 / l2) : e), p = E2[k - 1], q = E2[k + 1], a0 = Math.atan2(p[1], p[0]); let da = Math.atan2(q[1], q[0]) - a0; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI;
    const am = a0 + da / 2, bx = cos(am), by = sin(am), fora = bx * (x1 / l1 - x2 / l2) + by * (y1 / l1 - y2 / l2) > 0 ? 1 : -1; // por dentro todos os cortes se encontram no vinco
    const L = []; for (let i = 0; i <= LEQUE; i++) { const t = a0 + da * i / LEQUE, x = cos(t), y = sin(t); L.push([x, y, max(-1, min(1, (x * LUZ[0] + y * LUZ[1]) * 1.2)) * mix(p[3], q[3], i / LEQUE), 1, bx * 1.06, by * 1.06, fora]); }
    return { bs: [...bs.slice(0, k), ...L.map(() => j), ...bs.slice(k + 1)], ex: [...E2.slice(0, k), ...L, ...E2.slice(k + 1)], k0: k, km: k + LEQUE / 2, k1: k + LEQUE }; };
  const pele = (ctx, E, { bs, ex }, de, ate, tom, sombra) => {
    if (sombra) contato(ctx, E, corrente(sombra, E.vao)); const R = E.c[tom + "Faixas"], N = R.length, salto = E.mini ? 6 : 1;
    { const P = new Path2D(), lado = (i, k) => { const b = bs[i], n = ex[i], d = n[6] && k * n[6] < 0 ? 4 : 0; return [b.x + n[d] * b.r * k, b.y + n[d + 1] * b.r * k]; }, l1 = [], l2 = []; for (let i = de; i <= ate; i++) l1.push(...lado(i, -1)); for (let i = ate; i >= de; i--) l2.push(...lado(i, 1)); liso(P, l1); liso(P, l2, 1); P.closePath(); ctx.fillStyle = E.c[tom][1]; ctx.fill(P); } // fundo no tom do meio
    for (const i of [de, ate]) { if (i && i < bs.length - 1 && de !== ate && bs.length > 18) continue; // pontas redondas, com o mesmo tom das faixas naquele ponto
      const b = bs[i], [nx, ny, K0] = ex[i], K = abs(K0) < .02 ? .02 : K0, x = nx * b.r / K, y = ny * b.r / K, g = ctx.createLinearGradient(b.x + x, b.y + y, b.x - x, b.y - y), t = E.c[tom]; [.04, .46, .86, 1].forEach((p, k) => g.addColorStop(p, t[k])); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); }
    for (let j = 0; j < N; j += salto) { // faixa j: do tom j/N até um pouco depois do próximo, para não sobrar fresta
      const P = new Path2D(), a = j ? 1 - 2 * j / N : 9, z = j + salto >= N ? -9 : 1 - 2 * (j + salto * 1.6) / N, ida = [], volta = [];
      for (let i = de; i <= ate; i++) { const b = bs[i], [nx, ny, K0] = ex[i], K = abs(K0) < .001 ? .001 : K0, p = max(-1, min(1, a / K)), q = max(-1, min(1, z / K)), e = ex[i], ip = e[6] && p * e[6] < 0, iq = e[6] && q * e[6] < 0, x = b.x + (ip ? e[4] : nx) * b.r * p, y = b.y + (ip ? e[5] : ny) * b.r * p; ida.push(x, y); volta.push(b.x + (iq ? e[4] : nx) * b.r * q, b.y + (iq ? e[5] : ny) * b.r * q); }
      const v2 = []; for (let i = volta.length - 2; i >= 0; i -= 2) v2.push(volta[i], volta[i + 1]); liso(P, ida); liso(P, v2, 1); P.closePath(); ctx.fillStyle = R[j]; ctx.fill(P); }
  };
  // Músculos acesos, pintados sobre a peça e recortados pela silhueta dela
  const musculos = (ctx, E, P, peca, faz, fraco = 1) => {
    const lista = NOMES.filter(n => MUSC[n][0] === peca && E.ativos[n]).sort((a, b) => E.ativos[a] - E.ativos[b]); if (!lista.length) return; ctx.save(); ctx.clip(P);
    for (const n of lista) for (const f of MUSC[n][1]) for (const { bs, ver } of faz(f, MUSC[n][2])) { const vis = suave(-.42, .1, ver) * fraco; if (vis < .02) continue; const m = E.mini ? 1.2 : 0, Q = corrente(bs, m), k = lim(E.ativos[n] >= .8 ? E.forca : E.forca * .55 * (E.ativos[n] + .4)); if (!E.mini) { ctx.globalAlpha = vis * .34 * (.4 + .6 * k); ctx.fillStyle = E.c.muscBorda[1]; ctx.fill(corrente(bs, 1.1)); ctx.globalAlpha = vis * .45; ctx.fill(corrente(bs, .5)); } ctx.globalAlpha = vis * .92; ctx.fillStyle = degrade(ctx, E.c.muscBase, bs); ctx.fill(Q); ctx.globalAlpha = vis * k; ctx.fillStyle = degrade(ctx, E.palido ? E.c.muscPalido : E.c.musculo, bs); ctx.fill(Q); if (E.flash) { ctx.globalAlpha = vis * E.flash * .8; ctx.fillStyle = E.c.corpo[0]; ctx.fill(Q); } }
    ctx.restore(); ctx.globalAlpha = 1;
  };
  const viewF = v => pt(v, C.v);
  // Membro: osso(origem, direção, frente, lado, comprimento) → bolas do perfil
  const osso = (o, d, f, s, L, perf) => perf.map(([t, a, b, r]) => C.bola(soma(soma(soma(o, d, t * L), f, a), s, b), r));
  const membro = (L, lado) => (perf, o, d, f, comp) => { let s = cruz(d, f); if (pt(s, J.B.S) * lado < 0) s = vezes(s, -1); return { bs: osso(o, d, f, s, comp, perf), o, d, f, s, comp }; };
  const fazMembro = (m, cheio = 0) => (fx, [nf, ns]) => [{ bs: fx.map(([t, a, b, r]) => C.bola(soma(soma(soma(m.o, m.d, t * m.comp), m.f, a + (nf > .5 ? cheio * .9 : 0)), m.s, b), r + cheio * .45)), ver: viewF(uni(soma(vezes(m.f, nf), m.s, ns))) }];
  const prof = (...ps) => ps.reduce((a, p) => a + pt(p, C.o), 0) / ps.length;

  // Pernas
  const deFrente = abs(pt(J.B.S, C.v)) < .6;
  for (const [l, lado] of [["D", 1], ["E", -1]]) {
    const usa = !ex0.soLado || ex0.soLado === l, h = J["quadril" + l], k = J["joelho" + l], a = J["tornozelo" + l], { fr, toe, n } = J["_p" + l], M = membro(l, lado), d1 = uni(soma(k, h, -1)), d2 = uni(soma(a, k, -1));
    let f1 = perp(fr, d1); f1 = uni(tam(f1) < .05 ? perp(J.B.F, d1) : f1); const f2 = uni(soma(f1, soma(d1, d2), -pt(d2, f1) / max(.08, 1 + pt(d1, d2)))); // a frente da canela gira junto com o joelho: a panturrilha nunca troca de lado
    const cx = M(COXA, h, d1, f1, O.coxa), cn = M(CANELA, k, d2, f2, O.canela), pe = (x, y, r) => C.bola(soma(soma(a, toe, x), n, y), r);
    const tenis = [pe(-5.2, -3.6, 4.1), pe(-1, -2.4, 4.6), pe(5, -3.6, 4), pe(12, -4.6, 3.2), pe(17, -5.4, 2.4)], sola = [pe(-5.8, -6.6, 1.9), pe(5, -6.8, 1.6), pe(13, -6.8, 1.6), pe(18.4, -6.2, 1.5)];
    const pontaFrente = pt(toe, C.v) > .5, longe = pt(soma(h, J.quadril, -1), C.v) < -3, tom = longe ? "corpoL" : "corpo", p0 = prof(h, k, a), pt1 = pt(J.no(.5).p, C.o) + (ordem.tronco || 0), pr = (deFrente && p0 < pt1 + .3 && p0 > pt1 - 4 ? pt1 + .3 : p0) + (ordem["perna" + l] || 0); // de frente ou de costas, as pernas do calção ficam por cima da cintura
    const L = longe ? "L" : "", alinha = pt(d1, d2), reta = alinha > .72;
    const todo = [...cx.bs, ...cn.bs.slice(1)], dj = dobra(todo, cx.bs.length - 1), nf = dj.bs.length - 1;
    const parte = (m, seg, cima) => (ctx, E) => { // cima: esta metade fica por cima e só vai até o meio da dobra
      if (seg === "coxa") { pele(ctx, E, dj, 0, cima ? dj.km : dj.k1, tom, cx.bs.slice(3, reta ? -3 : -1)); const barra = m.bs.slice(0, 5); ctx.fillStyle = degrade(ctx, E.c["roupa" + L], barra); ctx.fill(corrente(barra, .9)); } else pele(ctx, E, dj, cima ? dj.km : dj.k0, nf, tom, cn.bs.slice(reta ? 3 : 2));
      if (E.algum(seg) && usa) musculos(ctx, E, corrente(m.bs), seg, fazMembro(m), longe ? .6 : 1); if (seg === "canela") { const sol = () => { ctx.fillStyle = E.c["solado" + L][1]; ctx.fill(corrente(sola)); }; if (pontaFrente) { contato(ctx, E, corrente(tenis, E.vao)); sol(); } pinta(ctx, E, tenis, "tenis" + L, pontaFrente ? null : tenis, 1); if (!pontaFrente) sol(); }
    };
    const tras = alinha < .55 && prof(k, a) < prof(k, h) - 6, A = parte(cx, "coxa", tras), B = parte(cn, "canela", !tras); C.item(pr - .2, tras ? B : A); C.item(pr, tras ? A : B);
  }

  // Tronco
  { const eixo = ([s, f, w, d, h]) => { const q = J.no(s), p0 = s < 0 || s > 1 ? soma(q.p, q.U, (s < 0 ? s : s - 1) * O.coluna) : q.p; return C.ovo(soma(p0, q.F, f), [vezes(q.S, w), vezes(q.F, d), vezes(q.U, h)]); };
    const T0 = TRONCO.map(q => { const g = J.ar * RESPIRA(q[0]); return eixo(g ? [q[0], q[1] + g * .55, q[2] + g * .5, q[3] + g * .6, q[4]] : q); }), alto = J.no(.93), ponte = [];
    for (const [l, lado] of [["D", 1], ["E", -1]]) { const o = J["ombro" + l], a = J.no(.78), b = J.no(.96); ponte.push([C.bola(soma(soma(a.p, a.S, 9 * lado), a.F, .5), 8.6), C.bola(soma(o, a.U, -1.5), 6.6)], [C.bola(soma(soma(b.p, b.S, 4 * lado), b.F, -1.5), 5.2), C.bola(soma(o, b.U, 1), 5.2)]); }
    const pr = pt(J.no(.5).p, C.o) + (ordem.tronco || 0);
    const junta = (mais, esc, dx, dy) => { const P = corrente(T0, mais, esc, dx, dy); for (const q of ponte) fecho(P, q, mais, esc, dx, dy); return P; };
    const cintura = TRONCO.slice(0, 3).map(eixo), regata = [...T0.slice(1, 7), eixo([.88, -.4, 11, 9, 5])], alca = [1, -1].map(l => [[.78, 6.6, 9.2, 3], [.9, 3.6, 9.4, 3], [.965, -.6, 9.2, 3], [.86, -5.4, 8.8, 3.4]].map(([t, f, w, q]) => { const m = J.no(t); return C.bola(soma(soma(m.p, m.F, f), m.S, w * l), q); }));
    const colo = suave(.5, .64, viewF(alto.F)), decote = [eixo([.98, 1, 8, 5, 3.4]), eixo([.915, 6, 4.8, 3, 3])];
    C.item(pr, (ctx, E) => {
      contato(ctx, E, corrente(T0.slice(3), E.vao)); const P = junta(0, 1, 0, 0); ctx.fillStyle = degrade(ctx, E.c.corpo, T0); ctx.fill(P);
      const R = corrente(regata, .5); for (const a of alca) for (let i = 1; i < a.length; i++) fecho(R, [a[i - 1], a[i]]); ctx.fillStyle = degrade(ctx, E.c.camisa, regata); ctx.fill(R); if (colo > .02 && !E.mini) { ctx.globalAlpha = colo; ctx.fillStyle = degrade(ctx, E.c.corpo, T0); ctx.fill(corrente(decote)); ctx.globalAlpha = 1; }
      const faz = (fx, [nf, ns]) => [1, -1].filter(l => !ex0.soLado || (l > 0) === (ex0.soLado === "D")).map(l => { const q = J.no(lim(fx[0][0])); return { bs: fx.map(([t, a, b, r]) => { const m = J.no(t), p0 = t < 0 || t > 1 ? soma(m.p, m.U, (t < 0 ? t : t - 1) * O.coluna) : m.p; return C.bola(soma(soma(p0, m.F, a), m.S, b * l), r); }), ver: viewF(uni(soma(vezes(q.F, nf), q.S, ns * l))) }; });
      ctx.fillStyle = degrade(ctx, E.c.roupa, cintura); ctx.fill(corrente(cintura, .9)); musculos(ctx, E, P, "tronco", faz);
    });
    // Cabeça: rosto e cabelo são duas peças; quem está mais perto da câmera cobre a outra
    const { U, F, S } = J.cab, c = J.cranio, em = (f, u, s = 0) => soma(soma(soma(c, F, f), U, u), S, s), ovo = (p, s, u, f) => C.ovo(p, [vezes(S, s), vezes(U, u), vezes(F, f)]);
    const gola = [C.bola(soma(J.nuca, alto.F, -1.4), 6.6), C.bola(soma(mix3(J.nuca, c, .5), alto.F, -.6), 5.7), C.bola(em(-1, -1), 5.6)];
    const rosto = [ovo(em(1.6, 4.6), 7.1, 7, 7.6), ovo(em(3, -.6), 5.8, 5.4, 6), ovo(em(4.4, -4), 4, 2.9, 4)], cabelo = [ovo(em(-1, 7), 7.9, 6.8, 9), ovo(em(-2.8, 3), 7.5, 6.6, 7)], nariz = [C.bola(em(8.4, 3), 1.2), C.bola(em(9.8, .6), 1.4)], tufo = [ovo(em(4.6, 10.6), 6, 2.6, 4), ovo(em(-2, 11.4), 6.6, 2.8, 6)];
    const pc = max(prof(c), pt(J.nuca, C.o), viewF(F) > .1 ? pr : -1e9) + .5 + (ordem.cabeca || 0), orelhas = [1, -1].map(l => ({ b: ovo(em(-2.4, 1, 6.9 * l), 1.1, 2.2, 1.5), v: viewF(vezes(S, l)) }));
    C.item(ordem.pescoco ?? pr - .1, (ctx, E) => { pinta(ctx, E, gola, "pescoco"); });
    C.item(pc, (ctx, E) => {
      const frente = viewF(F) > -.35, cb = () => { ctx.fillStyle = degrade(ctx, E.c.cabelo, cabelo, 1); ctx.fill(corrente(cabelo)); }, ro = () => { ctx.fillStyle = degrade(ctx, E.c.corpo, rosto, 1); ctx.fill(corrente(rosto)); ctx.fill(corrente(nariz)); };
      contato(ctx, E, corrente(rosto, E.vao)); if (frente) { cb(); ro(); ctx.fillStyle = degrade(ctx, E.c.cabelo, cabelo, 1); ctx.fill(corrente(tufo)); } else { ro(); cb(); }
      if (!E.mini) for (const o of orelhas) if (o.v > .3) { ctx.fillStyle = E.c.pescoco[1]; ctx.fill(corrente([o.b])); }
    });
  }

  // Braços
  J.profBraco = {};
  for (const [l, lado] of [["D", 1], ["E", -1]]) {
    const usa = !ex0.soLado || ex0.soLado === l, o = J["ombro" + l], c = J["cotovelo" + l], m = J["mao" + l], w = J["punho" + l], M = membro(l, lado), d1 = uni(soma(c, o, -1)), d2 = uni(soma(m, c, -1)), { hinge, plana } = J["_b" + l];
    let f1 = perp(tam(cruz(d1, d2)) > .12 ? d2 : hinge, d1); f1 = uni(f1); let f2 = perp(vezes(d1, -1), d2); f2 = uni(tam(f2) < .12 ? perp(hinge, d2) : f2);
    const dob = 1 - max(0, pt(d1, d2) * .5 + .5), br = M(dob > .06 ? BRACO.map((q, i) => { const g = dob * BOJO[i]; return g ? [q[0], q[1] + g * .9, q[2], q[3] + g * .7] : q; }) : BRACO, o, d1, f1, O.braco), an = M(ANTE, c, d2, f2, O.ante), dd = J["dedos" + l];
    const mao = plana ? [C.bola(soma(w, dd, 2), 3), C.bola(soma(w, dd, 8), 2.7), C.bola(soma(w, dd, 15), 1.6)] : ex0.solta ? [[1 - O.punho, 0, 2.9], [-2, .4, 3.7], ...(ex0.solta > 1 ? [[1.4, 1, 3.8]] : [[2.6, .7, 3], [6.4, 1.9, 2]])].map(([a, b, q]) => C.bola(soma(soma(m, d2, a), f2, b), q)) : [C.bola(soma(w, d2, 1), 3), C.bola(soma(m, d2, -2), 4.3), C.bola(soma(m, d2, 1.6), 4.2)], polegar = ex0.solta ? [[-3.4, 2.6, 1.9], [1.6, 4.6, 1.5]].map(([a, b, q]) => C.bola(soma(soma(m, d2, a), f2, b), q)) : null;
    const longe = pt(soma(o, J.no(.9).p, -1), C.v) < -5, tom = longe ? "corpoL" : "corpo", pb = prof(o, c) + (ordem["braco" + l] || 0), pa = prof(c, m) + (ordem["ante" + l] ?? ordem["braco" + l] ?? 0), pt0 = pt(J.no(.5).p, C.o);
    // O braço inteiro fica na frente ou atrás do tronco; ombro nunca some
    const pr = longe ? min((pb + pa) / 2, pt0 - 1) : max((pb + pa) / 2, pt0 + 1); J.profBraco[l] = pr;
    const reta = pt(d1, d2) > .72, fraco = longe ? .6 : 1, todo = [...br.bs, ...an.bs.slice(1)], dj = dobra(todo, br.bs.length - 1), frente = reta || pa >= pb - 4;
    const A = (ctx, E) => { pele(ctx, E, dj, 0, frente ? dj.k1 : dj.km, tom, br.bs.slice(4, reta ? -2 : -1)); if (E.algum("braco") && usa) musculos(ctx, E, corrente(br.bs), "braco", fazMembro(br, dob * 1.2), fraco); };
    const B = (ctx, E) => { pele(ctx, E, dj, frente ? dj.km : dj.k0, dj.bs.length - 1, tom, an.bs.slice(reta ? 3 : 2)); if (E.algum("ante") && usa) musculos(ctx, E, corrente(an.bs), "ante", fazMembro(an), fraco); pinta(ctx, E, mao, tom, mao.slice(1), 1); if (polegar && !E.mini) pinta(ctx, E, polegar, tom, null, 1); };
    C.item(pr - .2, frente ? A : B); C.item(pr, frente ? B : A);
  }
};

// ── Equipamentos: cada um é uma função (o = opções, X = ferramentas) ──
const ferramentas = (C, J, J0, u, J1 = J0, a = 0) => {
  const X = { C, J, J0, J1, u, z: 0, puxa: k => lim(a * (J1[k][1] - J0[k][1]) / 981, -.4, .4), mola: (c, fim) => c - 3 * lim(a * fim / 981, -.4, .4) }; // puxa: aceleração vertical daquele ponto, em g. mola: o cabo estica e a pilha atrasa um pouco
  const brilho = (ctx, E, bs, tons) => { ctx.fillStyle = tons[0]; ctx.globalAlpha = .8; ctx.fill(corrente(bs, 0, .36, -.55 * .24 * raioDe(bs[0]) * 2, -.83 * .24 * raioDe(bs[0]) * 1.4)); };
  const forma = (prof, bs, o = {}) => C.item(prof, (ctx, E) => { const t = E.c[o.cor || "equip"]; ctx.globalAlpha = o.alfa ?? 1; ctx.fillStyle = o.brilho ? t[1] : degrade(ctx, t, bs); ctx.fill(corrente(bs)); if (o.brilho && !E.mini) brilho(ctx, E, bs, t); ctx.globalAlpha = 1; });
  const pr = (p, o) => pt(p, C.o) + (o?.cam || 0) + X.z;
  X.forma = forma; X.prof = pr;
  X.tubo = (a, b, r = 1.8, o = {}) => forma(o.prof ?? (pr(a, o) + pr(b, o)) / 2, [C.bola(a, r), C.bola(b, r)], { brilho: 1, ...o });
  X.linha = (ps, w = .7, o = {}) => C.item(o.prof ?? ps.reduce((s, p) => s + pr(p, o), 0) / ps.length, (ctx, E) => { if (E.mini && !o.mini) return; const t = E.c[o.cor || "cabo"]; ctx.strokeStyle = t[1]; ctx.lineWidth = E.mini ? w * 2 : w; ctx.lineJoin = ctx.lineCap = "round"; ctx.beginPath(); ps.forEach((p, i) => { const b = C.bola(p, 0); i ? ctx.lineTo(b.x, b.y) : ctx.moveTo(b.x, b.y); }); ctx.stroke(); });
  // Caixa de cantos redondos: centro, meias medidas, inclinação no plano da vista de lado (graus)
  X.caixa = (c, h, ang = 0, o = {}) => {
    const g = ang * RAD, r = o.r ?? 1.6, a1 = [cos(g), sin(g), 0], a2 = [-sin(g), cos(g), 0], a3 = [0, 0, 1], e = [max(0, h[0] - r), max(0, h[1] - r), max(0, h[2] - r)], p = (x, y, z) => soma(soma(soma(c, a1, x * e[0]), a2, y * e[1]), a3, z * e[2]);
    const cantos = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) cantos.push([x, y, z]);
    const cor = o.cor || "equip", faces = [[a1, 0], [a2, 1], [a3, 2]].map(([n, i]) => { const s = pt(n, C.v) >= 0 ? 1 : -1; return { i, s, v: abs(pt(n, C.v)), y: n[1] * s }; });
    C.item(o.prof ?? pr(c, o), (ctx, E) => {
      const bs = cantos.map(q => C.bola(p(...q), r)), t = E.c[cor], Q = new Path2D(); fecho(Q, bs); ctx.fillStyle = t[1]; ctx.fill(Q);
      for (const f of faces) if (f.v > .06) { const K = new Path2D(), b4 = cantos.filter(q => q[f.i] === f.s).map(q => C.bola(p(...q), max(.2, r * .55))); fecho(K, b4); ctx.fillStyle = f.y > .35 ? degrade(ctx, [t[0], t[0], t[1]], b4, 1) : f.y < -.35 ? t[2] : degrade(ctx, [t[1], t[1], t[2]], b4, 1); ctx.fill(K); }
    });
  };
  X.disco = (c, eixo, R, esp, o = {}) => {
    const n = uni(eixo), a = uni(perp(abs(n[1]) < .9 ? Y : [1, 0, 0], n)), b = cruz(n, a), s = pt(n, C.v) >= 0 ? 1 : -1, el = (q, r) => C.ovo(q, [vezes(a, r), vezes(b, r)]), f = soma(c, n, s * esp / 2), t = soma(c, n, -s * esp / 2), cor = o.cor || "disco";
    C.item(o.prof ?? pr(c, o), (ctx, E) => { const k = E.c[cor], face = [el(f, R)]; ctx.globalAlpha = o.alfa ?? 1; ctx.fillStyle = k[2]; ctx.fill(corrente([el(t, R), el(f, R)])); ctx.fillStyle = degrade(ctx, [k[0], k[1], k[2]], face, 1); ctx.fill(corrente(face)); if (o.furo !== 0 && R > 4) { if (!E.mini && R > 9) { ctx.strokeStyle = k[2]; ctx.lineWidth = 1; ctx.stroke(corrente([el(f, R * .78)])); } const q = [el(f, R * .3)]; ctx.fillStyle = degrade(ctx, E.c.cubo, q, 1); ctx.fill(corrente(q)); } ctx.globalAlpha = 1; });
  };
  // Almofada comprida entre dois pontos no meio do corpo (encosto, assento): espessura e (meia), largura l (meia)
  X.almofada = (a, b, l = 13, e = 3.2, o = {}) => { const d = soma(b, a, -1), L = tam(d); X.caixa(mix3(a, b, .5), [L / 2, e, l], Math.atan2(d[1], d[0]) / RAD, { cor: "estofado", r: 2.4, ...o }); };
  return X;
};
const longe = (a, b) => tam(soma(a, b, -1));
// Pilha de placas numa torre em x: a parte de cima sobe quanto o cabo andou (curso, em cm)
const torre = (X, x, z, alt, curso, o = {}) => {
  const n = 12, h = 3.6, sel = o.placas || 6, larg = 11, sobe = lim(curso, 0, alt - n * h - 24), cam = o.cam ?? -60, y0 = 6;
  X.caixa([x, 2.5, z], [13, 2.5, 19], 0, { cam: cam - 2, r: 1 }); X.tubo([x, 4, z - 15], [x, alt, z - 15], 2, { cam: cam - 3 }); X.tubo([x, 4, z + 15], [x, alt, z + 15], 2, { cam: cam + 3 }); X.tubo([x, alt, z - 15], [x, alt, z + 15], 2.4, { cam: cam + 3 });
  for (let i = 0; i < n; i++) { const pega = i >= n - sel; X.caixa([x, y0 + h / 2 + i * h + (pega ? sobe : 0), z], [5.5, h / 2 - .25, larg], 0, { cam: cam + .01 * i, cor: pega ? "disco" : "equip", r: .5 }); }
  const topo = y0 + n * h + sobe; X.linha([[x, topo, z], [x, alt - 2, z]], .8, { cam: cam + 1 }); return topo;
};
const EQ = {
  // Banco: x, y do canto onde encosto e assento se encontram; encosto em graus (0 deitado, 90 em pé); lado -1 = encosto para trás
  banco({ x = 0, y = 45, encosto = 0, comp = 78, assento = 32, sobe = 0, larg = 13, pes = 1 }, X) {
    const g = encosto * RAD, a = [x - 1, y, 0], b = [x - 1 - cos(g) * comp, y + sin(g) * comp, 0], s = sobe * RAD, n = [-sin(g) * 0, 0, 0]; const e = 3.4, dn = [-sin(g) * -e * -1, 0, 0];
    const na = [sin(g), cos(g), 0]; X.almofada(soma(a, na, -e), soma(b, na, -e), larg, e, { cam: -4 }); const ns = [-sin(s), cos(s), 0], A = [x + 1.5, y, 0], B = [x + 1.5 + cos(s) * assento, y + sin(s) * assento, 0]; X.almofada(soma(A, ns, -e), soma(B, ns, -e), larg, e, { cam: -4 });
    if (pes) { const m = [x + 2, y - 8, 0], f = [x + assento * .7, 2.4, 0], t = [x - min(46, comp * .6), 2.4, 0]; X.tubo(m, f, 2.4, { cam: -5 }); X.tubo(m, t, 2.4, { cam: -5 }); X.tubo(soma(f, [0, 0, -15]), soma(f, [0, 0, 15]), 2.4, { cam: -5 }); X.tubo(soma(t, [0, 0, -15]), soma(t, [0, 0, 15]), 2.4, { cam: -5 }); if (encosto > 8) X.tubo([x + 6, y - 8, 0], soma(mix3(a, b, .5), na, -7), 2, { cam: -5 }); else X.tubo([x + 6, y - 8, 0], [x - comp * .5, y - 8, 0], 2.2, { cam: -5 }); }
  },
  // Halteres nas mãos: eixo da pegada ("z" = atravessado, "x" = neutro), mão "D", "E" ou as duas
  halteres({ eixo = [0, 0, 1], mao, raio = 6.6, meio = 7.6, cab = 7 }, X) {
    for (const l of mao ? [mao] : ["D", "E"]) { const c = X.J["mao" + l], fa = X.J["dedos" + l], e0 = [eixo[0], eixo[1], eixo[2] * 1 * (l === "D" ? 1 : -1)]; let e = perp(e0, fa); e = uni(tam(e) < .1 ? perp([1, .3, 0], fa) : e); if (pt(e, X.C.v) < 0) e = vezes(e, -1); const p = X.J.profBraco[l];
      X.disco(soma(c, e, -meio), e, raio, cab, { prof: p - .35 }); X.tubo(soma(c, e, -meio), soma(c, e, meio), 1.5, { prof: p - .3 }); X.disco(soma(c, e, meio), e, raio, cab, { prof: p + .3 }); }
  },
  // Barra livre entre as mãos. raio e onde ficam as anilhas; em: "maos" ou um ponto [x, y]
  barra({ raio = 17, meia = 74, anilha = 56, em = "maos", w = 0, alfa = 1, solo = 0, dx = 0, dy = 0 }, X) {
    const { J } = X, c = em === "maos" ? mix3(J.maoD, J.maoE, .5) : em === "ombros" ? soma(mix3(J.ombroD, J.ombroE, .5), J.no(.9).F, dx || -7) : [em[0], em[1], 0], z = k => [c[0], c[1] + dy * 0, c[2] + k], perto = s => (pt([0, 0, 1], X.C.o) * s >= 0 ? 1 : -1), pD = em === "ombros" ? -1e9 : 0;
    const base = em === "ombros" ? pt(J.no(.9).p, X.C.o) - 2 : (pt(c, X.C.o)), front = max(J.profBraco.D, J.profBraco.E);
    const verga = .3 + 2.4 * X.puxa(em === "ombros" ? "ombroD" : "maoD"), pega = min(34, meia * .5), ponta = k => { const p = z(k); p[1] -= verga * (abs(k) - pega) / (meia - pega); return p; }; // a carga puxa as pontas para baixo quando a barra acelera para cima
    X.forma(em === "ombros" ? base : max(base, pt(J.no(.5).p, X.C.o) + 1.5), [ponta(-meia), z(-pega), z(pega), ponta(meia)].map(p => X.C.bola(p, 1.5)), { brilho: 1 });
    for (const s of [-1, 1]) { const k = pt([0, 0, s], X.C.o); const p = k > .3 ? max(front, base) + 2 : k < -.3 ? -50 : base + 1; X.disco(ponta(s * anilha), [0, 0, s], raio, 5, { prof: p, alfa: k > .3 ? alfa : 1 }); X.disco(ponta(s * (anilha + 5)), [0, 0, s], raio * .72, 4, { prof: p + s * k * .1, alfa: k > .3 ? alfa : 1 }); }
  },
  // Barra W (curva) nas mãos
  barraW({ raio = 13 }, X) { const { J } = X, m = mix3(J.maoD, J.maoE, .5), e = J.eixoMaoD, d = J.dedosD, b = uni([-d[1], d[0], 0]), P = (z, h = 0) => [m[0] + d[0] * h, m[1] + d[1] * h, z];
    for (const s of [-1, 1]) { const a = J["mao" + (s > 0 ? "D" : "E")], f = J["eixoMao" + (s > 0 ? "D" : "E")] || [0, 0, s], g = f[2] * s > 0 ? f : vezes(f, -1), i = soma(a, g, -5.5), o = soma(a, g, 5.5), k = [m[0], m[1], s * 41]; for (const [p, q] of [[P(0, -2.2), i], [i, o], [o, soma(k, [0, 0, -s * 6])], [soma(k, [0, 0, -s * 6]), [m[0], m[1], s * 62]]]) X.tubo(p, q, 1.35, { cor: "cubo" });
      X.disco([m[0], m[1], s * 47], [0, 0, s], raio, 5, {}); X.disco([m[0], m[1], s * 52], [0, 0, s], raio * .72, 4, {}); X.disco([m[0], m[1], s * 43.5], [0, 0, s], 2.6, 2, { cor: "cubo" }); } },
  // Polia: roldana em [x, y, z]; o cabo segue a mão e a pilha sobe o que o cabo andou. pega: "barra", "corda", "triangulo", "alca"
  polia({ de = [60, 200, 0], torre: tx, tz = 0, alt = 206, pega = "alca", mao, cam, no = 1, longa = 0, ponto, razao = 1 }, X) {
    const { J, J0 } = X, eM = j => ponto ? j[ponto] : mao ? j["mao" + mao] : mix3(j.maoD, j.maoE, .5), c = eM(J), c0 = eM(J0), c1 = eM(X.J1), dir = uni(soma(de, c, -1)), curso = (longe(c, de) - longe(c0, de)) * razao, p = X.J.profBraco, fr = max(p.D, p.E), t = tx ?? de[0] + 14;
    if (tx !== null) { const topo = torre(X, t, tz, alt, max(0, X.mola(curso, (longe(c1, de) - longe(c0, de)) * razao)), { cam }); const w = [t, alt - 1, tz]; if (de[1] > alt - 40) { X.tubo([de[0] - 2, alt, de[2]], [t, alt, tz], 2.6, { cam: (cam ?? -60) + 4 }); X.linha([[de[0], alt - 3, de[2]], w], .8, { cam: (cam ?? -60) + 5 }); } else X.linha([de, [t, de[1], tz], [t, 8, tz]], .8, { cam: (cam ?? -60) + 5 }); }
    X.disco(de, [0, 0, 1], 4.6, 2.4, { cam: 1, furo: 1 });
    const pc = mao ? p[mao] : min(p.D, p.E) - .5, eixo = l => J["eixoMao" + l] || Y; let ancora = soma(c, dir, pega === "alca" ? 12 : pega === "triangulo" ? 14 : pega === "corda" ? 17 : pega === "tornozelo" ? 6.5 : 7);
    X.linha([ancora, de], .9, { prof: pc });
    if (pega === "barra") { const s = longa || longe(J.maoD, J.maoE) / 2 + 8, q = k => soma(c, X.J.B.S, k); X.tubo(q(-s), q(s), 1.35, { prof: pc + .1 }); X.linha([q(-s * .3), ancora, q(s * .3)], .9, { prof: pc }); }
    else if (pega === "tornozelo") { const l = ponto.at(-1), e = uni(soma(J["joelho" + l], J["tornozelo" + l], -1)), q = soma(J["tornozelo" + l], e, 7); X.tubo(soma(q, e, -2.6), soma(q, e, 2.6), 6.1, { cor: "estofado", prof: pc + 1 }); }
    else if (pega === "naBarra") X.linha([soma(c, [0, 0, 5]), ancora, soma(c, [0, 0, -5])], 1.5, { cor: "equip" });
    else if (pega === "corda") for (const l of ["D", "E"]) { // a corda entra na mão pelo lado de onde vem o cabo e sobra um nó do outro lado
      const m = J["mao" + l], e = eixo(l), s = no, a = soma(m, e, 5.5 * s), b = soma(m, e, -6.5 * s), v = soma(mix3(ancora, a, .6), e, 2.2 * s); { const p1 = soma(ancora, uni(soma(mix3(ancora, a, .5), ancora, -1)), 4), p2 = soma(a, e, 6 * s), B3 = t => { const u = 1 - t; return [0, 1, 2].map(i => u * u * u * ancora[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * a[i]); }; for (let i = 0; i < 9; i++) X.tubo(B3(i / 9), B3((i + 1) / 9), 1.2, { cor: "corda" }); } X.tubo(a, b, 1.2, { cor: "corda" }); X.tubo(soma(m, e, -6.4 * s), soma(m, e, -7.6 * s), 2.3, { cor: "estofado" }); }
    else if (pega === "triangulo") for (const l of ["D", "E"]) { const m = J["mao" + l], e = eixo(l), a = soma(m, e, 6), b = soma(m, e, -6); X.tubo(a, b, 1.35, {}); X.tubo(a, ancora, 1, {}); X.tubo(b, ancora, 1, {}); }
    else { const m = mao ? J["mao" + mao] : c, e = mao ? eixo(mao) : Y, h = mao ? 6 : 10.5; X.tubo(soma(m, e, h), soma(m, e, -h), 1.3, {}); X.linha([soma(m, e, h), soma(soma(m, e, h), dir, 6.5), ancora, soma(soma(m, e, -h), dir, 6.5), soma(m, e, -h)], 1.5, { prof: pc, cor: "equip" }); }
  },
  // Cadeira abdutora: um braço de cada lado, com almofada por fora do joelho e pedaleira que anda junto
  abdutora({ x = 14, y = 40 }, X) { const { J } = X; for (const [l, s] of [["D", 1], ["E", -1]]) { const k = J["joelho" + l], h = J["quadril" + l], t = J["tornozelo" + l], e = uni(soma(k, h, -1)), f = uni([e[2] * -s, 0, e[0] * s].map((v, i) => i === 1 ? 0 : v)), n = uni([-e[2] * s, 0, e[0] * s]), c = soma(soma(k, e, -5), n, 9.6), b = [x, y - 6, 9 * s], q = [c[0], y - 6, c[2]];
    X.tubo(soma(c, [0, 7, 0]), soma(c, [0, -8, 0]), 4.4, { cor: "estofado", cam: s > 0 ? 6 : -6 }); X.tubo(soma(c, [0, -8, 0]), q, 2, { cam: s > 0 ? 5 : -7 }); X.tubo(b, q, 2.4, { cam: s > 0 ? 4 : -8 });
    const g = [t[0] + 4, t[1] - 10.6, t[2]]; X.tubo(q, [q[0], g[1], q[2]], 1.8, { cam: s > 0 ? 3 : -9 }); X.tubo([q[0], g[1], q[2]], g, 1.8, { cam: s > 0 ? 3 : -9 }); X.caixa(g, [9, 1.2, 5], 0, { cor: "detalhe", cam: s > 0 ? 3 : -9 }); } },
  // Assento simples, com encosto e rolos para prender a coxa se pedir
  assento({ x = 0, y = 45, comp = 34, larg = 16, encosto, enc = 58, rolos, pe = 1 }, X) {
    X.caixa([x, y - 3.5, 0], [comp / 2, 3.5, larg], 0, { cor: "estofado", r: 2.6, cam: -4 }); if (pe) { X.tubo([x, y - 7, 0], [x, 3, 0], 3, { cam: -6 }); X.caixa([x, 1.8, 0], [comp / 2 + 4, 1.8, 15], 0, { cam: -7, r: 1 }); }
    if (encosto != null) { const g = encosto * RAD, a = [x - comp / 2 - 1, y + 2, 0], b = soma(a, [-cos(g) * enc, sin(g) * enc, 0]); X.almofada(soma(a, [-sin(g) * 3, -cos(g) * 3, 0]), soma(b, [-sin(g) * 3, -cos(g) * 3, 0]), 14, 3.2, { cam: -4 }); X.tubo([a[0] - 3, 4, 0], mix3(a, b, .6), 2.4, { cam: -8 }); }
    if (rolos) { const [rx, ry] = rolos; for (const s of [-1, 1]) X.disco([rx, ry, s * 9], [0, 0, 1], 5.2, 15, { cor: "estofado", cam: s * pt([0, 0, 1], X.C.o) > 0 ? 6 : 1, furo: 0 }); X.tubo([rx, ry, 0], [rx + 14, ry - 4, 0], 2, { cam: -5 }); X.tubo([rx + 14, ry - 4, 0], [rx + 14, 3, 0], 2.4, { cam: -6 }); }
  },
  // Banco de remada com apoio de peito: almofada encostada no esterno (segue o tronco)
  apoioPeito({ x, y, ang = 45, comp = 44, desce = 1 }, X) {
    const g = ang * RAD, d = [cos(g), sin(g), 0], n = [sin(g), -cos(g), 0], a = soma([x, y, 0], n, 3.2), b = soma(a, d, comp); X.almofada(a, b, 11, 3.2, { cam: -2 }); const m = soma(mix3(a, b, .45), n, 4); if (desce) { const pe = [m[0] + 2, 3, 0]; X.tubo(m, pe, 2.8, { cam: -6 }); X.tubo([pe[0], 2.6, -20], [pe[0], 2.6, 20], 2.6, { cam: -6 }); X.tubo(pe, [x - 34, 2.6, 0], 2.6, { cam: -6 }); }
  },
  // Leg press: trilho inclinado, plataforma que acompanha os pés
  legpress({ ang = 45, base = [30, 20], comp = 130, ponta }, X) {
    const { J } = X, g = ang * RAD, d = [cos(g), sin(g), 0], n = [-sin(g), cos(g), 0], c = ponta ? soma(soma(mix3(J.pontaD, J.pontaE, .5), d, ponta[0]), n, ponta[1]) : mix3(J.peD, J.peE, .5), m = [c[0], c[1], 0]; const t0 = soma([base[0], base[1], 0], d, 0), t1 = soma(t0, d, comp);
    for (const s of [-1, 1]) X.tubo(soma(t0, [0, 0, s * 24]), soma(t1, [0, 0, s * 24]), 2.6, { cam: s < 0 ? -20 : 12 }); X.tubo([t0[0], 3, 0], [t1[0], 3, 0], 2.8, { cam: -30 }); X.tubo([t1[0], 3, 0], t1, 2.8, { cam: -30 });
    const h = soma(m, d, 3.2); X.caixa(h, [3, 24, 26], ang, { cam: -3, r: 1.6 }); for (const s of [-1, 1]) X.disco(soma(soma(h, d, 12), [0, 0, s * 30]), [0, 0, s], 16, 6, { cam: s < 0 ? -26 : 14 }); X.tubo(h, soma(h, d, 14), 3, { cam: -3 });
    if (ponta) { const w = soma(h, t0, -1), k = w[0] * d[0] + w[1] * d[1], q = soma(t0, d, k), baixo = soma(soma(h, n, -20), d, 4), alto = soma(soma(h, n, 12), d, 4); for (const s of [-1, 1]) { const z = p => [p[0], p[1], s * 24]; X.tubo(z(soma(q, d, -6)), z(soma(q, d, 26)), 3.6, {}); X.tubo(z(q), z(baixo), 2.2, {}); X.tubo(z(soma(q, d, 24)), z(alto), 2.2, {}); } } // carrinho no trilho
  },
  // Hack: carrinho com encosto, ombreiras e pegadores; o trilho sai do próprio movimento do tronco. placaPe = { p: [x, y], ang }
  hack({ placaPe, sobra = [26, 22] }, X) {
    const { J, J0 } = X, a = J.no(.06), b = J.no(.9), dn = vezes(a.F, -1), f = 11.5, A = soma(a.p, dn, f), B = soma(b.p, dn, f), up = uni(soma(B, A, -1)), o0 = soma(J0.no(.06).p, vezes(J0.no(.06).F, -1), f + 9), T0 = soma(o0, up, -sobra[0]), T1 = soma(o0, up, 100 + sobra[1]), pf = placaPe || { p: J.peD, ang: 0 }, xf = pf.p[0] + 14;
    for (const s of [-1, 1]) X.tubo(soma(T0, [0, 0, s * 17]), soma(T1, [0, 0, s * 17]), 2.6, { prof: -46 + s }); X.tubo(soma(T1, [0, 0, -17]), soma(T1, [0, 0, 17]), 2.6, { prof: -44 }); X.tubo([T1[0] + 2, T1[1] - 4, 0], [T1[0] + 2, 3, 0], 2.6, { prof: -50 }); X.tubo([T1[0] - 6, 3, 0], [xf, 3, 0], 2.8, { prof: -51 }); X.tubo([T0[0], 3, 0], T0, 2.6, { prof: -50 });
    X.almofada(soma(A, up, -9), soma(B, up, 25), 14, 3.2, { cam: -5 }); const m = soma(mix3(A, B, .5), dn, 6); X.tubo(soma(m, up, -26), soma(m, up, 32), 3, { cam: -7 });
    for (const [l, s] of [["D", 1], ["E", -1]]) { const o = J["ombro" + l], q = soma(o, up, 9.4), z = k => [0, 0, k * s], p = X.J.profBraco[l], v = s * pt([0, 0, 1], X.C.o) > 0 ? 1 : -1; X.forma(p + .2 * v, [X.C.bola(soma(soma(q, dn, 10), z(-4)), 3.1), X.C.bola(soma(soma(q, dn, -6), z(-4)), 3.1)], { cor: "estofado" }); { const a = soma(q, dn, -6), m = J["mao" + l]; X.tubo(a, soma(m, uni(soma(m, a, -1)), 5.5), 1.35, {}); } const e = soma(soma(m, up, -20), dn, 7); X.tubo(e, soma(e, z(26)), 1.8, { prof: -8 + v }); X.disco(soma(e, z(27)), z(1), 14, 6, { prof: v > 0 ? 22 : -47 }); }
    const g = pf.ang * RAD, c = [pf.p[0] + 4 * cos(g) + 2.2 * sin(g), pf.p[1] - 2.2 * cos(g) + 4 * sin(g), 0]; X.caixa(c, [20, 2.2, 28], pf.ang, { prof: -40, r: 1.4 }); X.tubo([c[0] + 4, c[1] - 3, 0], [c[0] + 4, 3, 0], 2.8, { prof: -50 });
  },
  // Smith: dois trilhos na vertical e a barra no lugar dado ("ombros", "maos" ou [x, y])
  smith({ em = "ombros", alt = 200, raio = 16, dx = -7 }, X) {
    const { J } = X, m = mix3(J.maoD, J.maoE, .5), c = em === "ombros" ? soma(mix3(J.ombroD, J.ombroE, .5), J.no(.9).F, dx) : m; for (const s of [-1, 1]) { X.tubo([c[0], 2, s * 62], [c[0], alt, s * 62], 2.4, { cam: s < 0 ? -30 : 0 }); X.caixa([c[0] - 4, 2, s * 62], [32, 2, 3], 0, { cam: s < 0 ? -31 : -1, r: 1 }); } X.tubo([c[0], alt, -62], [c[0], alt, 62], 2.4, { cam: -20 }); EQ.barra({ raio, em, meia: 82, anilha: 72, dx }, X);
  },
  // Paralela com encosto para elevação de joelhos (antebraços nos apoios)
  paralela({ x = 0, y = 108, alt = 150 }, X) { for (const s of [-1, 1]) { X.caixa([x + 12, y, s * 25], [21, 2.8, 5], 0, { cor: "estofado", cam: s < 0 ? -2 : -.5 }); X.tubo([x + 30, y, s * 25], [x + 30, y + 13, s * 25], 1.8, { cam: s < 0 ? -2 : 0 }); X.tubo([x - 14, 3, s * 25], [x - 14, y, s * 25], 2.6, { cam: s < 0 ? -10 : -8 }); X.tubo([x - 14, y - 3, s * 25], [x + 26, y - 3, s * 25], 2, { cam: s < 0 ? -10 : -3 }); X.tubo([x - 22, 3, s * 25], [x + 36, 3, s * 25], 2.6, { cam: s < 0 ? -10 : -8 }); } X.tubo([x - 14, y - 3, -25], [x - 19, y + 4, -9], 1.8, {}); X.tubo([x - 14, y - 3, 25], [x - 19, y + 4, 9], 1.8, {}); X.tubo([x - 20.5, y + 2, -9], [x - 20.5, y + 34, -9], 1.8, {}); X.tubo([x - 20.5, y + 2, 9], [x - 20.5, y + 34, 9], 1.8, {}); X.caixa([x - 16.6, y + 20, 0], [3.2, 26, 14], 0, { cor: "estofado", cam: -5 }); X.tubo([x - 14, 3, -25], [x - 14, 3, 25], 2.6, { cam: -10 }); },
  barraFixa({ x = 0, y = 215, larg = 60, postes = 1 }, X) { X.tubo([x, y, -larg], [x, y, larg], 1.7, { cam: -1 }); if (postes) for (const s of [-1, 1]) X.tubo([x, 2, s * larg], [x, y, s * larg], 2.4, { cam: s < 0 ? -30 : 10 }); },
  roda({ raio = 9.5 }, X) { const { J } = X, c = mix3(J.maoD, J.maoE, .5), p = X.J.profBraco, g = -c[0] / raio; X.tubo(J.maoE, J.maoD, 1.5, { prof: min(p.D, p.E) - .4 }); X.disco(c, [0, 0, 1], raio, 5, { prof: min(p.D, p.E) - .3 }); for (const s of [-1, 1]) X.disco(soma(c, [0, 0, s * 2.7]), [0, 0, 1], raio * .62, 1.2, { cor: "equip" }); },
  // Elástico de um ponto fixo (ou de uma mão) até as mãos: afina quando estica
  elastico({ de, mao }, X) { const { J, J0 } = X; if (!de) { const L = longe(J.maoD, J.maoE), L0 = longe(J0.maoD, J0.maoE); X.linha([J.maoE, J.maoD], lim(2.4 * L0 / L, .9, 2.4), { cor: "musculo", prof: max(J.profBraco.D, J.profBraco.E) + .1 }); return; } for (const l of mao ? [mao] : ["D", "E"]) { const L = longe(J["mao" + l], de), L0 = longe(J0["mao" + l], de); const m = J["mao" + l], e = J["eixoMao" + l] || [0, 0, -1], w = lim(2.4 * L0 / L, .9, 2.4), f = soma(m, e, -7), g = soma(m, e, 5.5); X.linha([de, f], w, { cor: "musculo" }); X.linha([f, g], w, { cor: "musculo" }); X.linha([f, soma(f, e, -.1)], w * 1.4, { cor: "musculo" }); } },
  rolo({ x = 0, y = 7.5, raio = 7.5, larg = 22, eixo = "z", comp = 45, cor = "estofado" }, X) { eixo === "z" ? X.disco([x, y, 0], [0, 0, 1], raio, larg * 2, { cor, cam: -3 }) : X.disco([x, y, 0], [1, 0, 0], raio, comp * 2, { cor }); },
  colchonete({ x = 0, comp = 92, larg = 32 }, X) { X.caixa([x, -1.1, 0], [comp, 1.1, larg], 0, { cor: "estofado", cam: -80, r: .9 }); },
  // Almofada solta: centro, meias medidas, inclinação
  // segue: nome de um ponto do corpo ("joelhoD", "quadril"...); c vira a distância até ele
  almofada({ c = [0, 0], h = [20, 3, 12], ang = 0, cam = -4, segue }, X) { const b = segue ? X.J[segue] : [0, 0]; X.caixa([b[0] + c[0], b[1] + c[1], c[2] || 0], h, ang, { cor: "estofado", r: 2.4, cam }); },
  degrau({ x = 0, y = 12, comp = 20, larg = 30 }, X) { X.caixa([x, y / 2, 0], [comp, y / 2, larg], 0, { cam: -40, r: 1.2 }); },
  caixa({ c = [0, 0], h, ang = 0, cam = -4, cor = "equip", segue, r }, X) { const b = segue ? X.J[segue] : [0, 0]; X.caixa([b[0] + c[0], b[1] + c[1], c[2] || 0], h, ang, { cam, cor, r }); },
  tubo({ a, b, r = 2, cam = -4, cor = "equip", segue }, X) { const p = v => segue ? soma(X.J[segue], [v[0], v[1], (v[2] || 0) - X.J[segue][2]]) : typeof v === "string" ? X.J[v] : [v[0], v[1], v[2] || 0]; X.tubo(p(a), p(b), r, { cam, cor }); },
  // Alavanca de máquina: sai do eixo [x, y] e termina na mão, com pegador. Serve para supino, remada, mergulho e desenvolvimento em máquina
  alavanca({ de, z = 32, pega = 7, curva, poste = 1 }, X) { for (const [l, s] of [["D", 1], ["E", -1]]) { const m = X.J["mao" + l], p = X.J.profBraco[l], a = [de[0], de[1], z * s], f = [m[0], m[1], m[2] + pega * s]; const q = curva ? [a, [m[0] + curva[0], m[1] + curva[1], f[2]], f] : [a, f]; for (let i = 1; i < q.length; i++) X.tubo(q[i - 1], q[i], 2.2, { prof: s > 0 ? p + .3 : p - .4 }); X.tubo([m[0], m[1], m[2] - pega * s], f, 1.7, { prof: p - .1 }); X.disco(a, [0, 0, 1], 5, 4, { prof: s > 0 ? p + .35 : p - .45, furo: 1 }); if (poste) X.tubo(a, [a[0] - 4, 3, a[2]], 2.4, { prof: s > 0 ? -6 : -50 }); } if (poste) X.tubo([de[0] - 4, 3, -z], [de[0] - 4, 3, z], 2.4, { prof: -45 }); },
  // Voador: braços que giram em cima dos ombros e descem até as mãos
  voador({ eixo = [0, 178], z = 17, dy = 14, poste = -26, pilha = 1 }, X) { const { J } = X, px = eixo[0] + poste; X.tubo([eixo[0], eixo[1], -z], [eixo[0], eixo[1], z], 3, { cam: -20 }); if (pilha) torre(X, px, 0, eixo[1], longe(J.maoD, X.J0.maoD) * .35, { cam: -60 }); else X.tubo([px, 3, 0], [px, eixo[1], 0], 3, { cam: -40 }); X.tubo([px, eixo[1], 0], [eixo[0], eixo[1], 0], 3, { cam: -30 }); for (const [l, s] of [["D", 1], ["E", -1]]) { const m = J["mao" + l], a = [eixo[0], eixo[1], z * s], v = uni([m[0] - a[0], 0, m[2] - a[2]]), n = [-v[2] * s, 0, v[0] * s], q = soma(m, soma(n, v, .4), 8), b = [q[0], eixo[1], q[2]], p = pt(m, X.C.o), o = { prof: X.J.profBraco[l] - .3 }; X.tubo(a, b, 2.2, { prof: p - 3 }); X.tubo(b, [q[0], m[1] + dy, q[2]], 2.2, o); X.tubo([q[0], m[1] + dy, q[2]], [m[0], m[1] + dy - 3, m[2]], 2, o); X.tubo([m[0], m[1] + dy - 3, m[2]], [m[0], m[1] - dy + 2, m[2]], 2, o); } },
  // Suporte do supino: dois postes com gancho atrás da cabeça, onde a barra descansa
  suporte({ x = -72, y = 108, z = 47 }, X) { for (const s of [-1, 1]) { const o = { cam: s * X.C.o[2] > 0 ? -8 : -30 }; X.tubo([x - 5, 3, z * s], [x - 5, y + 9, z * s], 2.6, o); X.tubo([x - 5, y - 3, z * s], [x + 4, y - 3, z * s], 1.7, o); X.tubo([x + 4, y - 3, z * s], [x + 5, y + 4, z * s], 1.7, o); X.tubo([x - 22, 2.6, z * s], [x + 22, 2.6, z * s], 2.6, o); } X.tubo([x - 5, 34, -z], [x - 5, 34, z], 2.4, { cam: -30 }); },
  // Cavalinho com apoio: a alavanca gira no pivô atrás dos pés, passa por baixo do apoio de peito e termina nas anilhas; as pegadas sobem com as mãos
  cavalinho({ pivo = [-62, 14], queda = 9, ponta = 122, raio = 15, apoio = [30, 103], base = 50, piso = [-38, 6] }, X) {
    const { J } = X, m = mix3(J.maoD, J.maoE, .5), P = [pivo[0], pivo[1], 0], v = soma([m[0], m[1], 0], P, -1), r = tam(v), a = Math.atan2(v[1], v[0]) - queda * RAD, d = [cos(a), sin(a), 0], L = k => soma(P, d, k), z = (p, k) => [p[0], p[1], k], p = J.profBraco, luz = X.C.o[2] >= 0 ? 1 : -1;
    X.tubo(P, L(ponta + 9), 2.6, { cam: -3 }); X.disco(P, [0, 0, 1], 5, 9, { cam: -2 }); X.tubo([pivo[0], 3, 0], P, 3, { cam: -4 });
    for (const s of [-1, 1]) { X.disco(soma(L(ponta), [0, 0, 5 * s]), [0, 0, s], raio, 6, { cam: s * luz > 0 ? 3 : -2 }); X.tubo([base, 3, 17 * s], z(apoio, 13 * s), 2.2, { cam: s * luz > 0 ? 2 : -12 }); }
    const y0 = L(r - 1); for (const [l, s] of [["D", 1], ["E", -1]]) { const h = J["mao" + l]; X.tubo(y0, soma(h, d, 8), 1.9, { prof: p[l] - .3 }); X.tubo(soma(h, d, -7), soma(h, d, 8), 1.7, { prof: p[l] - .1 }); }
    X.tubo([pivo[0] - 8, 3, 0], [base + 6, 3, 0], 2.8, { cam: -20 }); X.tubo([base, 3, -22], [base, 3, 22], 2.8, { cam: -20 }); X.tubo([pivo[0], 3, -20], [pivo[0], 3, 20], 2.8, { cam: -20 }); if (piso) X.caixa([piso[0], piso[1] - 1.6, 0], [15, 1.6, 24], 0, { cam: -18, r: 1.2 });
  },
  // Barra fixa assistida: barra com pegadores, plataforma que sobe com os joelhos e a pilha que desce enquanto a pessoa sobe
  assistida({ y = 192, x = 0, torre: tx = 50, larg = 44 }, X) {
    const { J, J0 } = X, jm = j => mix3(j.joelhoD, j.joelhoE, .5), k = jm(J), k0 = jm(J0), sobe = k[1] - k0[1], py = k[1] - 9.4, c = [k[0] - 12, py, 0], luz = X.C.o[2] >= 0 ? 1 : -1;
    X.caixa(c, [21, 3.4, 20], 0, { cor: "estofado", r: 2.6, cam: -3 }); X.tubo([c[0] + 18, py - 5, 0], [tx - 9, py - 5, 0], 2.6, { cam: -8 }); X.caixa([tx - 9, py - 4, 0], [3, 7, 6], 0, { cam: -9 });
    torre(X, tx + 6, 0, y + 7, max(0, 62 - sobe), { cam: -60 }); X.tubo([tx - 9, 3, 0], [tx - 9, y + 5, 0], 2.4, { cam: -34 });
    for (const s of [-1, 1]) { const o = { cam: s * luz > 0 ? -12 : -40 }; X.tubo([tx, y + 7, s * larg], [x, y, s * larg], 2.4, o); X.tubo([tx, 3, s * larg], [tx, y + 7, s * larg], 2.6, o); X.tubo([x - 40, 2.8, s * larg], [tx + 16, 2.8, s * larg], 2.8, o); }
    X.tubo([tx, y + 7, -larg], [tx, y + 7, larg], 2.4, { cam: -40 }); X.tubo([x, y, -larg - 5], [x, y, larg + 5], 1.7, { prof: min(J.profBraco.D, J.profBraco.E) - .2 });
  },
  // Elevação lateral na máquina: cada braço gira num eixo atrás do ombro e empurra pela almofada encostada por fora do cotovelo
  lateral({ x = -22, y, z = 20, torre: tx = -40, alt = 150 }, X) {
    const { J, J0 } = X, oy = y ?? J0.ombroD[1] - 2; for (const [l, s] of [["D", 1], ["E", -1]]) {
      const b = uni(soma(J["cotovelo" + l], J["ombro" + l], -1)), n = uni([0, b[2] * s, -b[1] * s]), c = soma(J["cotovelo" + l], n, 9.4), eixo = [x, oy, z * s], t = [x, c[1], c[2]], p = X.J.profBraco[l], h = J["mao" + l], f = [h[0] - 1, c[1], c[2]];
      X.disco(eixo, [1, 0, 0], 7, 5, { cam: -6 }); X.tubo(eixo, t, 3.3, { cam: -5 }); X.tubo(t, f, 1.9, { prof: p - .5 }); X.forma(p - .4, [X.C.bola([J["cotovelo" + l][0] - 5, c[1], c[2]], 5.4), X.C.bola([J["cotovelo" + l][0] + 15, c[1], c[2]], 5.4)], { cor: "estofado", brilho: 1 }); const e = J["eixoMao" + l] || b, q1 = soma(h, e, 6), q2 = soma(h, e, -6), f2 = soma(q2, n, pt(soma(f, q2, -1), n)); X.tubo(f, f2, 1.9, {}); X.tubo(f2, q2, 1.35, {}); X.tubo(q1, q2, 1.35, {});
    }
    X.tubo([x, oy, -z], [x, oy, z], 3, { cam: -20 }); X.tubo([tx, oy, 0], [x, oy, 0], 3, { cam: -21 }); torre(X, tx, 0, alt, longe(J.maoD, J0.maoD) * .5, { cam: -60 });
  },
  // Pilha sozinha: sobe conforme um ponto do corpo se afasta de onde começou (razao multiplica)
  pilha({ x = -60, z = 0, alt = 150, segue = "maoD", razao = 1, cam }, X) { torre(X, x, z, alt, max(0, X.mola(longe(X.J[segue], X.J0[segue]) * razao, longe(X.J1[segue], X.J0[segue]) * razao)), { cam }); },
  // Rolo da máquina preso ao corpo: na canela (extensora), no calcanhar (flexora), nas escápulas (lombar)
  rolinho({ em = "canela", raio = 5.4, larg = 17, eixo, base, cam }, X) { const { J } = X, m = mix3(J.tornozeloD, J.tornozeloE, .5), f = perp(uni(J._pD.toe), uni(soma(J.tornozeloD, J.joelhoD, -1))), k = mix3(J.joelhoD, J.joelhoE, .5), d = uni(soma(m, k, -1)), c = em === "canela" ? soma(soma(m, uni(f), raio + 5), d, -5) : em === "calcanhar" ? soma(soma(m, uni(f), -raio - 4.7), d, -4) : soma(J.no(.8).p, J.no(.8).F, -8.7 - raio); if (eixo) { const e = eixo === "joelho" ? [k[0], k[1], 0] : [eixo[0], eixo[1], 0], q = [c[0], c[1], 0]; X.tubo(soma(e, [0, 0, 23.5]), soma(q, [0, 0, 23.5]), 2.2, { cam: 5 }); X.tubo(soma(q, [0, 0, -23.5]), soma(q, [0, 0, 23.5]), 1.6, { cam: -1 }); X.disco(soma(e, [0, 0, 23.5]), [0, 0, 1], 6, 4, { cam: 6 }); if (eixo === "joelho" && base) { X.tubo(soma(e, [0, 0, 26]), [base[0], base[1], 26], 2, {}); X.tubo([base[0], base[1], 26], [base[0], base[1], 8], 2, {}); } } for (const s of [-1, 1]) X.disco([c[0], c[1], s * 9.5], [0, 0, 1], raio, larg, { cor: "estofado", cam: cam ?? (s * X.C.o[2] > 0 ? 8 : -2), furo: 0 }); },
  // Flexora em pé: a alavanca gira na altura do joelho, por fora da perna, e empurra o rolo atrás do tornozelo
  flexoraPe({ coluna = 44, raio = 4.6 }, X) { const { J } = X, k = J.joelhoD, t = J.tornozeloD, d = uni(soma(t, k, -1)), f = perp(uni(J._pD.toe), d), z = k[2] + 10.5, c = soma(soma(t, uni(f), -raio - 3.7), d, -5), e = [k[0], k[1], z], q = [c[0], c[1], z]; X.disco(e, [0, 0, 1], 4.6, 5, { cor: "equip" }); X.tubo(e, q, 1.9, {}); X.tubo(q, [c[0], c[1], t[2] - 7], 1.4, {}); X.disco([c[0], c[1], t[2] + .5], [0, 0, 1], raio, 15, { cor: "estofado" }); X.tubo([k[0], k[1], z + 2.5], [coluna, k[1], z + 2.5], 2.2, {}); X.tubo([coluna, k[1], z + 2.5], [coluna, k[1], 0], 2.2, {}); },
  // Espuma enrolada na barra, no quadril
  espuma({ r = 4.4, meia = 15 }, X) { const c = mix3(X.J.maoD, X.J.maoE, .5); X.disco(c, [0, 0, 1], r, meia * 2, { cor: "estofado" }); },
  // Um halter só, em pé, com as duas palmas por baixo da cabeça de cima
  halterDuplo() {},
  // Elástico em volta dos dois punhos
  faixaPunhos(o, X) { const { J, J0 } = X, L = longe(J.punhoD, J.punhoE), w = lim(2.4 * longe(J0.punhoD, J0.punhoE) / L, .9, 2.2); for (const l of ["D", "E"]) { const d = uni(soma(J["punho" + l], J["cotovelo" + l], -1)), c = soma(J["punho" + l], d, -2.5); X.disco(c, d, 3.5, 2.2, { cor: "musculo" }); } const p = l => soma(J["punho" + l], uni(soma(J["punho" + l], J["cotovelo" + l], -1)), -2.5), a = p("D"), b = p("E"), u = uni(soma(b, a, -1)); X.linha([soma(a, u, 3.2), soma(b, u, -3.2)], w, { cor: "musculo" }); },
  // Toalha enrolada: tecido claro, com barra listrada e o caracol nas pontas
  toalha({ x = 0, raio = 3.4, larg = 24 }, X) { X.disco([x, raio, 0], [0, 0, 1], raio, larg * 2, { cor: "tecido" }); for (const s of [-1, 1]) { for (const z of [larg - 4, larg - 7]) X.disco([x, raio, s * z], [0, 0, 1], raio + .06, 1.4, { cor: "tenis" }); X.disco([x + .3, raio + .2, s * larg], [0, 0, 1], raio * .62, .5, { cor: "tenis" }); X.disco([x + .3, raio + .2, s * larg], [0, 0, 1], raio * .5, .8, { cor: "tecido" }); X.disco([x + .3, raio + .2, s * larg], [0, 0, 1], raio * .2, 1.1, { cor: "tenis" }); } X.caixa([x - raio * .8, .35, 0], [raio * 1.1, .35, larg - .4], 0, { cor: "tecido", r: .3 }); },
  // Parede: x é a face onde a pessoa encosta; frente = -1 quando a parede está à frente dela
  // Mochila cheia. em: "maos" ou "maoD" (pendurada pela alça), "costas" (vestida), "entre" (as mãos dos lados, na direção dos braços), "deitada" (as mãos dos lados, atravessada)
  mochila({ em = "maos", c = [0, 0], h = [8, 17, 13] }, X) {
    const { J } = X, m = em === "maoD" ? J.maoD : mix3(J.maoD, J.maoE, .5), pend = em === "maos" || em === "maoD"; let o, U = [0, 1, 0], k = 1, H = h;
    if (em === "costas") { const n = J.no(.62); U = uni(n.U); k = -1; o = soma(n.p, n.F, -(8.6 + h[0])); } else if (em === "entre") { U = uni(soma(m, mix3(J.ombroD, J.ombroE, .5), -1)); H = [8, 15, 11]; o = soma(m, U, 5); } else if (em === "deitada") { H = [11, 8.5, 16.5]; o = m; } else o = [m[0] + c[0], m[1] - 7 - h[1] + c[1], m[2]];
    const g = Math.atan2(-U[0], U[1]) / RAD, F = [U[1], -U[0], 0], P = (f, u, z = 0) => [o[0] + F[0] * f + U[0] * u, o[1] + F[1] * f + U[1] * u, o[2] + z];
    X.caixa(o, H, g, { cor: "mochila", r: 5 }); if (em === "deitada") { X.caixa(P(H[0] * .1, H[1] + .3), [H[0] * .62, 1.4, H[2] * .6], g, { cor: "mochila2", r: 1.3 }); return; }
    X.caixa(P(k * (H[0] + .6), -H[1] * .3), [2.4, H[1] * .5, H[2] * .74], g, { cor: "mochila2", r: 2.2 });
    if (pend) { const w = em === "maoD" ? 3.4 : 9, t = [m[0], m[1], 0], a = v => [t[0] + (em === "maoD" ? v * w : 0), t[1], m[2] + (em === "maoD" ? 0 : v * w)], b = v => [o[0] + (em === "maoD" ? v * 5 : 0), o[1] + h[1] - 1.5, o[2] + (em === "maoD" ? 0 : v * (w + 1))]; for (const v of [-1, 1]) X.tubo(a(v), b(v), 1.15, { cor: "mochila2" }); X.tubo(a(-1), a(1), 1.3, { cor: "mochila2" }); }
    if (em === "costas") for (const s of [-1, 1]) { const n = J.no(.9), q = (f, u, z) => soma(soma(soma(n.p, n.F, f), n.U, u), n.S, z * s), l = [q(-10, 0, 9.5), q(-5.5, 5.2, 11), q(.5, 6.2, 12), q(6.6, 3.4, 12.6), q(11.2, -3, 13), q(13.6, -10, 14), q(11.4, -18, 17), q(3, -24, 17.6), q(-9, -25, 12)]; for (let i = 1; i < l.length; i++) X.tubo(l[i - 1], l[i], i < 6 ? 1.7 : 1, { cor: "mochila2" }); } },
  // Sofá visto de lado: x é a beira do assento
  sofa({ x = 0, y = 44 }, X) { X.caixa([x + 32, y / 2 + 1, 0], [32, y / 2 - 3, 46], 0, { cor: "detalhe", r: 4 }); X.caixa([x + 30, y - 5, 0], [31, 5.5, 45], 0, { cor: "tenis", r: 4.5 }); X.caixa([x + 70, y - 2, 0], [8, y - 4, 47], 0, { cor: "detalhe", r: 6 }); },
  // Sacola cheia pendurada em cada mão
  sacolas({ h = [12, 12, 5.5] }, X) { for (const l of ["D", "E"]) { const m = X.J["mao" + l], o = [m[0], m[1] - 15 - h[1], m[2]]; X.caixa(o, h, 0, { cor: "tecido", r: 3.4 }); for (const z of [-1, 1]) for (const v of [-1, 1]) X.tubo([m[0] + v * 3, m[1], m[2] + z * .8], [m[0] + v * 7, o[1] + h[1] - 1, m[2] + z * 3.6], .7, { cor: "tecido" }); } },
  // Pano embaixo dos calcanhares: desliza junto
  pano(_, X) { const { J } = X, a = J.tornozeloD, b = J.tornozeloE; X.caixa([(a[0] + b[0]) / 2 - 1, .35, 0], [13, .35, 22], 0, { cor: "tecido", r: .6 }); },
  parede({ x = -14, alt = 200, larg = 46, frente = 1 }, X) { X.caixa([x - 2 * frente, alt / 2, 0], [2, alt / 2, larg], 0, { cor: "parede", cam: -90, r: .6 }); },
  batente({ x = 0, z = 42, alt = 205 }, X) { X.caixa([x, alt / 2, z], [5, alt / 2, 4], 0, { cor: "equip", cam: 0, r: 1 }); X.caixa([x, alt / 2, z - 100], [5, alt / 2, 4], 0, { cor: "equip", cam: -40, r: 1 }); X.caixa([x, alt, z - 50], [5, 4, 54], 0, { cor: "equip", cam: -40, r: 1 }); },
  // vira: encosto para a frente, com o assento virado para o boneco
  cadeira({ x = 0, y = 45, enc = 42, vira }, X) { const k = vira ? -1 : 1; X.caixa([x, y - 2, 0], [20, 2, 20], 0, { cor: "estofado", cam: -4 }); for (const s of [-1, 1]) { X.tubo([x - 19 * k, 2, s * 18], [x - 21 * k, y + enc, s * 18], 1.8, { cam: s < 0 ? -30 : -3 }); X.tubo([x + 18 * k, 2, s * 18], [x + 18 * k, y - 3, s * 18], 1.8, { cam: s < 0 ? -30 : -3 }); } X.caixa([x - 21 * k, y + enc - 9, 0], [1.8, 9, 19], 0, { cor: "estofado", cam: -5 }); },
};

// ── Cores: só variáveis CSS ──
// Sem nada definido, os tons são os de boneco-tons.json: saem do matiz do treino, lido do [data-e] mais próximo.
// Para mudar um grupo: --anim-<nome> (tom do meio); -luz e -sombra são opcionais e saem do meio se faltarem.
const tom = (l, c, h = "var(--h,255)") => { const f = l => `oklch(${l} ${c < 0 ? -c : `calc(var(--c,.125)*${c})`} ${h})`; return f(l); }, dn = (l, c, n = .05) => `light-dark(${tom(l, c)},${tom(+(l - n).toFixed(3), c)})`, mu = d => `oklch(${d[0]} ${d[1]} calc(var(--m,45) + ${d[2]}))`, MATIZ = {}, NEUTRO = [215, .03, 45]; // o boneco é cinza em todos os treinos: a cor fica nos pesos (--anim-disco) e no músculo (--anim-musculo)
const TONS = {
  corpo: [dn(.985, .12), dn(.91, .34), dn(.72, .8), dn(.79, .72)], corpoL: [dn(.84, .18), dn(.74, .51), dn(.64, .85), dn(.66, .8)], pescoco: [dn(.93, .3), dn(.8, .6), dn(.64, .9), dn(.68, .8)],
  camisa: [dn(.7, .95), dn(.57, 1.05), dn(.43, .95), dn(.48, 1)], roupa: [dn(.5, .75), dn(.36, .65), dn(.25, .5), dn(.31, .55)], roupaL: [dn(.38, .6), dn(.29, .5), dn(.22, .4)], cabelo: [dn(.5, .75), dn(.36, .65), dn(.25, .5), dn(.31, .55)],
  tenis: [tom(1, 0), tom(.94, .08), tom(.74, .3)], tenisL: [tom(.86, .3), tom(.76, .4), tom(.6, .5)], solado: [tom(.8, .4), tom(.7, .4), tom(.6, .4)], soladoL: [tom(.66, .4), tom(.58, .4), tom(.5, .4)],
  musculo: [mu([.84, .13, 20]), mu([.71, .19, 0]), mu([.6, .19, -10]), mu([.66, .19, -5])],
  equip: [dn(.93, .3), dn(.7, .55), tom(.55, .6)], estofado: [dn(.52, .6, -.16), dn(.36, .55, -.17), dn(.26, .4, -.13)], disco: [dn(.5, .6, -.25), dn(.35, .5, -.24), dn(.23, .4, -.19)], cubo: [tom(.97, .08), tom(.82, .3), tom(.62, .5)],
  cabo: [tom(.4, .4), `light-dark(${tom(.36, .45)},${tom(.86, .2)})`, tom(.4, .4)], parede: [dn(.9, .3, .45), dn(.84, .4, .45), dn(.74, .5, .4)], detalhe: [dn(.5, .5, -.2), dn(.5, .5, -.2), dn(.5, .5, -.2)],
};
const TONS_DE = {};
const VAR = { corpoL: "corpo-fundo", roupaL: "roupa-fundo", tenisL: "tenis-fundo", soladoL: "solado-fundo" }, GRUPOS = Object.keys(TONS);
let tela1; const rgba = s => { if (!tela1) { const c = document.createElement("canvas"); c.width = c.height = 1; tela1 = c.getContext("2d", { willReadFrequently: true }); } tela1.clearRect(0, 0, 1, 1); tela1.fillStyle = "#000"; tela1.fillStyle = s; tela1.fillRect(0, 0, 1, 1); const d = tela1.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
const mistura = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), css = (c, a) => a == null ? `rgb(${c.map(Math.round).join(" ")})` : `rgb(${c.map(Math.round).join(" ")} / ${a})`, W = [255, 255, 255], K = [8, 10, 20], GUARDA = new Map();
const paleta = (el, cor) => {
  const st = getComputedStyle(el), v = n => st.getPropertyValue("--anim-" + n).trim(), over = GRUPOS.map(n => [v(VAR[n] || n), v((VAR[n] || n) + "-luz"), v((VAR[n] || n) + "-sombra")]);
  const cx = document.createElement("i"); cx.style.display = "none"; const letra = el.closest("[data-e]")?.dataset.e, mz = MATIZ[letra] || NEUTRO; if (mz) ["--h", "--c", "--m"].forEach((k, i) => cx.style.setProperty(k, mz[i])); const alvo = []; GRUPOS.forEach((n, i) => { let t = TONS_DE[letra]?.[n] || TONS[n]; const m = n === "musculo" && cor ? cor : over[i][0]; if (m) t = [over[i][1] || null, m, over[i][2] || null]; t.forEach((x, k) => { if (x) { const e = document.createElement("i"); e.style.color = x; cx.append(e); alvo.push([n, k, e]); } }); }); el.append(cx);
  const c = {}, lidas = alvo.map(([n, k, e]) => [n, k, getComputedStyle(e).color]), chave = lidas.map(x => x[2]).join(); cx.remove(); if (GUARDA.has(chave)) return GUARDA.get(chave);
  for (const n of GRUPOS) c[n] = []; for (const [n, k, x] of lidas) c[n][k] = rgba(x); for (const n of GRUPOS) { c[n][0] ||= mistura(c[n][1], W, .42); c[n][2] ||= mistura(c[n][1], K, .28); }
  c.muscBase = c.musculo.map(x => mistura(x, c.corpo[0], .5)); c.muscBorda = c.musculo.map(x => mistura(c.musculo[0], c.corpo[0], .6)); c.muscPalido = c.musculo.map(x => mistura(x, [255, 217, 189], .82)); const esc = c.roupa[2]; for (const n of ["corpo", "corpoL"]) { const p = [.04, .46, .86, 1], t = c[n]; t[3] ||= t[2]; c[n + "Faixas"] = Array.from({ length: 24 }, (_, i) => { const x = (i + .5) / 24; let k = 0; while (k < 2 && x > p[k + 1]) k++; return mistura(t[k], t[k + 1], lim((x - p[k]) / (p[k + 1] - p[k]))); }); } for (const n in c) c[n] = c[n].map(x => css(x)); c.contorno = css(esc, .17); c.sombra = css(mistura(esc, K, .3), .42); c.sombra0 = css(mistura(esc, K, .3), 0); GUARDA.set(chave, c); return c;
};

// ── Exercícios ──
const VISTAS = { lado: { giro: 20, alto: 9 }, frente: { giro: 90, alto: 5 }, "tres quartos": { giro: 48, alto: 11 }, costas: { giro: -90, alto: 5 }, "tres quartos costas": { giro: -48, alto: 11 } };
const EX = {}, PRONTO = {};
const RITMO = { sobe: 1.15, cima: .3, desce: 1.8, baixo: .3 };
// ── Vida: o que o corpo inteiro faz enquanto uma parte dele trabalha ──
// Só as mãos e os pés ficam presos onde a pose mandou; o resto do corpo reage à carga e os ossos se acertam (IK).
// apoio: "pe" = em pé e solto, "sentado", "deitado" ou "preso" (ombros ou tronco num aparelho)
const LIGA = ["barra", "barraW", "smith", "alavanca", "voador", "polia", "elastico", "roda", "paralela", "assistida", "lateral", "barraFixa"];
const apoioDe = (d, P) => { const p = P[0], eq = (d.eq || []).map(x => x[0]), q = p.quadril, braco = p.bracoD || p.braco || {}, perna = p.pernaD || p.perna || {}; if (d.ciclo || d.isometrico || p.raiz || d.quieto) return "preso"; if (abs(p.tronco) > 70 && q[1] < 60) return "deitado";
  if (eq.includes("hack") || eq.includes("smith") || eq.includes("legpress") || eq.includes("parede") || eq.includes("batente") || eq.includes("apoioPeito") || braco.presa || !perna.pe && !(p.pernaE || {}).pe) return "preso"; return q[1] > 78 ? "pe" : q[1] > 45 && eq.some(n => n === "assento" || n === "banco" || n === "cadeira") ? "sentado" : "preso"; };
const FORCA = { pe: 1, sentado: .1, deitado: .08, preso: .1 };
// e = andamento da carga (0 a 1), r = quanto ele adianta em relação a 0,14 s atrás (vai de - a +), a = aceleração (-1 a 1), t = relógio que não volta
const vive = (E, pose, { e, r, a, t }) => { if (E.encostado) { const s = sin(t * 1.93 + .4); pose.cabeca = (pose.cabeca || 0) + .35 * s; return pose; } const k = FORCA[E.apoio], mexe = E.troncoFixo, em = E.apoio === "pe", p = pose, s1 = sin(t * 1.13), s2 = sin(t * .71 + 1.3), s3 = sin(t * 1.93 + .4);
  if (p.quadril) { const q = p.quadril; p.quadril = em ? [q[0] + (mexe ? 5.5 * r + .9 * e : 0) + .3 * s2, q[1] - (mexe ? 1.1 * max(0, a) + .35 : 0) - .15 * s1 * s1, (q[2] || 0) + .8 * s1] : [q[0], q[1], (q[2] || 0) + .3 * s1 * k]; }
  p.tronco += (mexe && em ? -13 * r - 1.6 * e : mexe && E.apoio === "sentado" ? -7 * r - .8 * e : 0) + .45 * s2 * k; p.toracica = (p.toracica || 0) - (E.apoio === "deitado" ? 3.2 : 2.4) * e * (mexe ? 1 : 0) * (E.apoio === "preso" ? .5 : 1) - 3 * r * k;
  p.dobra = (p.dobra || 0) + .8 * s1 * k; p.torce = (p.torce || 0) + .9 * s2 * k; p.pescoco = (p.pescoco || 0) + (mexe ? 9 * r + 1.4 * e : 5 * r) * max(k, .5) + .5 * s3; p.cabeca = (p.cabeca || 0) + (1.2 * s2 + .6 * s3) * max(k, .4) - 5 * r * max(k, .5);
  if (em) p.bacia = [(p.bacia?.[0] || 0) + .8 * s2, (p.bacia?.[1] || 0) + 1.3 * s1]; return p; };
const prepara = nome => {
  if (PRONTO[nome]) return PRONTO[nome]; let d = EX[nome]; if (!d) return null; if (typeof d === "string") return prepara(d); if (d.de) { const { de, ...resto } = d; d = funde(EX[de], resto); if (resto.poses) d.poses = resto.poses; if (resto.musculos) d.musculos = resto.musculos; if (resto.eq) d.eq = resto.eq; }
  const P = []; let ant = PADRAO; for (const p of d.poses) { ant = troca(ant, p); if (ant.raiz) delete ant.quadril; P.push(ant); }
  for (const k of ["braco", "perna"]) if (P.some(p => p[k + "D"] || p[k + "E"])) for (const p of P) { p[k + "D"] ||= p[k]; p[k + "E"] ||= p[k]; } // um lado diferente em alguma pose: separa os lados em todas
  // pisa: em cada pose o pé mais baixo encosta no chão (mais "voo", em cm)
  for (const p of P) if (p.pisa) { const J = resolve(p); let m = 1e9; for (const l of ["D", "E"]) for (const k of [-5, 0, 13, 18]) m = min(m, J["pe" + l][1] + J["_p" + l].toe[1] * k); p.quadril = [p.quadril[0], p.quadril[1] - m + (p.voo || 0), 0]; }
  if (d.espelha) P.push(...P.map(espelho));
  const v = typeof d.vista === "object" ? { ...VISTAS.lado, ...d.vista } : { ...(VISTAS[d.vista || "lado"]) }, r = { ...RITMO, ...(d.ritmo || {}) };
  // Sequência: trechos [de, até, segundos, pausa]. "todas" = passa por todas as poses numa curva só
  const n = P.length - 1, seq = d.seq || (n ? [[0, "fim", r.sobe, r.cima], ["fim", 0, r.desce, r.baixo]] : [[0, 0, 4, 0]]);
  const E = { ...d, nome, P, v, seq, total: d.ciclo || seq.reduce((s, x) => s + x[2] + x[3], 0) };
  const C = n > 1 ? nos(P, !!d.ciclo) : P; // pontos de controle da curva
  E.apoio = apoioDe(d, P); E.encostado = E.apoio === "deitado" || (d.eq || []).some(([n, o = {}]) => n === "assento" && o.encosto != null || n === "banco" && o.encosto > 20); E.troncoFixo = P.every(p => p.tronco === undefined || abs(p.tronco - P[0].tronco) < 9) && !P.some(p => p.quadril && P[0].quadril && abs(p.quadril[1] - P[0].quadril[1]) > 4);
  E.livreMaos = E.apoio !== "preso" && !(d.eq || []).some(([n]) => LIGA.includes(n)) && !P.some(p => p.bracoD || p.bracoE); // halteres: um braço chega um instante depois do outro, nunca iguais
  E.poseEm = d.ciclo ? u => redonda(C, u) : u => curva(P, C, u); // u: 0 = primeira pose, 1 = última
  // O que chega um pouco depois: a cabeça atrás do tronco; o antebraço atrás do braço quando a mão está livre; o pé atrás da canela
  const solto = p => { const r = {}; for (const k of ["pescoco", "cabeca"]) r[k] = p[k]; for (const k in p) if (p[k]?.ang) { if (k[0] === "b") r[k] = { cot: p[k].cot }; else if (p[k].tornozelo != null) r[k] = { tornozelo: p[k].tornozelo }; } return r; }, livre = P.map(solto), LC = n > 1 ? nos(livre) : livre;
  const junta = (a, b) => { for (const k in b) if (typeof b[k] === "object") { if (a[k]?.ang) Object.assign(a[k], b[k]); } else a[k] = b[k]; return a; };
  E.noTempo = t0 => { let t = ((t0 % E.total) + E.total) % E.total; if (d.ciclo) return { pose: redonda(C, t / d.ciclo), u: 1, f: 1, a: 0 }; let g = t;
    for (const [a, b, dur, pausa] of seq) { if (t < dur + pausa) {
      const volta = b === 0, onda = volta ? DESCE : SOBE, D = dur + min(.45 * pausa, .2), x = t / D, atraso = min(.06, .4 * pausa), resto = dur + pausa - D; let e = onda(x), l = onda((t - atraso) / D);
      if (x > 1 && resto > .5) { const m = .012 * (1 - cos(2 * PI * (t - D) / resto)) / 2; e -= m; l -= m; } // pausa longa: o corpo segura, não congela
      const forca = volta ? 1 - e ** 1.7 : e ** .6, padrao = a === 0 && b === "fim" || a === "fim" && b === 0; // o músculo pega antes de a carga andar e solta por último
      let pose = padrao ? junta(E.poseEm(volta ? 1 - e : e), curva(livre, LC, volta ? 1 - l : l)) : junta(entre(P[a], P[b], e), entre(livre[a], livre[b], l));
      if (E.livreMaos && padrao) { const f = onda((t - .055) / D), q = E.poseEm(volta ? 1 - f : f); pose.bracoD = pose.braco; pose.bracoE = junta({ braco: q.braco }, { braco: curva(livre, LC, volta ? 1 - onda((t - .055 - atraso) / D) : onda((t - .055 - atraso) / D)).braco || {} }).braco; }
      { const antes = onda((t - .14) / D), sg = volta ? -1 : 1, pico = padrao ? 5.5 / D / D : 6 / D / D; pose = vive(E, pose, { e: padrao ? volta ? 1 - e : e : 0, r: sg * (e - antes), a: lim(sg * onda.a(x) / D / D / pico, -1, 1) * suave(0, .14, x) * (1 - suave(.86, 1, x)), t: t0 }); }
      const w = padrao ? (1 + (volta ? -1 : 1) * cos(PI * t / (dur + pausa))) / 2 : (1 + cos(2 * PI * g / E.total * max(1, Math.round(E.total / 3.8)))) / 2; pose.ar = w * 1.7; // solta o ar no esforço, puxa na volta
      return { pose, u: volta ? 1 - e : e, f: forca, a: onda.a(x) / D / D * (volta ? -1 : 1) }; } t -= dur + pausa; } return { pose: { ...P[0] }, u: 0, f: 0, a: 0 }; };
  E.J0 = resolve(P[0]); E.J1 = resolve(P[n]);
  // Enquadramento: caixa de tudo o que aparece em qualquer fase, para a câmera não mexer
  const caixa = so => { const c = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i <= 8; i++) { const J = resolve(d.seq || d.ciclo ? E.noTempo(E.total * i / 9).pose : E.poseEm(i / 8)), C = new Cena(v), tudo = []; const b0 = C.bola, o0 = C.ovo; let raio; C.bola = (p, r) => { const b = b0.call(C, p, r); tudo.push([b.x, b.y, r || 0, r || 0]); return b; }; C.ovo = (p, e) => { const b = o0.call(C, p, e); tudo.push([b.x, b.y, sqrt(b.a), sqrt(b.c)]); return b; };
      corpo(C, J, E); if (!so) for (const [n, o] of E.eq || []) EQ[n](o || {}, ferramentas(C, J, E.J0, i / 8)); const nulo = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 1 : nulo, set: () => true, apply: () => nulo }), vazio = new Proxy({}, { get: () => ["#000", "#000", "#000", "#000"] }); if (!so) for (const it of C.itens) it.f(nulo, { c: vazio, mini: 0, vao: 0, ativos: {}, forca: 0, algum: () => 0 });
      for (const [x, y, rx, ry] of tudo) { if (x !== x) continue; c[0] = min(c[0], x - rx); c[1] = min(c[1], y - ry); c[2] = max(c[2], x + rx); c[3] = max(c[3], y + ry); } } return c; };
  const umaVez = (k, f) => { let v; Object.defineProperty(E, k, { get: () => v ??= f(), enumerable: true, configurable: true }); }; umaVez("caixa", () => d.quadro || caixa(false)); umaVez("caixaMini", () => d.quadroMini || (() => {
    const t = caixa(true), L = t[2] - t[0], H = t[3] - t[1]; if (max(L, H) / min(L, H) < 1.25) return t; const c = [1e9, 1e9, -1e9, -1e9], A = E.J0, B = resolve(E.poseEm(1)), C = new Cena(v), perna = ["quadriceps", "posterior", "adutor", "panturrilha", "gluteo"].some(m => (d.musculos || {})[m]);
    const pega = (k, r) => { for (const J of [A, B]) { const b = C.bola(J[k], 0); c[0] = min(c[0], b.x - r); c[1] = min(c[1], b.y - r); c[2] = max(c[2], b.x + r); c[3] = max(c[3], b.y + r); } }; pega("cranio", 14); pega("quadril", 14);
    for (const k of ["cotovelo", "mao", "joelho", "tornozelo"]) for (const l of ["D", "E"]) if (longe(A[k + l], B[k + l]) > 6 || (perna && /joe|tor/.test(k)) || k === "mao") pega(k + l, k === "tornozelo" ? 19 : 10); return [max(c[0], t[0]), max(c[1], t[1]), min(c[2], t[2]), min(c[3], t[3])]; })()); return PRONTO[nome] = E;
};

const quadro = (ctx, E, est, pose, u, w, h, mini, q) => { // desenha uma pose no retângulo (0, 0, w, h)
  const J = resolve(pose), C = new Cena(E.v), c = mini ? E.caixaMini : E.caixa, m = mini ? 3 : 6, bw = c[2] - c[0] + m * 2, bh = c[3] - c[1] + m * 2, k = min(w / bw, h / bh), livre = h / k - bh;
  ctx.save(); ctx.scale(k, k); ctx.translate((w / k - bw) / 2 + m - c[0], livre / 2 + m - c[1]);
  const st = { ...est, mini, vao: mini ? 0 : 1.3, ativos: E.musculos || {}, forca: E.isometrico ? .8 + .2 * sin(u * PI) : mix(.45, 1, q?.f ?? u) }; st.algum = peca => NOMES.some(n => MUSC[n][0] === peca && st.ativos[n]);
  if (!mini && !E.semChao) { // sombra no chão: uma larga do conjunto e uma curta sob cada pé
    const mancha = (x, y, rx, ry, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, est.c.sombra); g.addColorStop(.45, est.c.sombra); g.addColorStop(1, est.c.sombra0); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); };
    const [sx, sr] = E.sombra || [((c[0] + c[2]) / 2) / (cos(E.v.giro * RAD) || 1e9), 0], b = C.bola([sx, 0, 0], 0); const ar = E.ciclo ? lim((J.quadril[1] - E.J0.quadril[1]) * .03, -.12, .12) : 0; mancha(E.sombra ? b.x : (c[0] + c[2]) / 2 + 4, 1, (sr || (c[2] - c[0]) * .47) * (1 - ar), 7, .62 * (1 - ar)); // na passada a sombra aperta e clareia quando o corpo sobe
    for (const l of ["D", "E"]) { const q = J["pe" + l]; if (q[1] < 20) { const b = C.bola([q[0] + 5, 0, q[2]], 0); mancha(b.x, b.y + 1, 19, 4.2, 1 - q[1] / 20); } }
  }
  corpo(C, J, E); if (!mini || E.eqMini !== 0) { const X = ferramentas(C, J, E.J0, u, E.J1, q?.a || 0); for (const [n, o] of E.eq || []) { if (mini && o?.soGrande) continue; EQ[n](o || {}, X); } }
  C.desenha(ctx, st); ctx.restore(); return J;
};

// ── Relógio único para todas as animações da tela ──
const folha = document.getElementById("folha"), vivos = new Set();
let raf = 0, quieto = 0;
const passo = t => { raf = 0; let algum = false; if (t < quieto) { raf = requestAnimationFrame(passo); return; } for (const a of vivos) if (a._ativa()) { algum = true; a._anda(t); } if (algum) raf = requestAnimationFrame(passo); }, acorda = () => { if (!raf) raf = requestAnimationFrame(passo); };
const calmo = matchMedia("(prefers-reduced-motion: reduce)"), repinta = () => { for (const a of vivos) a._tema(); };
document.addEventListener("visibilitychange", () => { if (!document.hidden) acorda(); }); folha?.addEventListener("close", acorda);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", repinta); calmo.addEventListener("change", () => { repinta(); acorda(); });
new MutationObserver(repinta).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-tema"] });

const monta = (el, nome, { mini = false, parado = false, cor, velocidade = 1, palido = false } = {}) => {
  const E = prepara(nome); if (!E) return null;
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d"); cv.style.cssText = "display:block;width:100%;height:100%"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Execução: " + nome); el.replaceChildren(cv);
  let est = { c: paleta(el, cor), palido, flash: 0 }, t = 0, antes = 0, toca = !parado, fixo = parado ? 1 : null, visto = false, w = 0, h = 0, nitidez = 1, custo = 0;
  const pinta = () => {
    if (!w || !h) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); const d = cv.width / w; ctx.setTransform(d, 0, 0, d, 0, 0);
    if (calmo.matches && fixo == null && !mini) { // sem movimento: o início cheio e o fim a 35%
      const o = document.createElement("canvas"); o.width = cv.width; o.height = cv.height; const x = o.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); quadro(x, E, est, E.poseEm(E.ciclo ? .5 : 1), 1, w, h, 0); ctx.globalAlpha = .35; ctx.drawImage(o, 0, 0, w, h); ctx.globalAlpha = 1; quadro(ctx, E, est, E.P[0], 1, w, h, 0); return; }
    const q = fixo != null || calmo.matches ? { pose: E.poseEm(fixo ?? 1), u: fixo ?? 1 } : E.noTempo(t); quadro(ctx, E, est, q.pose, q.u, w, h, mini, q);
  };
  const mede = () => { const r = el.getBoundingClientRect(), d = max(1, min(3, devicePixelRatio || 1) * nitidez); w = r.width; h = r.height || r.width; cv.width = Math.round(w * d); cv.height = Math.round(h * d); pinta(); };
  const a = {
    _ativa: () => toca && visto && !calmo.matches && !document.hidden && cv.isConnected && !(folha?.open && !folha.contains(cv)), _tema: () => { if (!cv.isConnected) return a.fim(); est.c = paleta(el, cor); pinta(); },
    _anda: agora => { const dt = antes ? agora - antes : 0; t += min(.05, dt / 1000) * velocidade; antes = agora;
      const i = performance.now(); pinta(); custo = custo * .95 + (performance.now() - i) * .05; if (custo > 11 && nitidez > .55) { nitidez *= .75; custo = 0; mede(); } }, // aparelho lento: menos pixels, mesmo movimento. Conta o tempo de desenhar, porque na economia de bateria o iPhone mostra 30 quadros mesmo sem esforço
    para() { toca = false; }, toca() { toca = true; fixo = null; antes = 0; pinta(); acorda(); },
    fase(x) { toca = false; fixo = lim(x); pinta(); }, tempo(s) { toca = false; fixo = null; t = s; pinta(); }, total: E.total, tocando: () => toca,
    clareia() { const i = performance.now(), f = n => { const x = (n - i) / 300; est.flash = x < 1 ? sin(PI * lim(x)) : 0; if (!a._ativa()) pinta(); if (x < 1 && cv.isConnected) requestAnimationFrame(f); }; if (!calmo.matches) requestAnimationFrame(f); }, // o músculo clareia uma vez (série concluída)
    palido(x) { est.palido = x; pinta(); }, velocidade(x) { velocidade = x; },
    fim() { io.disconnect(); ro.disconnect(); vivos.delete(a); cv.remove(); },
  };
  const io = new IntersectionObserver(l => { visto = l[l.length - 1].isIntersecting; antes = 0; if (visto) acorda(); }), ro = new ResizeObserver(mede); vivos.add(a); io.observe(cv); ro.observe(el); mede(); return a;
};
// Enquanto uma folha sobe, os bonecos de trás esperam: o aparelho cuida só da subida
const segura = ms => { quieto = performance.now() + ms; };
T.anim = { monta, segura, tem: n => n in EX, proporcao: n => { const E = prepara(n); return E ? (E.caixa[2] - E.caixa[0] + 12) / (E.caixa[3] - E.caixa[1] + 12) : 1; }, define: o => { for (const n in o) { EX[n] = o[n]; } for (const n in PRONTO) delete PRONTO[n]; }, nomes: () => Object.keys(EX), def: n => EX[n], musculos: NOMES, equipamentos: Object.keys(EQ), vistas: VISTAS, _: { dois, soma, uni, perp, cruz, pt, mix3, resolve, prepara, O, EQ, quadro, paleta } };
}
