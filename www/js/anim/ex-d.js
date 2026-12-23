// Animações: como escrever está em GUIA.md (pasta do motor)
T.anim.define({
"Rosca inclinada com halteres": {
  vista: "lado", musculos: { biceps: 1, antebraco: .4 }, eq: [["banco", { x: -11, y: 47, encosto: 58, comp: 76, assento: 36, sobe: 6 }], ["halteres", {}]],
  poses: [{ quadril: [0, 58, 0], tronco: -32, pescoco: 10, perna: { pe: [50, 0, 17] }, braco: { ang: [-6, 0], cot: 8 } }, { braco: { ang: [4, 0], cot: 128 } }] },
"Y no banco inclinado": {
  vista: { giro: -38, alto: 16 }, musculos: { trapezio: 1, meio: .7, "ombro atras": .6 }, eq: [["apoioPeito", { x: 9, y: 78, ang: 42, comp: 46 }], ["halteres", { raio: 4.6, meio: 6, cab: 5 }]],
  poses: [{ quadril: [-8, 84, 0], tronco: 48, pescoco: -2, escapula: [4, -1], perna: { pe: [-40, 0, 13] }, braco: { ang: [6, 10], cot: 5 } }, { toracica: -8, escapula: [-1, 0], braco: { ang: [130, 24], cot: 5 } }] },
"Y na polia": {
  vista: { giro: -74, alto: 9 }, musculos: { trapezio: 1, "ombro atras": .7, ombro: .5, meio: .4 }, ordem: { pescoco: -50, cabeca: 9 }, eq: [["pilha", { x: 78, z: 30, alt: 190, segue: "maoE", razao: .5 }], ["pilha", { x: 78, z: -30, alt: 190, segue: "maoD", razao: .5 }], ["caixa", { c: [64, 14, 30], h: [5, 4, 2.4], cor: "disco", cam: -20 }], ["caixa", { c: [64, 14, -30], h: [5, 4, 2.4], cor: "disco", cam: -20 }], ["tubo", { a: "maoE", b: [62, 14, 30], r: .5, cor: "cabo", cam: -30, soGrande: 1 }], ["tubo", { a: "maoD", b: [62, 14, -30], r: .5, cor: "cabo", cam: -30, soGrande: 1 }]],
  poses: [{ quadril: [-6, 91.5, 0], tronco: 5, perna: { pe: [-4, 0, 13] }, braco: { ang: [30, 0], cot: 8 } }, { tronco: 2, toracica: -5, braco: { ang: [142, 32], cot: 8 } }] },
"Y no solo": {
  vista: { giro: -34, alto: 24 }, musculos: { trapezio: 1, meio: .7, "ombro atras": .6 }, eq: [["colchonete", { x: 12, comp: 92, larg: 34 }], ["almofada", { c: [66, 1.6], h: [9, 1.6, 12] }]], ritmo: { cima: 2 },
  poses: [{ quadril: [0, 11, 0], tronco: 90, perna: { ang: [-86.5, 0], joe: 0, tornozelo: 78 }, braco: { ang: [81, 34], cot: 0, plana: [1, 0, .5] } }, { toracica: -7, escapula: [-3, 0], braco: { ang: [104, 34], plana: [1, .35, .5] } }] },
"Rosca direta com barra W": {
  vista: { giro: 60, alto: 9 }, musculos: { biceps: 1, antebraco: .4 }, ordem: { bracoD: 24, bracoE: 24 }, eq: [["barra", { raio: 11, meia: 64, anilha: 53 }]],
  poses: [{ quadril: [0, 91.5, 0], tronco: 1, toracica: -2, escapula: [-1, 0], perna: { pe: [0, 0, 13], abre: 14 }, braco: { ang: [9, 0], cot: 6 } }, { braco: { ang: [9, 0], cot: 126 } }] },
"Rosca inversa": {
  vista: { giro: 60, alto: 9 }, musculos: { antebraco: 1, biceps: .6 }, ordem: { bracoD: 24, bracoE: 24 }, eq: [["barra", { raio: 10, meia: 66, anilha: 55 }]],
  poses: [{ quadril: [0, 91.5, 0], tronco: 1, toracica: -2, escapula: [-1, 0], perna: { pe: [0, 0, 13], abre: 14 }, braco: { ang: [9, 0], cot: 6 } }, { braco: { ang: [9, 0], cot: 116 } }] },
"Rosca martelo": {
  vista: { giro: 34, alto: 9 }, musculos: { biceps: 1, antebraco: .8 }, eq: [["halteres", { eixo: [.34, .94, 0] }]],
  poses: [{ quadril: [0, 91.5, 0], tronco: 1, toracica: -2, escapula: [-1, 0], perna: { pe: [0, 0, 12], abre: 12 }, braco: { ang: [2, 20], cot: 9, dobra: [1, 0, 0] } }, { braco: { ang: [6, 20], cot: 124 } }] },
"Martelo na corda": {
  vista: { giro: 24, alto: 9 }, musculos: { biceps: 1, antebraco: .8 }, eq: [["polia", { de: [58, 14, 0], torre: 72, alt: 150, pega: "corda" }]],
  poses: [{ quadril: [-6, 91.5, 0], tronco: 2, toracica: -2, escapula: [-1, 0], perna: { pe: [-6, 0, 12], abre: 12 }, braco: { ang: [4, 0], cot: 14, dobra: [1, 0, -.2] } }, { braco: { ang: [8, 0], cot: 122 } }] },
"Rosca na polia, braço atrás do corpo": {
  vista: { giro: 24, alto: 9 }, musculos: { biceps: 1, antebraco: .4 }, eq: [["polia", { de: [-68, 14, 20], torre: -84, tz: 20, alt: 150, mao: "D" }]],
  poses: [{ quadril: [4, 90, 0], tronco: 5, toracica: -3, escapula: [-1, 0], pernaD: { pe: [-16, 0, 11], abre: 14 }, pernaE: { pe: [20, 0, 11], abre: 8 }, bracoD: { ang: [-30, 0], cot: 8 }, bracoE: { ang: [6, 40], cot: 12 } }, { bracoD: { ang: [-24, 0], cot: 126 } }] },
"Prancha lateral": {
  vista: { giro: 70, alto: 12 }, isometrico: 1, ritmo: { sobe: 1.9, cima: .1, desce: 1.9, baixo: .1 }, musculos: { obliquo: 1, abdomen: .5, gluteo: .4 }, eq: [["colchonete", { x: 4, comp: 32, larg: 92 }]],
  poses: [{ quadril: [0, 39.5, 0], rola: 72, pernaD: { ang: [5, -20], joe: 0 }, pernaE: { ang: [9, -42], joe: 0 }, bracoD: { mao: [33, 4.5, 46], cotovelo: [0, -1, 0] }, bracoE: { mao: [4, 61, 6], cotovelo: [.2, 1, 0] } }, { toracica: -1.5, escapula: [-.5, 0] }] },
});
