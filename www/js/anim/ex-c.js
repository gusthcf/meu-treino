// Animações: como escrever está em GUIA.md (pasta do motor)
T.anim.define({
"Roda abdominal": {
  quadroMini: [-36, -78, 151, 6], vista: "lado", sombra: [60, 80], musculos: { abdomen: 1, obliquo: .6 }, eq: [["colchonete", { x: -14, comp: 36 }], ["roda", { raio: 12.5 }]],
  poses: [{ raiz: { em: "joelho", p: [0, 6] }, perna: { ang: [-59, 0], joe: 31, tornozelo: 66 }, tronco: 83, lombar: 4, toracica: 4, pescoco: -2, braco: { reta: { y: 12.5 }, z: 11 } },
    { perna: { ang: [-7, 0], joe: 83 }, tronco: 49, lombar: 17, toracica: 17, pescoco: 0 }] },
// ── Supinos inclinados: encosto a 30 graus (na máquina, 55) ──
"Supino inclinado com halteres": {
  vista: "lado", musculos: { peito: 1, "ombro frente": .6, triceps: .5 }, eq: [["banco", { x: -3, y: 45, encosto: 30, comp: 84, assento: 32, sobe: 5 }], ["halteres", {}]],
  poses: [{ quadril: [0, 56, 0], tronco: -60, lombar: 4, toracica: -4, pescoco: 5, escapula: [-3, -1], perna: { pe: [42, 0, 19], joelho: [.2, 1, .3] }, braco: { mao: [-27, 97, 42], cotovelo: [.6, -1, .7] } },
    { braco: { mao: [-40, 141, 20] } }] },
"Supino inclinado no Smith": {
  quadroMini: [-80, -170, 64, 8], vista: { giro: 30, alto: 10 }, musculos: { peito: 1, "ombro frente": .6, triceps: .5 }, eq: [["banco", { x: -3, y: 45, encosto: 30, comp: 84, assento: 32, sobe: 5 }], ["smith", { em: "maos", raio: 14, alt: 186 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -60, lombar: 4, toracica: -4, pescoco: 5, escapula: [-3, -1], perna: { pe: [42, 0, 19], joelho: [.2, 1, .3] }, braco: { mao: [-29, 91.5, 30], cotovelo: [.2, -1, .5] } },
    { braco: { mao: [-29, 138, 30] } }] },
"Supino inclinado na máquina": {
  vista: { giro: 36, alto: 10 }, musculos: { peito: 1, "ombro frente": .6, triceps: .5 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 55, enc: 80 }], ["alavanca", { de: [66, 30], z: 46 }], ["pilha", { x: -96, alt: 150, segue: "maoD", razao: .9 }]],
  poses: [{ quadril: [-3, 58, 0], tronco: -35, pescoco: 5, escapula: [-2, 0], perna: { pe: [42, 0, 18] }, braco: { mao: [-8, 103, 30], cotovelo: [-.3, -1, .8] } },
    { braco: { mao: [22, 128, 22] } }] },
// ── Tríceps: o braço fica parado e só o cotovelo abre ──
"Tríceps na corda": {
  vista: { giro: 17, alto: 21 }, musculos: { triceps: 1 }, eq: [["polia", { de: [32, 200, 0], pega: "corda" }]],
  poses: [{ quadril: [-5, 91.5, 0], tronco: 8, pescoco: -4, perna: { pe: [0, 0, 11] }, braco: { ang: [9, 0], cot: 112, dobra: [.93, 0, -.374] } },
    { braco: { ang: [9, 6], cot: 77, dobra: [.94, 0, -.33] } }, { braco: { ang: [10, 28], cot: 42, dobra: [.98, 0, -.16] } }, { braco: { ang: [12, 56], cot: 8, dobra: [1, 0, 0] } }] },
"Tríceps na barra": {
  vista: { giro: 15, alto: 21 }, musculos: { triceps: 1 }, eq: [["polia", { de: [32, 200, 0], pega: "alca" }], ["barra", { raio: 2.3, meia: 28, anilha: 23 }]],
  poses: [{ quadril: [-5, 91.5, 0], tronco: 8, pescoco: -4, perna: { pe: [0, 0, 11] }, braco: { ang: [8, 0], cot: 106 } }, { braco: { cot: 6 } }] },
"Tríceps francês na polia": {
  vista: { giro: 60, alto: 8 }, musculos: { triceps: 1 }, eq: [["polia", { de: [-58, 165, 0], torre: -74, pega: "corda" }]],
  poses: [{ quadril: [0, 86, 0], tronco: 20, pescoco: -10, pernaD: { pe: [-26, 0, 11] }, pernaE: { pe: [26, 0, 11] }, braco: { ang: [148, 0], cot: 132, dobra: [-.78, .61, -.22] } },
    { braco: { cot: 70, dobra: [-.78, .61, -.12] } }, { braco: { cot: 6, dobra: [-.788, .616, 0] } }] },
"Tríceps testa": {
  quadroMini: [-108, -138, 64, 7], vista: "lado", musculos: { triceps: 1 }, eq: [["banco", { x: 6, y: 45, comp: 84, assento: 26 }], ["barra", { raio: 12, meia: 58, anilha: 46 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -90, lombar: 6, toracica: -6, pescoco: 4, perna: { pe: [40, 0, 21], joelho: [.2, 1, .3] }, braco: { ang: [186, 0], cot: 102 } }, { braco: { cot: 4 } }] },
"Tríceps francês com halter": {
  vista: { giro: 58, alto: 9 }, musculos: { triceps: 1 }, eq: [["assento", { x: 8, y: 45, comp: 36, encosto: 84, enc: 50 }], ["halteres", { mao: "D", eixo: [0, 1, 0], raio: 7.4 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -5, perna: { pe: [44, 0, 17] }, braco: { ang: [175, 0], cot: 120, dobra: [-.86, 0, -.51], plana: [0, 0, -1] } }, { braco: { cot: 97, dobra: [-.895, 0, -.445] } }, { braco: { cot: 74, dobra: [-.888, 0, -.46] } }, { braco: { cot: 50, dobra: [-.816, 0, -.577] } }, { braco: { cot: 27, dobra: [-.226, 0, -.974] } }] },
"Mergulho na máquina": {
  quadroMini: [-58, -138, 56, -6], vista: { giro: 28, alto: 10 }, musculos: { triceps: 1, peito: .6, "ombro frente": .4 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 84 }], ["alavanca", { de: [-38, 57] }], ["pilha", { x: -78, alt: 150, segue: "maoD" }]],
  poses: [{ quadril: [0, 57, 0], tronco: -5, perna: { pe: [44, 0, 15] }, braco: { mao: [9, 71, 27], cotovelo: [-1, .1, .3] } }, { braco: { mao: [10, 57, 27] } }, { braco: { mao: [7, 44, 27] } }] },
// ── Tronco ──
"Prancha": {
  vista: { giro: 22, alto: 9 }, isometrico: 1, ritmo: { sobe: 1.6, cima: .2, desce: 1.8, baixo: .2 }, musculos: { abdomen: 1, obliquo: .6, gluteo: .4 }, eq: [["colchonete", { x: 0, comp: 96 }]],
  poses: [{ quadril: [0, 29.5, 0], tronco: 82, pescoco: 4, perna: { pe: [-88.2, 6, 8], sola: -72, ponta: true, joelho: [0, -1, 0] }, braco: { mao: [80, 4.5, 13], cotovelo: [-1, -1, .1] } }, { quadril: [0, 30, 0], toracica: 2.5 }] },
"Pallof press": {
  vista: { giro: 42, alto: 12 }, ritmo: { cima: 1 }, musculos: { obliquo: 1, abdomen: .8 }, eq: [["polia", { de: [22, 127, 70], torre: 22, tz: 88 }]],
  poses: [{ quadril: [-2, 90.5, 0], tronco: 3, perna: { pe: [0, 0, 17], abre: 12 }, braco: { mao: [20, 127, 3], cotovelo: [-.4, -1, .9] } }, { braco: { mao: [59, 128, 3] } }] },
"Elevação pélvica": {
  vista: { giro: -27, alto: 6 }, ritmo: { cima: 1 }, musculos: { gluteo: 1, posterior: .6 }, eq: [["almofada", { c: [-46, 38.5], h: [16, 4, 38], cam: -8 }], ["caixa", { c: [-46, 17], h: [3, 17, 30], cam: -12 }], ["caixa", { c: [-46, 2], h: [18, 2, 32], cam: -14 }], ["barra", { raio: 17, meia: 80, anilha: 64 }], ["almofada", { segue: "maoD", c: [0, 0], h: [5, 5, 17], cam: 20 }]],
  poses: [{ quadril: [-2.6, 26, 0], tronco: -42, pescoco: 6, perna: { pe: [43, 0, 15], joelho: [.1, 1, .25] }, braco: { mao: [5, 42, 30], cotovelo: [-.3, -.4, 1] } }, { quadril: [0, 53.5, 0], tronco: -90, braco: { mao: [4, 69.5, 30] } }] },
"Extensão no banco romano": {
  vista: { giro: -19, alto: 7 }, musculos: { lombar: 1, gluteo: .8, posterior: .7 }, eq: [["almofada", { c: [-3, 68], h: [11, 3.4, 16], ang: 45 }], ["rolinho", { em: "calcanhar" }], ["caixa", { c: [-62.8, 18.8], h: [13, 1.8, 18], ang: -45, cam: -20 }], ["tubo", { a: [-47, 17], b: [0, 64], r: 2.6, cam: -30 }], ["tubo", { a: [0, 62], b: [20, 3], r: 2.6, cam: -30 }], ["tubo", { a: [-66, 3], b: [34, 3], r: 2.8, cam: -31 }]],
  poses: [{ quadril: [0, 90, 0], tronco: 128, pescoco: 0, perna: { ang: [-45, 4], joe: 3 }, braco: { presa: [13, -14, -9], cotovelo: [-.6, -1, .6] } }, { tronco: 45, braco: { cotovelo: [.6, -1, .6] } }] },
"Extensão lombar na máquina": {
  quadroMini: [-79, -146, 65, 8], vista: { giro: -26, alto: 9 }, musculos: { lombar: 1, gluteo: .4 }, eq: [["assento", { x: 6, y: 47, comp: 36, rolos: [33, 72] }], ["tubo", { a: [47, 72, -25], b: [47, 72, 25], r: 1.7, cam: -8 }], ["almofada", { c: [-14, 60], h: [3, 9, 14] }], ["rolinho", { em: "costas", eixo: [0, 60] }], ["pilha", { x: -66, alt: 150, segue: "nuca", razao: .5 }]],
  poses: [{ quadril: [0, 57, 0], tronco: 38, lombar: 8, perna: { pe: [44, 0, 14] }, braco: { mao: [47, 73, 20], cotovelo: [-.5, -.6, 1] } }, { tronco: -5, lombar: 0 }] },
"Superman no solo": {
  vista: { giro: -23, alto: 11 }, ritmo: { cima: 1 }, musculos: { lombar: 1, gluteo: .8, posterior: .4 }, eq: [["colchonete", { x: 4, comp: 100, larg: 32 }]],
  poses: [{ quadril: [0, 11, 0], tronco: 90, pescoco: 0, perna: { ang: [-86.5, 3], joe: 0, tornozelo: 74 }, braco: { ang: [83, 28], cot: 4, plana: [1, 0, .5] } }, { lombar: -11, toracica: -14, pescoco: 6, perna: { ang: [-98, 4] }, braco: { ang: [107, 28], plana: [1, .3, .5] } }] },
});
