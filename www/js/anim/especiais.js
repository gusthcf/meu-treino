// Animações que não são exercício: corrida, caminhada, descanso, comemoração e em pé
{
const perna = (e, j, s) => ({ ang: [e, 0], joe: j, sola: s }), braco = (e, c, d = .25) => ({ ang: [e, 0], cot: c, dobra: [1, .3, -d] });
T.anim.define({
"Corrida": { vista: "lado", ciclo: .72, espelha: 1, musculos: { quadriceps: .6, posterior: .6, panturrilha: 1 }, poses: [
  { pisa: 1, voo: 1, quadril: [0, 90, 0], tronco: 9, torce: 7, pescoco: -5, pernaD: perna(27, 16, 8), pernaE: perna(-14, 62, -70), bracoD: braco(-42, 88), bracoE: braco(26, 98) },
  { voo: 1.4, torce: 4, pernaD: perna(9, 34, 0), pernaE: perna(12, 104, -64), bracoD: braco(-28, 90), bracoE: braco(12, 94) },
  { voo: 0, torce: 0, pernaD: perna(-10, 24, -18), pernaE: perna(40, 98, -24), bracoD: braco(-4, 94), bracoE: braco(-10, 90) },
  { voo: 3.4, torce: -5, pernaD: perna(-24, 18, -52), pernaE: perna(48, 58, 4), bracoD: braco(16, 97), bracoE: braco(-32, 88) }] },
"Caminhada": { vista: "lado", ciclo: 1.05, espelha: 1, musculos: { panturrilha: 1, quadriceps: .5, gluteo: .5 }, poses: [
  { pisa: 1, quadril: [0, 90, 0], tronco: 3, torce: 5, pernaD: perna(24, 6, 16), pernaE: perna(-13, 24, -34), bracoD: braco(-22, 16), bracoE: braco(20, 26) },
  { torce: 3, pernaD: perna(15, 17, 0), pernaE: perna(0, 55, -48), bracoD: braco(-15, 16), bracoE: braco(13, 24) },
  { torce: 0, pernaD: perna(3, 8, 0), pernaE: perna(20, 58, -14), bracoD: braco(-2, 18), bracoE: braco(0, 20) },
  { torce: -3, pernaD: perna(-9, 5, -8), pernaE: perna(29, 24, 12), bracoD: braco(11, 23), bracoE: braco(-13, 17) }] },
"Descanso sentado": { vista: "lado", ritmo: { sobe: 1.9, cima: .1, desce: 1.9, baixo: .1 }, eq: [["banco", { x: -24, y: 45, comp: 6, assento: 58 }]],
  poses: [{ quadril: [0, 56, 0], tronco: 27, toracica: 12, pescoco: 12, perna: { pe: [44, 0, 15] }, braco: { mao: [44, 63, 15], cotovelo: [-.4, -1, .6] } }, { tronco: 24, toracica: 8, pescoco: 8, escapula: [0, 1.2] }] },
"Comemoração": { vista: "tres quartos", rapido: 1, seq: [[0, 1, .5, 0], [1, 2, .32, 0], [2, 1, .32, 0], [1, 2, .32, 0], [2, 1, .32, .5], [1, 0, .7, .9]],
  poses: [{ quadril: [0, 90, 0], tronco: 4, perna: { pe: [0, 0, 14], abre: 14 }, braco: { ang: [14, 70], cot: 30 } }, { quadril: [0, 91.8, 0], tronco: -3, toracica: -6, pescoco: -8, braco: { ang: [148, 66], cot: 22 } }, { quadril: [0, 90, 0], tronco: -1, braco: { ang: [138, 72], cot: 52 } }] },
"Em pé": { vista: "tres quartos", ritmo: { sobe: 1.9, cima: .1, desce: 1.9, baixo: .1 }, poses: [{ quadril: [0, 91.8, 0], perna: { pe: [0, 0, 12], abre: 14 }, braco: { ang: [6, 62], cot: 14 } }, { toracica: -2, escapula: [0, 1.2], braco: { ang: [8, 66], cot: 15 } }] },
});
}
