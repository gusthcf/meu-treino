// Animações: como escrever está em GUIA.md (pasta do motor)
T.anim.define({
"Flexão na parede com avanço das escápulas": {
  vista: { giro: -34, alto: 10 }, musculos: { serratil: 1, peito: .5, triceps: .4 }, eq: [["parede", { x: 62, frente: -1 }]], isometrico: 1, seq: [[0, 1, 1.4, .1], [1, 2, .8, 1], [2, 1, .7, 0], [1, 0, 1.9, .35]],
  poses: [{ quadril: [10, 86.9, 0], tronco: 20.5, escapula: [-3, 0], perna: { pe: [-20, 0, 10], joelho: [1, .2, .1] }, braco: { mao: [57, 128, 21], plana: [0, 1, .1], cotovelo: [-.4, -1, .6] } }, { quadril: [-3.6, 91.2, 0], tronco: 9.2, escapula: [0, 0] }, { quadril: [-9.2, 91.9, 0], tronco: 6, toracica: 5, escapula: [8, 0] }] },
"Extensão torácica no rolo": {
  vista: { giro: 30, alto: 15 }, musculos: { meio: 1, peito: .5 }, ordem: { cabeca: 40 }, eq: [["colchonete", { x: -6, comp: 80, larg: 34 }], ["rolo", { x: -32, y: 7.5, larg: 31 }]], ritmo: { sobe: 2, cima: .8, desce: 2, baixo: .4 },
  poses: [{ quadril: [10, 13, 0], tronco: -80, toracica: 24, pescoco: 12, perna: { pe: [54, 0, 12], joelho: [0, 1, .2] }, braco: { presa: [-7, 17, 6], cotovelo: [.5, .8, .9] } }, { toracica: -28, pescoco: 0, braco: { cotovelo: [-.1, .8, 1] } }] },
"Extensão no encosto da cadeira": {
  vista: { giro: 40, alto: 9 }, musculos: { meio: 1, peito: .5 }, ordem: { cabeca: 40 }, eq: [["cadeira", { x: 6, enc: 46 }]], ritmo: { sobe: 2, cima: .8, desce: 2, baixo: .4 },
  poses: [{ quadril: [-1, 56, 0], tronco: 0, toracica: 14, pescoco: 6, perna: { pe: [46, 0, 12] }, braco: { presa: [-7, 17, 6], cotovelo: [.45, .1, 1] } }, { toracica: -36, pescoco: -4, braco: { cotovelo: [.2, .5, 1] } }] },
"Deitado sobre toalha enrolada": {  vista: { giro: 36, alto: 30 }, isometrico: 1, musculos: { peito: 1, "ombro frente": .4 }, eq: [["colchonete", { x: -2, comp: 84, larg: 40 }], ["toalha", { x: -42 }]], seq: [[0, 1, 2, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 0, 1.6, .5]],
  poses: [{ quadril: [0, 8, 0], tronco: -82, toracica: -12, pescoco: -18, perna: { pe: [46, 0, 12], joelho: [0, 1, .2] }, braco: { ang: [160, 10], cot: 8, dobra: [-1, 0, 0] } }, { pescoco: -8, braco: { ang: [79, 98], cot: 12, dobra: [0, 1, 0] } }, { toracica: -17, escapula: [-1.5, 0] }] },
"Rotação torácica em quatro apoios": {
  vista: { giro: 38, alto: 10 }, musculos: { meio: 1, peito: .8 }, ordem: { cabeca: 40 }, eq: [["colchonete", { x: 6, comp: 80 }]], ritmo: { sobe: 2, cima: .6, desce: 2, baixo: .4 },
  poses: [{ raiz: { em: "joelho", p: [0, 6] }, perna: { ang: [0, 0], joe: 103.5, sola: -78 }, tronco: 90, torce: -22, pescoco: -8, cabeca: -10, bracoD: { presa: [7, 23, 13], cotovelo: [.1, -1, .2] }, bracoE: { mao: [48, 3.6, 16], plana: [1, 0, 0], cotovelo: [-1, 0, .3] } },
    { tronco: 82, torce: 8, pescoco: -5, cabeca: -5, bracoD: { cotovelo: [0, .1, 1] } }, { tronco: 72, torce: 50, pescoco: 0, cabeca: 0, bracoD: { cotovelo: [-.1, 1, .5] } }] },
"Livro aberto": {
  vista: { giro: 66, alto: 30 }, musculos: { peito: 1, meio: .6 }, eq: [["colchonete", { x: 14, comp: 46, larg: 92 }], ["caixa", { c: [3, 9, -71], h: [16, 9, 14], cam: -10, cor: "tecido", r: 7.4 }]], ritmo: { sobe: 2.4, cima: .8, desce: 2.4, baixo: .4 },
  poses: [{ quadril: [0, 20.5, 0], rola: -89, tomba: -14, tronco: 0, pernaD: { ang: [90, -12.5], joe: 90, tomba: -7 }, pernaE: { ang: [90, 0], joe: 90, tomba: -8 }, bracoD: { ang: [90, -12], cot: 0 }, bracoE: { ang: [90, 4], cot: 0 } },
    { torce: 13, bracoD: { ang: [90, 82] } }, { torce: 27, tomba: -11, dobra: -4, bracoD: { ang: [90, 186] } }] },
"Rotação sentado": {
  vista: { giro: 36, alto: 14 }, ordem: { anteD: 14, anteE: 14, cabeca: 14 }, isometrico: 1, musculos: { obliquo: 1, meio: .5 }, eq: [["cadeira", { x: 3, enc: 40 }]], seq: [[0, 1, 1.4, .6], [1, 0, 1.4, .2], [0, 2, 1.4, .6], [2, 0, 1.4, .2]],
  poses: [{ quadril: [0, 56, 0], perna: { pe: [44, 0, 14] }, torce: 0, braco: { presa: [10, -2, -12], cotovelo: [.6, -1, .3] } }, { torce: 37 }, { torce: -37 }] },
"Peitoral no batente da porta": {
  vista: { giro: 46, alto: 9 }, musculos: { peito: 1, "ombro frente": .6 }, ordem: { bracoD: 40 }, eq: [["batente", { x: 0, z: 54 }]], ritmo: { sobe: 2, cima: 2.4, desce: 1.6, baixo: .5 },
  poses: [{ quadril: [-14, 91, -2], perna: { pe: [-16, 0, 11], sola: 0 }, pernaE: { pe: [-16, 0, 11], sola: 0 }, bracoD: { mao: [-6, 163, 46], plana: [0, 1, 0], cotovelo: [.2, -.1, 1] }, bracoE: { ang: [4, 40], cot: 14 } }, { quadril: [13, 88, 2], pernaD: { pe: [-15, 6.3, 11], sola: -28 }, pernaE: { pe: [36, 0, 11] }, bracoD: { cotovelo: [-.6, -.1, 1] } }] },
"Deitado no rolo de braços abertos": {  vista: { giro: 32, alto: 22 }, isometrico: 1, musculos: { peito: 1, "ombro frente": .4 }, eq: [["rolo", { x: -34, y: 7.5, eixo: "x", comp: 48 }]], seq: [[0, 1, 2, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 0, 1.6, .5]],
  poses: [{ quadril: [0, 25, 0], tronco: -90, pescoco: 0, perna: { pe: [42, 0, 15], joelho: [0, 1, .2] }, braco: { ang: [160, 10], cot: 8, dobra: [-1, 0, 0] } }, { braco: { ang: [71, 96], cot: 12, dobra: [0, 1, 0] } }, { toracica: -8, pescoco: 11, escapula: [-1.5, 0] }] },
"Peitoral na polia": {
  vista: { giro: 64, alto: 10 }, musculos: { peito: 1, "ombro frente": .6 }, eq: [["polia", { de: [-8, 137, 104], torre: -8, tz: 120, alt: 190, mao: "D", razao: .8 }]], ritmo: { sobe: 2.2, cima: 2.4, desce: 1.8, baixo: .5 },
  poses: [{ quadril: [0, 91.5, 0], giro: 2, pernaD: { pe: [-15, 0, 12], abre: 10 }, pernaE: { pe: [15, 0, 11], abre: 4 }, bracoD: { mao: [0, 136, 79], cotovelo: [-.4, -1, 0] }, bracoE: { ang: [7, 84], cot: 13, dobra: [1, 0, -.2] } }, { quadril: [2, 90.6, 0], giro: -4, torce: -9, bracoD: { mao: [-1, 136, 78.6] } }, { quadril: [4, 90, 0], giro: -8, torce: -19, bracoD: { mao: [-2.5, 136, 76.6] } }] },
"Anjo na parede": {  vista: { giro: 66, alto: 8 }, musculos: { trapezio: 1, ombro: .8, serratil: .4 }, eq: [["parede", { x: -14, larg: 66, alt: 210 }]], ritmo: { sobe: 2.2, cima: .5, desce: 2.4, baixo: .4 },
  poses: [{ quadril: [-3, 90.6, 0], tronco: 0, perna: { pe: [10, 0, 12] }, braco: { ang: [50, 93], cot: 122, dobra: [-.06, 1, 0] } }, { escapula: [0, -3], braco: { ang: [134, 95], cot: 42 } }] },
"Deslize na parede com elástico": {
  vista: { giro: -52, alto: 10 }, musculos: { serratil: 1, trapezio: .8, "ombro atras": .5 }, eq: [["parede", { x: 34, frente: -1, larg: 52, alt: 214 }], ["faixaPunhos", {}]], ritmo: { sobe: 2.4, cima: .5, desce: 2.2, baixo: .4 },
  poses: [{ quadril: [-2, 91, 0], tronco: 5, perna: { pe: [-6, 0, 12] }, braco: { mao: [28.6, 143, 16], plana: [0, 1, 0], cotovelo: [.8, -1, .1] } }, { braco: { mao: [28.6, 150, 22], plana: [0, 1, 0], cotovelo: [.75, -1, .3] } }, { tronco: 6, escapula: [2, 0], braco: { mao: [28.6, 169, 26], plana: [0, 1, 0], cotovelo: [.6, -1, .6] } }, { tronco: 8, escapula: [5, 0], braco: { mao: [28.6, 189, 27], plana: [0, 1, 0], cotovelo: [.6, -1, .5] } }] },
"Retração cervical": {
  vista: { giro: 14, alto: 6 }, semChao: 1, quadro: [-29, -141, 33, -84], quadroMini: [-24, -139, 24, -94], musculos: { trapezio: .5 }, eq: [["tubo", { a: "nuca", b: "cranio", r: 3.6, cor: "musculo", cam: .3 }]], ritmo: { sobe: 1.4, cima: 2.4, desce: 1.4, baixo: .6 },
  poses: [{ quadril: [0, 56, 0], tronco: 1, toracica: 6, pescoco: 22, cabeca: -26, queixo: 2, perna: { pe: [44, 0, 12] }, braco: { mao: [30, 66, 14], cotovelo: [-.6, -1, .3] } }, { toracica: 0, pescoco: -2, cabeca: 3, queixo: -2.5 }] },
"Nuca na parede": {  vista: { giro: 11, alto: 5 }, semChao: 1, quadro: [-44, -188, 44, -100], quadroMini: [-26, -177, 24, -127], musculos: { trapezio: .5 }, eq: [["parede", { x: -14, larg: 56 }], ["caixa", { c: [-10.6, 157.5], h: [3.4, 8, 15], cor: "tenis", cam: -20 }], ["tubo", { a: "nuca", b: "cranio", r: 3.6, cor: "musculo", cam: .3 }]], ritmo: { sobe: 1.2, cima: 2.4, desce: 1.2, baixo: .6 },
  poses: [{ quadril: [-3, 90, 0], perna: { pe: [14, 0, 12] }, pescoco: 24, cabeca: -20, queixo: 1.4, braco: { ang: [7, 88], cot: 12, dobra: [1, 0, -.2] } }, { pescoco: 0, cabeca: 1, queixo: 1.4 }] },
"Retração cervical deitado": {
  vista: { giro: 8, alto: 11 }, musculos: { trapezio: .6 }, quadro: [-92, -48, -16, 14], quadroMini: [-88, -40, -36, 10], eq: [["colchonete", { x: -10, comp: 92 }], ["caixa", { c: [-65, 2], h: [13, 2, 16], cor: "tenis" }], ["tubo", { a: "nuca", b: "cranio", r: 3.6, cor: "musculo", cam: .3 }]], ritmo: { sobe: 1.4, cima: 2.4, desce: 1.4, baixo: .6 },
  poses: [{ quadril: [0, 11, 0], tronco: -90, pescoco: 0, cabeca: -16, queixo: 1, perna: { pe: [46, 0, 12], joelho: [0, 1, .2] }, braco: { ang: [88.5, 22], cot: 3 } }, { cabeca: 8, queixo: -.5 }] },
"Flexão no banco com avanço das escápulas": {
  vista: { giro: 22, alto: 10 }, musculos: { serratil: 1, peito: .8, triceps: .5 }, eq: [["almofada", { c: [54, 42, 0], h: [14, 3.4, 44], cam: -20 }], ["tubo", { a: [54, 40, 34], b: [54, 2, 34], cam: -20 }], ["tubo", { a: [54, 40, -34], b: [54, 2, -34], cam: -30 }]], isometrico: 1, seq: [[0, 1, 1.4, .1], [1, 2, .8, 1], [2, 1, .7, 0], [1, 0, 1.9, .35]],
  poses: [{ raiz: { em: "tornozelo", p: [-70, 18.6] }, perna: { ang: [-69, 0], joe: 0, sola: -65 }, tronco: 69, escapula: [-3, 0], braco: { mao: [47.5, 49, 22], plana: [1, 0, 0], cotovelo: [-1, .3, .9] } }, { perna: { ang: [-52, 0] }, tronco: 52, escapula: [0, 0] }, { perna: { ang: [-48, 0] }, tronco: 48, toracica: 7, escapula: [8, 0] }] },
"Soco com elástico": {
  vista: { giro: 22, alto: 10 }, musculos: { serratil: 1, peito: .6, triceps: .5 }, eq: [["elastico", { de: [-60, 128, 50], mao: "D" }], ["tubo", { a: [-62, 2.5, 50], b: [-62, 196, 50], r: 2.6, cam: -40 }], ["caixa", { c: [-62, 2, 50], h: [16, 2, 16], cam: -42 }]], isometrico: 1, seq: [[0, 1, 1.4, .1], [1, 2, .8, 1], [2, 1, .7, 0], [1, 0, 1.9, .35]],
  poses: [{ quadril: [-2, 89, 0], tronco: 4, pernaD: { pe: [-24, 0, 11], abre: 14 }, pernaE: { pe: [20, 0, 11] }, bracoD: { mao: [12, 126, 25], cotovelo: [-1, -.4, .3] }, bracoE: { ang: [6, 40], cot: 14 }, escapulaD: [-4, 0], escapulaE: [0, 0] }, { bracoD: { mao: [63.5, 134, 14] }, escapulaD: [0, 0] }, { bracoD: { mao: [72.5, 134, 13] }, escapulaD: [9.5, 0] }] },
});
