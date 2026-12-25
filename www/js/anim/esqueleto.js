// Do esqueleto do motor (J) para os 29 ossos do corpo 3D. Cada osso é { o: origem, x: frente, y: comprimento, z } em cm.
// Serve para a pose de descanso da malha e para cada quadro: o corpo gira da primeira para a segunda.
window.T = window.T || {};
{
const { sin, cos, max, hypot, atan2 } = Math;
const mais = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], vz = (a, k) => [a[0] * k, a[1] * k, a[2] * k], pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const gira = (v, k, g) => { const c = cos(g), s = sin(g), x = cz(k, v), d = pt(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
const perp = (v, e) => mais(v, e, -pt(v, e)), ang = (a, b, e) => atan2(pt(cz(a, b), e), pt(a, b)); // ângulo de a até b em volta de e
const leva = (v, de, para) => { const e = cz(de, para), s = hypot(...e), c = pt(de, para); return s < 1e-6 ? v : gira(v, vz(e, 1 / s), atan2(s, c)); }; // menor giro que leva "de" em "para"
const osso = (o, y, x) => { x = uni(perp(x, y)); return { o, x, y, z: cz(x, y) }; }, dentro = (B, v) => [pt(B.x, v), pt(B.y, v), pt(B.z, v)], fora = (B, v) => mais(mais(vz(B.x, v[0]), B.y, v[1]), B.z, v[2]);
// pegada presa num cano: o punho entorta de lado até a mão ficar em pé sobre ele
const entorta = (dd, peg, k) => { if (!peg?.rig || peg.t === "neu") return dd; const t = peg.t === "W" ? uni([-dd[0] * .4, -dd[1] * .4, k - dd[2] * .4]) : uni([peg.t[0], peg.t[1], peg.t[2] * k]), a = Math.asin(max(-1, Math.min(1, pt(dd, t)))), L = .7, m = L * Math.tanh(Math.abs(a) / L) * Math.sign(a), a2 = Math.abs(a) < .3 ? a : Math.sign(a) * max(.3, Math.abs(m)), e = cz(t, dd), h = hypot(...e); return h < .05 ? dd : gira(dd, vz(e, 1 / h), a2); };
const LADOS = [["D", 1], ["E", -1]], NOS = [0, .25, .5, .75, .92];
// ref: as direções dos membros na pose de descanso, vistas do tronco. Sem ref, devolve também a ref desta pose
T.ossos = (J, ref) => {
  const B = [], R = ref || {}, col = NOS.map(s => { const n = J.no(s); return osso(n.p, uni(n.U), n.F); }); B.push(...col); const peito = col[4], bacia = col[0];
  { const y = uni(mais(J.cranio, J.nuca, -1)); B.push(osso(J.nuca, y, mais(peito.x, J.cab.F))); B.push(osso(J.cranio, J.cab.U, J.cab.F)); }
  for (const [l, k] of LADOS) {
    const ste = mais(mais(mais(peito.o, peito.x, 2.4), peito.y, -5), peito.z, 2.3 * k), om = J["ombro" + l], co = J["cotovelo" + l], pu = J["punho" + l], dc = uni(mais(om, ste, -1)), d1 = uni(mais(co, om, -1)), d2 = uni(mais(pu, co, -1)), hi = J["_b" + l].hinge;
    const f = uni(perp(hi, d1)); if (!ref) R["c" + l] = dentro(peito, dc); const c0 = uni(fora(peito, R["c" + l])); B.push({ o: ste, x: leva(peito.x, c0, dc), y: leva(peito.y, c0, dc), z: leva(peito.z, c0, dc) });
    if (!ref) { R["b" + l] = dentro(peito, d1); R["h" + l] = dentro(peito, f); } const b0 = uni(fora(peito, R["b" + l])), meio = uni(mais(mais(vz(peito.z, .85 * k), peito.x, .5), peito.y, .1)), hs = uni(perp(leva(leva(fora(peito, R["h" + l]), b0, meio), meio, d1), d1)), tau0 = ang(hs, f, d1), tau = tau0 * k > 2.79 ? tau0 - 2 * Math.PI * k : tau0; // corta a volta longe das poses usadas
   
    B.push(osso(om, d1, gira(hs, d1, tau * .4)), osso(om, d1, f)); const f2 = uni(perp(leva(f, d1, d2), d2)), peg = J["pega" + l], dd = entorta(uni(J["dedos" + l]), peg, k), pal = J["palma" + l], fd = uni(perp(leva(f2, d2, dd), dd)); // frente do antebraço com o polegar para cima
    // palma: para onde ela olha. Sem pedido, polegar para a frente e palma para dentro
    const n0 = vz(cz(fd, dd), k); let T = null; if (peg) { T = peg.t === "neu" ? fd : peg.t === "W" ? perp([0, 0, k], dd) : perp([peg.t[0], peg.t[1], peg.t[2] * k], dd); T = hypot(...T) < .1 ? fd : uni(T); }
    const n = T ? vz(cz(T, dd), k) : pal ? uni(perp(pal, dd)) : uni(gira(n0, dd, -.45 * k)), rho0 = ang(n0, n, dd), rho = peg ? (peg.rho = rho0 + 2 * Math.PI * Math.round(((peg.rho ?? rho0) - rho0) / (2 * Math.PI))) : rho0, rm = gira(fd, dd, rho); if (!ref) R["r" + l] = rho; const dr = rho - R["r" + l];
    B.push(osso(co, d2, gira(f2, d2, R["r" + l] * .25 + dr * .2)), osso(co, d2, gira(f2, d2, R["r" + l] * .6 + dr * .75)), osso(pu, dd, rm));
    const h = J["quadril" + l], jo = J["joelho" + l], to = J["tornozelo" + l], e1 = uni(mais(jo, h, -1)), e2 = uni(mais(to, jo, -1)), { fr, toe, n: nn } = J["_p" + l]; let g = perp(fr, e1); if (hypot(...g) < .04) g = perp(bacia.x, e1); g = uni(g);
    if (!ref) { R["q" + l] = dentro(bacia, e1); R["g" + l] = dentro(bacia, g); } const q0 = uni(fora(bacia, R["q" + l])), gs = uni(perp(leva(fora(bacia, R["g" + l]), q0, e1), e1)), tq = ang(gs, g, e1);
    B.push(osso(h, e1, gira(gs, e1, tq * .4)), osso(h, e1, g), osso(jo, e2, uni(perp(leva(g, e1, e2), e2))));
    const T3 = uni(toe), N3 = uni(perp(nn, T3)); B.push({ o: to, x: T3, y: N3, z: cz(T3, N3) }); const dob = J["dobraDedo" + l] || 0, t2 = gira(T3, cz(T3, N3), dob), o2 = mais(mais(to, T3, 12.6), N3, -5.2); B.push({ o: o2, x: t2, y: gira(N3, cz(T3, N3), dob), z: cz(T3, N3) });
  }
  return ref ? B : { B, ref: R };
};
}
