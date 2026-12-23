// Animações: como escrever está em GUIA.md (pasta do motor)
T.anim.define({
"Flexão na parede com avanço das escápulas": {
  vista: "lado", musculos: { serratil: 1, peito: .5, triceps: .4 }, eq: [["parede", { x: 62, frente: -1 }]], isometrico: 1, seq: [[0, 1, 1.4, .1], [1, 2, .8, 1], [2, 1, .7, 0], [1, 0, 1.9, .35]],
  poses: [{ quadril: [10, 86.9, 0], tronco: 20.5, escapula: [-3, 0], perna: { pe: [-20, 0, 10], joelho: [1, .2, .1] }, braco: { mao: [57, 128, 21], plana: [0, 1, .1], cotovelo: [-.4, -1, .6] } }, { quadril: [-5.4, 91.2, 0], tronco: 9.2, escapula: [0, 0] }, { quadril: [-11.2, 91.9, 0], tronco: 6, toracica: 5, escapula: [8, 0] }] },
"Extensão torácica no rolo": {
  vista: { giro: 30, alto: 15 }, musculos: { meio: 1, peito: .5 }, ordem: { cabeca: 40 }, eq: [["colchonete", { x: -6, comp: 80, larg: 34 }], ["rolo", { x: -32, y: 7.5, larg: 31 }]], ritmo: { sobe: 2, cima: .8, desce: 2, baixo: .4 },
  poses: [{ quadril: [10, 13, 0], tronco: -80, toracica: 24, pescoco: 12, perna: { pe: [54, 0, 12], joelho: [0, 1, .2] }, braco: { presa: [-7, 17, 6], cotovelo: [.5, .8, .9] } }, { toracica: -28, pescoco: 0, braco: { cotovelo: [-.1, .8, 1] } }] },
"Extensão no encosto da cadeira": {
  vista: { giro: 40, alto: 9 }, musculos: { meio: 1, peito: .5 }, ordem: { cabeca: 40 }, eq: [["cadeira", { x: 6, enc: 46 }]], ritmo: { sobe: 2, cima: .8, desce: 2, baixo: .4 },
  poses: [{ quadril: [-1, 56, 0], tronco: 0, toracica: 14, pescoco: 6, perna: { pe: [46, 0, 12] }, braco: { presa: [-7, 17, 6], cotovelo: [.45, .1, 1] } }, { toracica: -36, pescoco: -4, braco: { cotovelo: [.2, .5, 1] } }] },
"Deitado sobre toalha enrolada": {  vista: { giro: 36, alto: 30 }, isometrico: 1, musculos: { peito: 1, "ombro frente": .4 }, eq: [["colchonete", { x: -2, comp: 84, larg: 40 }], ["tubo", { a: [-42, 5, -37], b: [-42, 5, 37], r: 5, cor: "tenis", cam: -30 }]], seq: [[0, 1, 2, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 0, 1.6, .5]],
  poses: [{ quadril: [0, 11, 0], tronco: -82, toracica: -10, pescoco: 8, perna: { pe: [46, 0, 12], joelho: [0, 1, .2] }, braco: { ang: [160, 10], cot: 8, dobra: [-1, 0, 0] } }, { braco: { ang: [79, 98], cot: 12, dobra: [0, 1, 0] } }, { toracica: -17, escapula: [-1.5, 0] }] },
"Rotação torácica em quatro apoios": {
  vista: { giro: 38, alto: 10 }, musculos: { meio: 1, peito: .8 }, ordem: { cabeca: 40 }, eq: [["colchonete", { x: 14, comp: 74 }]], ritmo: { sobe: 2, cima: .6, desce: 2, baixo: .4 },
  poses: [{ raiz: { em: "joelho", p: [0, 6] }, perna: { ang: [0, 0], joe: 88, tornozelo: 60 }, tronco: 90, torce: -22, pescoco: -8, cabeca: -10, bracoD: { presa: [-3, 17, 8], cotovelo: [.1, -1, .2] }, bracoE: { mao: [48, 3.6, 16], plana: [1, 0, 0], cotovelo: [-1, 0, .3] } },
    { tronco: 82, torce: 8, pescoco: -5, cabeca: -5, bracoD: { cotovelo: [0, .1, 1] } }, { tronco: 72, torce: 50, pescoco: 0, cabeca: 0, bracoD: { cotovelo: [-.1, 1, .5] } }] },
"Livro aberto": {
  vista: { giro: 34, alto: 38 }, musculos: { peito: 1, meio: .6 }, eq: [["colchonete", { x: 14, comp: 46, larg: 92 }], ["caixa", { c: [2, 6, -66], h: [13, 6, 11], cam: -10, cor: "tenis" }]], ritmo: { sobe: 2.4, cima: .8, desce: 2.4, baixo: .4 },
  poses: [{ quadril: [0, 17, 0], rola: -81, tronco: 0, pernaD: { ang: [90, -10], joe: 90 }, pernaE: { ang: [90, 0], joe: 90 }, bracoD: { ang: [90, -12], cot: 0 }, bracoE: { ang: [90, 4], cot: 0 } },
    { torce: 18, bracoD: { ang: [90, 82] } }, { torce: 39, bracoD: { ang: [90, 186] } }] },
"Rotação sentado": {
  vista: { giro: 36, alto: 14 }, ordem: { anteD: 14, anteE: 14, cabeca: 14 }, isometrico: 1, musculos: { obliquo: 1, meio: .5 }, eq: [["cadeira", { x: 3, enc: 40 }]], seq: [[0, 1, 1.4, .6], [1, 0, 1.4, .2], [0, 2, 1.4, .6], [2, 0, 1.4, .2]],
  poses: [{ quadril: [0, 56, 0], perna: { pe: [44, 0, 14] }, torce: 0, braco: { presa: [10, -2, -12], cotovelo: [.6, -1, .3] } }, { torce: 37 }, { torce: -37 }] },
"Peitoral no batente da porta": {
  vista: { giro: 46, alto: 9 }, musculos: { peito: 1, "ombro frente": .6 }, ordem: { bracoD: 40 }, eq: [["batente", { x: 0, z: 57 }]], ritmo: { sobe: 2, cima: 2.4, desce: 1.6, baixo: .5 },
  poses: [{ quadril: [-14, 91, -2], perna: { pe: [-16, 0, 11], sola: 0 }, pernaE: { pe: [-16, 0, 11], sola: 0 }, bracoD: { mao: [-6, 163, 46], plana: [0, 1, 0], cotovelo: [.2, -.1, 1] }, bracoE: { ang: [4, 40], cot: 14 } }, { quadril: [13, 88, 2], pernaD: { pe: [-15, 6.3, 11], sola: -28 }, pernaE: { pe: [36, 0, 11] }, bracoD: { cotovelo: [-.6, -.1, 1] } }] },
"Deitado no rolo de braços abertos": {  vista: { giro: 32, alto: 22 }, isometrico: 1, musculos: { peito: 1, "ombro frente": .4 }, eq: [["rolo", { x: -34, y: 7.5, eixo: "x", comp: 48 }]], seq: [[0, 1, 2, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 2, 1.8, .2], [2, 1, 1.8, .2], [1, 0, 1.6, .5]],
  poses: [{ quadril: [0, 25, 0], tronco: -90, pescoco: 0, perna: { pe: [42, 0, 15], joelho: [0, 1, .2] }, braco: { ang: [160, 10], cot: 8, dobra: [-1, 0, 0] } }, { braco: { ang: [71, 96], cot: 12, dobra: [0, 1, 0] } }, { toracica: -8, escapula: [-1.5, 0] }] },
"Peitoral na polia": {
  vista: { giro: 64, alto: 10 }, musculos: { peito: 1, "ombro frente": .6 }, eq: [["polia", { de: [-8, 137, 104], torre: -8, tz: 120, alt: 190, mao: "D", razao: .8 }]], ritmo: { sobe: 2.2, cima: 2.4, desce: 1.8, baixo: .5 },
  poses: [{ quadril: [0, 91.5, 0], giro: 2, perna: { pe: [0, 0, 12] }, bracoD: { mao: [0, 137, 80.5], cotovelo: [-.4, -1, 0] }, bracoE: { ang: [4, 60], cot: 14 } }, { giro: -17, torce: -2, bracoD: { mao: [-3, 137, 79.4] } }, { giro: -36, torce: -4, bracoD: { mao: [-6, 137, 76] } }] },
"Anjo na parede": {  vista: { giro: 80, alto: 7 }, musculos: { trapezio: 1, ombro: .8, serratil: .8 }, eq: [["parede", { x: -14, larg: 66, alt: 210 }]], ritmo: { sobe: 2.2, cima: .5, desce: 2.4, baixo: .4 },
  poses: [{ quadril: [-3, 88, 0], tronco: 0, perna: { pe: [20, 0, 12] }, braco: { ang: [58, 100], cot: 112, dobra: [0, 1, 0] } }, { braco: { ang: [142, 98], cot: 36 } }] },
"Deslize na parede com elástico": {
  vista: { giro: -52, alto: 10 }, musculos: { serratil: 1, trapezio: .8, "ombro atras": .5 }, eq: [["parede", { x: 34, frente: -1, larg: 52, alt: 214 }], ["tubo", { a: "maoE", b: "maoD", r: 1, cor: "musculo", cam: -30 }]], ritmo: { sobe: 2.4, cima: .5, desce: 2.2, baixo: .4 },
  poses: [{ quadril: [-2, 91, 0], tronco: 5, perna: { pe: [-6, 0, 12] }, braco: { mao: [29, 151, 16], cotovelo: [.8, -1, .1] } }, { braco: { mao: [29, 158, 22], cotovelo: [.75, -1, .3] } }, { tronco: 6, escapula: [2, 0], braco: { mao: [29, 177, 26], cotovelo: [.6, -1, .6] } }, { tronco: 8, escapula: [5, 0], braco: { mao: [29, 197, 27], cotovelo: [.6, -1, .5] } }] },
"Retração cervical": {
  vista: { giro: 14, alto: 6 }, semChao: 1, quadro: [-29, -141, 33, -84], quadroMini: [-24, -139, 24, -94], musculos: { trapezio: .5 }, eq: [["tubo", { a: "nuca", b: "cranio", r: 3.6, cor: "musculo", cam: .3 }]], ritmo: { sobe: 1.4, cima: 2.4, desce: 1.4, baixo: .6 },
  poses: [{ quadril: [0, 56, 0], tronco: 1, toracica: 6, pescoco: 22, cabeca: -26, queixo: 2, perna: { pe: [44, 0, 12] }, braco: { mao: [30, 66, 14], cotovelo: [-.6, -1, .3] } }, { toracica: 0, pescoco: -2, cabeca: 3, queixo: -2.5 }] },
"Nuca na parede": {  vista: { giro: 8, alto: 6 }, semChao: 1, quadro: [-32, -178, 32, -116], quadroMini: [-26, -177, 24, -127], musculos: { trapezio: .5 }, eq: [["parede", { x: -14, larg: 40 }], ["caixa", { c: [-10.6, 157.5], h: [3.4, 9, 9], cor: "tenis", cam: -20 }], ["tubo", { a: "nuca", b: "cranio", r: 3.6, cor: "musculo", cam: .3 }]], ritmo: { sobe: 1.2, cima: 2.4, desce: 1.2, baixo: .6 },
  poses: [{ quadril: [-3, 90, 0], perna: { pe: [14, 0, 12] }, pescoco: 8, cabeca: -8, queixo: 2.2, braco: { ang: [4, 40], cot: 12 } }, { pescoco: 0, cabeca: 1, queixo: -.6 }] },
"Retração cervical deitado": {
  vista: { giro: 8, alto: 11 }, musculos: { trapezio: .6 }, quadro: [-92, -48, -16, 14], quadroMini: [-88, -40, -36, 10], eq: [["colchonete", { x: -10, comp: 92 }], ["caixa", { c: [-65, 2], h: [13, 2, 16], cor: "tenis" }], ["tubo", { a: "nuca", b: "cranio", r: 3.6, cor: "musculo", cam: .3 }]], ritmo: { sobe: 1.4, cima: 2.4, desce: 1.4, baixo: .6 },
  poses: [{ quadril: [0, 11, 0], tronco: -90, pescoco: 0, cabeca: -20, queixo: 4, perna: { pe: [46, 0, 12], joelho: [0, 1, .2] }, braco: { ang: [85, 22], cot: 4 } }, { cabeca: 8, queixo: -.5 }] },
"Flexão no banco com avanço das escápulas": {
  vista: { giro: 22, alto: 10 }, musculos: { serratil: 1, peito: .8, triceps: .5 }, eq: [["almofada", { c: [54, 42, 0], h: [14, 3.4, 44], cam: -20 }], ["tubo", { a: [54, 40, 34], b: [54, 2, 34], cam: -20 }], ["tubo", { a: [54, 40, -34], b: [54, 2, -34], cam: -30 }]], isometrico: 1, seq: [[0, 1, 1.4, .1], [1, 2, .8, 1], [2, 1, .7, 0], [1, 0, 1.9, .35]],
  poses: [{ raiz: { em: "tornozelo", p: [-70, 16] }, perna: { ang: [-69, 0], joe: 0, sola: -65 }, tronco: 69, escapula: [-3, 0], braco: { mao: [52, 49, 22], plana: [1, 0, 0], cotovelo: [-1, .3, .9] } }, { perna: { ang: [-50.6, 0] }, tronco: 50.6, escapula: [0, 0] }, { perna: { ang: [-46.6, 0] }, tronco: 46.6, toracica: 7, escapula: [8, 0] }] },
"Soco com elástico": {
  vista: { giro: 22, alto: 10 }, musculos: { serratil: 1, peito: .6, triceps: .5 }, eq: [["elastico", { de: [-60, 128, 24], mao: "D" }], ["tubo", { a: [-62, 0, 24], b: [-62, 196, 24], r: 2.6, cam: -40 }], ["caixa", { c: [-62, 2, 24], h: [16, 2, 16], cam: -42 }]], isometrico: 1, seq: [[0, 1, 1.4, .1], [1, 2, .8, 1], [2, 1, .7, 0], [1, 0, 1.9, .35]],
  poses: [{ quadril: [-2, 89, 0], tronco: 4, pernaD: { pe: [-24, 0, 11], abre: 14 }, pernaE: { pe: [20, 0, 11] }, bracoD: { mao: [12, 126, 25], cotovelo: [-1, -.4, .3] }, bracoE: { ang: [6, 40], cot: 14 }, escapulaD: [-4, 0], escapulaE: [0, 0] }, { bracoD: { mao: [63.5, 134, 14] }, escapulaD: [0, 0] }, { bracoD: { mao: [72.5, 134, 13] }, escapulaD: [9.5, 0] }] },
});
