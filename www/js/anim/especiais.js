// Animações que não são exercício: corrida, caminhada, descanso, comemoração e em pé
{
// Passada: 20 poses por ciclo, uma perna meia volta atrás da outra. O pé apoiado anda para trás com velocidade constante, como numa esteira,
// rola do calcanhar à ponta e só sai do chão pelos dedos; no ar, "voo" dá o caminho do tornozelo [x, y, inclinação da sola]. O joelho e o quadril saem dos ossos.
const N = 20, g = Math.PI / 180, { sin, cos, PI } = Math, onda = (k, fase) => cos(2 * PI * (k / N - fase));
const passada = ({ chega, passo, sola, voo, z, corpo }) => {
  const n = sola.length, pe = k => { k = (k + N) % N; let x, y, s;
    if (k < n) { s = sola[k]; x = chega - passo * k / (n - 1); y = s > 0 ? 18 * sin(s * g) : -5 * sin(s * g); } // no chão: a bola do pé; sobra a altura do calcanhar ou do dedo que gira
    else { const [ax, ay, as] = voo[k - n]; s = as; x = ax + 8 * sin(s * g) + 13 * cos(s * g); y = ay - 8 * cos(s * g) + 13 * sin(s * g); }
    return { pe: [x, y, z], ponta: true, sola: s, abre: 5, joelho: [1, .25, .06] }; };
  return Array.from({ length: N }, (_, k) => ({ ...corpo(k), pernaD: pe(k), pernaE: pe(k + N / 2) }));
};
// Braço solto do ombro, contrário à perna do mesmo lado; o cotovelo chega um pouco depois
const braco = (k, meio, vai, cot, abre, atraso) => ({ ang: [meio - vai * onda(k, atraso), 0], cot: cot - abre * onda(k, atraso + .06), dobra: [1, .3, -.25] });
T.anim.define({
"Corrida": { vista: "lado", solta: 2, ciclo: .72, musculos: { quadriceps: .6, posterior: .6, panturrilha: 1 }, poses: passada({
  chega: 35, passo: 75, z: 5, sola: [8, 1, 0, 0, -4, -14, -31, -52],
  voo: [[-47, 25, -70], [-49, 32.2, -84], [-46.5, 37.5, -92], [-40, 40.5, -94], [-30, 41, -88], [-18, 38, -76], [-5, 32.5, -59], [9, 26, -39], [21, 20, -19], [28.5, 16, -3], [30.5, 13.2, 7], [27.5, 11, 10]],
  corpo: k => ({ quadril: [0, 87.7 + 3 * cos(4 * PI * (k / N - .405)), .8 * onda(k, .18)], tronco: 8 + 1.2 * cos(4 * PI * (k / N - .3)), pescoco: -5 - 1.2 * cos(4 * PI * (k / N - .36)), bacia: [-6 * onda(k, -.06), -2.4 * onda(k, .2)], torce: 9 * onda(k, -.03), bracoD: braco(k, -13, 29, 97, 8, -.03), bracoE: braco(k + N / 2, -13, 29, 97, 8, -.03) }) }) },
"Caminhada": { vista: "lado", solta: 1, ciclo: 1.05, musculos: { panturrilha: 1, quadriceps: .5, posterior: .5 }, poses: passada({
  chega: 43, passo: 80, z: 6, sola: [20, 9, 1, 0, 0, 0, 0, 0, -2, -7, -14, -27, -46],
  voo: [[-38.5, 22.3, -60], [-29.5, 22.8, -54], [-15, 19.2, -36], [1.5, 14.4, -15], [16, 12, 2], [26.5, 12, 14], [30.5, 11.2, 20]],
  corpo: k => ({ quadril: [0, 89.7 - 1.5 * cos(4 * PI * (k / N - .04)), 1.6 * onda(k, .28)], tronco: 3 + .8 * cos(4 * PI * (k / N - .06)), pescoco: -2 - .8 * cos(4 * PI * (k / N - .1)), bacia: [-5 * onda(k, -.02), -3 * onda(k, .16)], torce: 6 * onda(k, 0), bracoD: braco(k, -2, 19, 20, 7, .01), bracoE: braco(k + N / 2, -2, 19, 20, 7, .01) }) }) },
// Parados: duas respirações por ciclo, com o peso passando de um lado para o outro devagar
"Descanso sentado": { vista: "lado", solta: 1, ciclo: 7.2, eq: [["banco", { x: -24, y: 45, comp: 6, assento: 58 }]],
  poses: Array.from({ length: 8 }, (_, k) => { const ar = (1 - cos(PI * k / 2)) / 2, v = sin(PI * k / 4); return { quadril: [0, 56, 0], tronco: 27.5 - 3.4 * ar + .8 * v, toracica: 12 - 4.5 * ar, pescoco: 11 - 3 * ar - 1.6 * v, cabeca: 1.5 * v, dobra: 1.2 * v, ar: ar * 1.8, escapula: [0, 1.5 * ar], perna: { pe: [44, 0, 15] }, braco: { mao: [44, 63, 15], cotovelo: [-.4, -1, .6] } }; }) },
"Comemoração": { vista: "tres quartos", solta: 2, rapido: 1, seq: [[0, 1, .36, 0], [1, 3, .56, .04], [3, 2, .36, 0], [2, 3, .34, .04], [3, 2, .36, 0], [2, 3, .36, .8], [3, 0, .9, .7]],
  poses: [{ quadril: [0, 90.6, 0], tronco: 3, perna: { pe: [13, 0, 15], abre: 14, ponta: true, sola: 0, joelho: [1, .3, .3] }, braco: { ang: [10, 66], cot: 22 } },
    { quadril: [-6, 80, 0], tronco: 15, pescoco: -9, braco: { ang: [-20, 40], cot: 34 } },
    { quadril: [0, 89.4, 0], tronco: 1, toracica: -4, pescoco: -7, perna: { sola: 0 }, braco: { ang: [134, 72], cot: 66 } },
    { quadril: [2.5, 95.4, 0], tronco: -3, toracica: -8, pescoco: -10, perna: { sola: -22 }, braco: { ang: [156, 62], cot: 12 } }] },
"Em pé": { vista: { giro: 62, alto: 8 }, solta: 1, ciclo: 9.6, // peso numa perna só, a outra relaxada, uma mão na cintura; nada igual dos dois lados
  poses: Array.from({ length: 16 }, (_, k) => { const f = 2 * PI * k / 16, ar = (1 - cos(3 * f)) / 2, v = sin(f), w = sin(f - .9), y = sin(2 * f + .6);
    return { quadril: [-1 + .6 * w, 91.3 - .25 * ar, 3.4 + 1.5 * v], tronco: -1.5 - 1.2 * ar + .5 * w, bacia: [-5 + 2 * w, 4.6 + 1.6 * v], dobra: -4.4 - 1.8 * v, torce: 5 + 2.6 * w, toracica: -3 * ar, pescoco: 2 - 1.4 * ar - .8 * w, cabeca: -1 + 2.4 * w + 1.2 * y, giro: 0, ar: ar * 2, escapula: [0, -1.6 + 1.1 * ar],
      pernaD: { pe: [-3, 0, 9], abre: 12, joelho: [1, .2, .15] }, pernaE: { pe: [9, 0, 15], abre: 26, joelho: [1, .2, .55 + .06 * w] },
      bracoD: { ang: [5 + 2.4 * w, 34], cot: 17 + 3 * w, dobra: [1, 0, -.2] }, bracoE: { mao: [6 + .4 * w, 100.5 + .3 * ar, 14.5], cotovelo: [-.75, -.1, 1] } }; }) },
});
}
