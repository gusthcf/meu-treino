// Animações: como escrever está em GUIA.md (pasta do motor)
T.anim.define({
"Roda abdominal": {
  quadroMini: [-36, -78, 151, 6], vista: "lado", sombra: [60, 80], musculos: { abdomen: 1, obliquo: .6 }, eq: [["colchonete", { x: -14, comp: 36 }], ["roda", { raio: 12.5 }]],
  poses: [{ raiz: { em: "joelho", p: [0, 6] }, perna: { ang: [-59, 0], joe: 46.5, sola: -78 }, tronco: 83, lombar: 4, toracica: 4, pescoco: -2, braco: { reta: { y: 12.5 }, z: 11 } },
    { perna: { ang: [-7, 0], joe: 98.5 }, tronco: 49, lombar: 17, toracica: 17, pescoco: 0 }] },
// ── Supinos inclinados: encosto a 30 graus (na máquina, 55) ──
"Supino inclinado com halteres": {
  vista: "lado", musculos: { peito: 1, "ombro frente": .6, triceps: .5 }, eq: [["banco", { x: -3, y: 45, encosto: 30, comp: 84, assento: 32, sobe: 4 }], ["halteres", {}]],
  poses: [{ quadril: [0, 56, 0], tronco: -60, lombar: 4, toracica: -4, pescoco: 5, escapula: [-3, -1], perna: { pe: [42, 0, 19], joelho: [.2, 1, .3] }, braco: { mao: [-27, 97, 42], cotovelo: [.6, -1, .7] } },
    { braco: { mao: [-40, 141, 20] } }] },
"Supino inclinado no Smith": {
  quadroMini: [-80, -170, 64, 8], vista: { giro: 62, alto: 16 }, musculos: { peito: 1, "ombro frente": .6, triceps: .5 }, eq: [["banco", { x: -3, y: 45, encosto: 30, comp: 84, assento: 32, sobe: 4 }], ["smith", { em: "maos", raio: 14, alt: 186 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -60, lombar: 4, toracica: -4, pescoco: 5, escapula: [-3, -1], perna: { pe: [42, 0, 19], joelho: [.2, 1, .3] }, braco: { mao: [-29, 88, 30], cotovelo: [.2, -1, .5] } },
    { braco: { mao: [-29, 138, 30] } }] },
"Supino inclinado na máquina": {
  vista: { giro: 36, alto: 10 }, musculos: { peito: 1, "ombro frente": .6, triceps: .5 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 55, enc: 80 }], ["alavanca", { de: [73, 30], z: 46 }], ["pilha", { x: -96, alt: 150, segue: "maoD", razao: .9 }]],
  poses: [{ quadril: [-3, 58, 0], tronco: -35, pescoco: 5, escapula: [-2, 0], perna: { pe: [42, 0, 18] }, braco: { mao: [-8, 103, 30], cotovelo: [-.3, -1, .8] } },
    { braco: { mao: [22, 128, 22] } }] },
// ── Tríceps: o braço fica parado e só o cotovelo abre ──
"Tríceps na corda": {
  vista: { giro: 17, alto: 21 }, musculos: { triceps: 1 }, eq: [["polia", { de: [32, 200, 0], pega: "corda" }]],
  poses: [{ quadril: [-5, 91.5, 0], tronco: 8, pescoco: -4, perna: { pe: [0, 0, 11] }, braco: { ang: [9, 0], cot: 112, dobra: [.93, 0, -.374] } },
    { braco: { ang: [9, 6], cot: 77, dobra: [.94, 0, -.33] } }, { braco: { ang: [10, 28], cot: 42, dobra: [.98, 0, -.16] } }, { braco: { ang: [12, 56], cot: 8, dobra: [1, 0, 0] } }] },
"Tríceps na barra": {
  vista: { giro: 15, alto: 21 }, musculos: { triceps: 1 }, eq: [["polia", { de: [32, 200, 0], pega: "naBarra" }], ["barra", { raio: 2.3, meia: 28, anilha: 23 }]],
  poses: [{ quadril: [-5, 91.5, 0], tronco: 8, pescoco: -4, perna: { pe: [0, 0, 11] }, braco: { ang: [8, 0], cot: 106 } }, { braco: { cot: 6 } }] },
"Tríceps francês na polia": {
  vista: { giro: 60, alto: 8 }, musculos: { triceps: 1 }, eq: [["polia", { de: [-58, 165, 0], torre: -74, pega: "corda" }]],
  poses: [{ quadril: [0, 86, 0], tronco: 20, pescoco: -10, pernaD: { pe: [-26, 0, 11] }, pernaE: { pe: [26, 0, 11] }, braco: { ang: [148, 0], cot: 132, dobra: [-.78, .61, -.22] } },
    { braco: { cot: 70, dobra: [-.78, .61, -.12] } }, { braco: { cot: 6, dobra: [-.788, .616, 0] } }] },
"Tríceps testa": {
  quadroMini: [-108, -138, 64, 7], vista: "lado", musculos: { triceps: 1 }, eq: [["banco", { x: 6, y: 45, comp: 84, assento: 26 }], ["barra", { raio: 12, meia: 58, anilha: 46 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -90, lombar: 6, toracica: -6, pescoco: 4, perna: { pe: [40, 0, 21], joelho: [.2, 1, .3] }, braco: { ang: [186, 0], cot: 102 } }, { braco: { cot: 4 } }] },
"Tríceps francês com halter": {
  vista: { giro: 58, alto: 9 }, musculos: { triceps: 1 }, eq: [["assento", { x: 8, y: 45, comp: 36, encosto: 84, enc: 50 }], ["halterDuplo", { raio: 7.4 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -5, perna: { pe: [44, 0, 17] }, braco: { mao: [-26, 113, 5.4], plana: [-1, 0, -.12], cotovelo: [.4, 1, .5] } }, { braco: { mao: [-29, 126, 5.4] } }, { braco: { mao: [-26, 143, 5.4] } }, { braco: { mao: [-18, 153, 5.4] } }, { braco: { mao: [-10, 157, 5.4] } }] },
"Mergulho na máquina": {
  quadroMini: [-58, -138, 56, -6], vista: { giro: 28, alto: 10 }, musculos: { triceps: 1, peito: .6, "ombro frente": .4 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 84 }], ["alavanca", { de: [-38, 57] }], ["pilha", { x: -78, alt: 150, segue: "maoD" }]],
  poses: [{ quadril: [0, 57, 0], tronco: -5, perna: { pe: [44, 0, 15] }, braco: { mao: [9, 71, 31], cotovelo: [-1, .1, .3] } }, { braco: { mao: [10, 57, 31] } }, { braco: { mao: [7, 44, 31] } }] },
// ── Tronco ──
"Prancha": {
  vista: { giro: 22, alto: 9 }, isometrico: 1, ritmo: { sobe: 1.6, cima: .2, desce: 1.8, baixo: .2 }, musculos: { abdomen: 1, obliquo: .6, gluteo: .4 }, eq: [["colchonete", { x: 0, comp: 96 }]],
  poses: [{ quadril: [0, 29.5, 0], tronco: 82, pescoco: 4, perna: { pe: [-88.2, 2.4, 8], sola: -72, ponta: true, joelho: [0, -1, 0] }, braco: { mao: [71, 5.5, 13], plana: [1, -.1, -.1], cotovelo: [-1, -1, .1] } }, { quadril: [0, 30, 0], toracica: 2.5 }] },
"Pallof press": {
  vista: { giro: 58, alto: 10 }, ritmo: { cima: 1 }, musculos: { obliquo: 1, abdomen: .8 }, eq: [["polia", { de: [40, 127, 70], torre: 40, tz: 88 }]],
  poses: [{ quadril: [-2, 91, 0], tronco: 3, perna: { pe: [1, 0, 19], abre: 10 }, bracoD: { mao: [21, 121.5, 0], cotovelo: [-.4, -1, .9] }, bracoE: { mao: [21, 131.5, 0], cotovelo: [-.4, -1, .9] } }, { bracoD: { mao: [58, 121.5, 0] }, bracoE: { mao: [58, 131.5, 0] } }] },
"Elevação pélvica": {
  vista: { giro: -27, alto: 6 }, ritmo: { cima: 1 }, musculos: { gluteo: 1, posterior: .6 }, eq: [["almofada", { c: [-46, 38.5], h: [16, 4, 38], cam: -8 }], ["caixa", { c: [-46, 17], h: [3, 17, 30], cam: -12 }], ["caixa", { c: [-46, 2], h: [18, 2, 32], cam: -14 }], ["barra", { raio: 17, meia: 80, anilha: 64 }], ["espuma", {}]],
  poses: [{ quadril: [-2.4, 25.8, 0], tronco: -44, pescoco: 6, perna: { pe: [43, 0, 15], joelho: [.1, 1, .25] }, braco: { mao: [7, 41.4, 30], cotovelo: [-.3, -.4, 1] } }, { quadril: [0, 53.5, 0], tronco: -90, braco: { mao: [4, 66.9, 30] } }] },
"Extensão no banco romano": {
  vista: { giro: -19, alto: 7 }, musculos: { lombar: 1, gluteo: .8, posterior: .7 }, eq: [["almofada", { c: [-5, 62.4], h: [10, 3.4, 16], ang: 45 }], ["rolinho", { em: "calcanhar" }], ["caixa", { c: [-62.8, 18.8], h: [13, 1.8, 18], ang: -45, cam: -20 }], ["tubo", { a: [-60, 3], b: [-4, 58], r: 2.6, cam: -30 }], ["tubo", { a: [-65, 16], b: [-60, 3], r: 2.2, cam: -30 }], ["tubo", { a: [-60.6, 37, 20], b: [-72, 9, 20], r: 1.8, cam: -30 }], ["tubo", { a: [-72, 9, 20], b: [-64, 8, 0], r: 1.8 }], ["tubo", { a: [-4, 58], b: [18, 3], r: 2.6, cam: -30 }], ["tubo", { a: [-66, 3], b: [34, 3], r: 2.8, cam: -31 }]],
  poses: [{ quadril: [0, 90, 0], tronco: 112, pescoco: 0, perna: { ang: [-45, 4], joe: 3 }, bracoD: { presa: [10.5, -3, -7], cotovelo: [-1.11, -0.09, 0.7], plana: [0.58, 0.09, -0.8] }, bracoE: { presa: [14, -4.5, -7], cotovelo: [-1.11, -0.09, 0.7], plana: [0.58, 0.09, -0.8] } }, { tronco: 45, bracoD: { cotovelo: [-0.35, -1.06, 0.7], plana: [0.14, 0.57, -0.8] }, bracoE: { cotovelo: [-0.35, -1.06, 0.7], plana: [0.14, 0.57, -0.8] } }] },
"Extensão lombar na máquina": {
  quadroMini: [-79, -146, 65, 8], vista: { giro: -26, alto: 9 }, musculos: { lombar: 1, gluteo: .4 }, eq: [["assento", { x: 6, y: 47, comp: 36, rolos: [39, 68.6] }], ["tubo", { a: [50, 73, -25], b: [50, 73, 25], r: 1.7, cam: -8 }], ["almofada", { c: [-14, 60], h: [3, 9, 14] }], ["tubo", { a: [-17, 60], b: [-17, 25], r: 2.2 }], ["tubo", { a: [-17, 25], b: [6, 25], r: 2.2 }], ["rolinho", { em: "costas", eixo: [0, 60] }], ["pilha", { x: -66, alt: 150, segue: "nuca", razao: .5 }]],
  poses: [{ quadril: [0, 57, 0], tronco: 38, lombar: 8, perna: { pe: [44, 0, 14] }, braco: { mao: [50, 73, 20], cotovelo: [-.5, -.6, 1] } }, { tronco: -5, lombar: 0 }] },
"Superman no solo": {
  vista: { giro: -23, alto: 11 }, ritmo: { cima: 1 }, musculos: { lombar: 1, gluteo: .8, posterior: .4 }, eq: [["colchonete", { x: -8, comp: 116, larg: 34 }]],
  poses: [{ quadril: [0, 15.5, 0], tronco: 90, pescoco: -14, perna: { ang: [-86.5, 3], joe: 13, sola: -78 }, braco: { ang: [83, 28], cot: 4, plana: [1, 0, .5] } }, { lombar: -12, toracica: -16, pescoco: -8, perna: { ang: [-98, 4], joe: 2, sola: -108 }, braco: { ang: [99, 28], plana: [1, .2, .5] } }] },
});
