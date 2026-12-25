// Animações: como escrever está em GUIA.md (pasta do motor)
T.anim.define({
"Supino reto com halteres": {
  vista: { giro: 20, alto: 12 }, musculos: { peito: 1, "ombro frente": .5, triceps: .6 }, eq: [["banco", { x: 6, y: 45, comp: 84, assento: 26 }], ["halteres", {}]],
  poses: [{ quadril: [0, 56, 0], tronco: -90, lombar: 6, toracica: -6, pescoco: 4, escapula: [-3, -1], perna: { pe: [40, 0, 21], joelho: [.2, 1, .3] }, braco: { mao: [-37, 74, 42], cotovelo: [.5, -1, .7] } },
    { braco: { mao: [-47, 117, 20] } }] },
"Remada com o peito apoiado": {
  vista: { giro: -30, alto: 10 }, musculos: { costas: 1, meio: 1, "ombro atras": .6, biceps: .6 }, eq: [["assento", { x: 0, y: 47, comp: 34 }], ["apoioPeito", { x: 14, y: 68, ang: 86, comp: 44, desce: 0 }], ["tubo", { a: [25, 92], b: [90, 92], r: 2.6, cam: -8 }], ["alavanca", { de: [66, 10], z: 38 }], ["pilha", { x: 94, alt: 134, razao: .8 }]],
  poses: [{ quadril: [0, 57, 0], tronco: 5, pescoco: -4, escapula: [6, 0], perna: { pe: [33, 0, 17] }, braco: { mao: [70, 96, 21], cotovelo: [-.4, -1, .4] } }, { toracica: -5, pescoco: 0, escapula: [-4, 0], braco: { mao: [24, 96, 24], cotovelo: [-1, -.5, .4] } }] },
"Puxada na frente, pegada neutra": {
  vista: { giro: -132, alto: 10 }, musculos: { costas: 1, meio: .5, biceps: .6, "ombro atras": .35 }, eq: [["assento", { x: 4, y: 47, comp: 34, rolos: [31, 66] }], ["polia", { de: [27, 214, 0], torre: 66, alt: 220, pega: "triangulo" }]],
  poses: [{ quadril: [0, 57, 0], tronco: -6, pescoco: -6, perna: { pe: [33.5, 0, 15] }, braco: { mao: [21, 167.3, 9], cotovelo: [.6, -.4, 1] } },
    { tronco: -13, toracica: -7, escapula: [-3, -4], braco: { mao: [9, 102, 10], cotovelo: [-.5, -1, .7] } }] },
"Elevação lateral com halteres": {
  vista: { giro: 82, alto: 7 }, musculos: { ombro: 1, trapezio: .3 }, eq: [["halteres", { eixo: [1, 0, 0] }]],
  poses: [{ quadril: [-1, 92, 0], tronco: 5, pescoco: -3, escapula: [0, -1, 0], perna: { pe: [0, 0, 13], abre: 14 }, braco: { ang: [13, 72], cot: 18, dobra: [1, 0, 0] } }, { escapula: [0, -2.2, 2.2], braco: { ang: [82, 74], cot: 18 } }] },
"Supino máquina": {
  vista: { giro: 42, alto: 10 }, musculos: { peito: 1, "ombro frente": .5, triceps: .6 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 82, enc: 74 }], ["alavanca", { de: [33, 10], z: 38 }], ["pilha", { x: -56, alt: 140, razao: .7 }]],
  poses: [{ quadril: [0, 57, 0], tronco: -8, escapula: [-3, -1], perna: { pe: [44, 0, 17] }, braco: { mao: [13, 95, 34], cotovelo: [-1, -.7, .9] } }, { escapula: [0, -1], braco: { mao: [52.5, 95, 24] } }] },
"Supino reto com barra": {
  vista: { giro: 50, alto: 12 }, musculos: { peito: 1, "ombro frente": .5, triceps: .6 }, eq: [["banco", { x: 6, y: 45, comp: 84, assento: 26 }], ["suporte", {}], ["barra", { raio: 17 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -90, lombar: 6, toracica: -6, pescoco: 4, escapula: [-3, -1], perna: { pe: [40, 0, 21], joelho: [.2, 1, .3] }, braco: { mao: [-30, 69.8, 40], cotovelo: [.6, -1, .5] } }, { braco: { mao: [-47, 113, 40] } }] },
"Remada baixa com triângulo": {
  vista: { giro: -24, alto: 11 }, musculos: { costas: 1, meio: .9, biceps: .6, "ombro atras": .5 }, eq: [["caixa", { c: [0, 25], h: [30, 3.5, 15], cor: "estofado" }], ["caixa", { c: [0, 11], h: [3, 11, 10], cam: -8 }], ["caixa", { c: [87, 31], h: [2.4, 17, 22], ang: -18, cam: -30 }], ["polia", { de: [112, 60, 0], torre: 124, alt: 124, pega: "triangulo" }], ["tubo", { a: [2, 6], b: [112, 6], r: 3, cam: -20 }], ["tubo", { a: [86, 6], b: [89, 24], r: 2.6, cam: -32 }]],
  poses: [{ quadril: [0, 39, 0], tronco: 7, pescoco: -4, escapula: [6, 0], perna: { pe: [82, 28, 11], sola: 72, joelho: [.1, 1, .2] }, braco: { mao: [70, 68, 7], cotovelo: [-.3, -1, .4] } }, { tronco: -2, toracica: -4, pescoco: 2, escapula: [-4, 0], braco: { mao: [18, 64, 8], cotovelo: [-1, -.4, .25] } }] },
"Cavalinho com apoio": {
  vista: { giro: -26, alto: 10 }, musculos: { costas: 1, meio: 1, "ombro atras": .6, biceps: .6 }, eq: [["apoioPeito", { x: 5, y: 80, ang: 45, comp: 46, desce: 0 }], ["cavalinho", { pivo: [-72, 14], ponta: 131, piso: [-46, 6] }]],
  poses: [{ quadril: [-10, 84, 0], tronco: 45, toracica: 4, pescoco: -14, escapula: [5, 0], perna: { pe: [-48, 6, 13] }, braco: { mao: [31, 52.5, 21], cotovelo: [-1, .3, .4] } }, { toracica: -4, escapula: [-4, 0], braco: { mao: [15, 81, 22], cotovelo: [-1, .6, .4] } }] },
"Barra fixa assistida": {
  vista: { giro: -52, alto: 8 }, musculos: { costas: 1, biceps: .6, meio: .5 }, eq: [["assistida", {}]],
  poses: [{ quadril: [-3, 80.5, 0], tronco: 2, perna: { ang: [2, 0], joe: 92, tornozelo: 30 }, braco: { mao: [0, 192, 26], cotovelo: [.3, -1, .8] } }, { quadril: [-9.5, 140, 0], tronco: -8, pescoco: -2, escapula: [-3, -4], braco: { cotovelo: [-.3, -1, .7] } }] },
"Puxada unilateral na polia": {
  soLado: "D", vista: { giro: -46, alto: 10 }, musculos: { costas: 1, biceps: .6, "ombro atras": .35 }, eq: [["assento", { x: 4, y: 47, comp: 34, rolos: [31, 66] }], ["polia", { de: [27, 214, 14], torre: 66, alt: 220, pega: "alca", mao: "D" }]],
  poses: [{ quadril: [0, 57, 0], tronco: -4, pescoco: -4, escapulaD: [0, 0], escapulaE: [0, 0], perna: { pe: [33.5, 0, 15] }, bracoE: { mao: [13, 68, 17], cotovelo: [-1, -.4, .7] }, bracoD: { mao: [19, 169.5, 15], cotovelo: [.35, -.6, 1] } }, { tronco: -9, toracica: -5, escapulaD: [-3, -5], bracoD: { mao: [17, 98, 25], cotovelo: [-.5, -1, .6] } }] },
"Crossover na polia": {
  vista: { giro: 78, alto: 12 }, musculos: { peito: 1, "ombro frente": .5 }, eq: [["polia", { de: [-2, 174, 92], torre: -2, tz: 106, alt: 184, soGrande: 1, mao: "D" }], ["polia", { de: [-2, 174, -92], torre: -2, tz: -106, alt: 184, soGrande: 1, mao: "E" }]],
  poses: [{ quadril: [0, 87, 0], tronco: 12, pescoco: -8, pernaD: { pe: [26, 0, 14] }, pernaE: { pe: [-22, 0, 14], sola: -20, ponta: true }, braco: { ang: [86, 98], cot: 24, dobra: [1, 0, 0] } }, { braco: { ang: [72, 9], cot: 11, dobra: [0, 0, -1] } }] },
"Voador": {
  vista: { giro: 30, alto: 13 }, musculos: { peito: 1, "ombro frente": .4 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 88, enc: 74 }], ["voador", { eixo: [-4, 160], z: 14, poste: -36 }]],
  poses: [{ quadril: [0, 57, 0], tronco: -3, perna: { pe: [44, 0, 17] }, braco: { ang: [82, 94], cot: 24, dobra: [1, 0, 0] } }, { braco: { ang: [82, 2], cot: 24, dobra: [0, 0, -1] } }] },
"Crucifixo com halteres": {
  vista: { giro: 50, alto: 11 }, musculos: { peito: 1, "ombro frente": .5 }, eq: [["banco", { x: 6, y: 45, comp: 84, assento: 26 }], ["halteres", { eixo: [1, 0, 0] }]],
  poses: [{ quadril: [0, 56, 0], tronco: -90, lombar: 6, toracica: -6, pescoco: 4, escapula: [-3, -1], perna: { pe: [40, 0, 21], joelho: [.2, 1, .3] }, braco: { ang: [90, 90], cot: 24 } }, { braco: { ang: [168, 90], cot: 24 } }] },
"Desenvolvimento sentado com halteres": {
  vista: { giro: 48, alto: 9 }, musculos: { ombro: 1, "ombro frente": .9, triceps: .5, trapezio: .3 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 84, enc: 62 }], ["halteres", { eixo: [0, 0, 1] }]],
  poses: [{ quadril: [0, 57, 0], tronco: -7, pescoco: 3, perna: { pe: [44, 0, 18], joelho: [1, .6, .3] }, braco: { mao: [-1, 121, 33], cotovelo: [.35, -1, .25] } }, { braco: { mao: [-4, 164, 20], cotovelo: [.3, -.5, 1] } }] },
"Elevação lateral na polia": {
  soLado: "D", quadroMini: [-82, -174, 48, -44], vista: { giro: 76, alto: 7 }, musculos: { ombro: 1, trapezio: .3 }, eq: [["polia", { de: [16, 16, -58], torre: 16, tz: -72, alt: 150, mao: "D" }]],
  poses: [{ quadril: [0, 92, 0], tronco: 2, escapulaD: [0, -1, 0], perna: { pe: [0, 0, 13], abre: 14 }, bracoE: { ang: [9, 70], cot: 16, dobra: [1, 0, -.3] }, bracoD: { ang: [19, 26], cot: 14, dobra: [.4, 0, -1] } }, { escapulaD: [0, -2.2, 2.2], bracoD: { ang: [82, 78], cot: 16, dobra: [1, 0, -.2] } }] },
"Elevação lateral na máquina": {
  vista: { giro: 32, alto: 11 }, musculos: { ombro: 1, trapezio: .3 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 88, enc: 50 }], ["lateral", {}]],
  poses: [{ quadril: [0, 57, 0], tronco: -3, escapula: [0, -1, 0], perna: { pe: [44, 0, 17] }, braco: { ang: [15, 88], cot: 80, dobra: [1, 0, 0] } }, { escapula: [0, -2.4, 2.4], braco: { ang: [82, 86], cot: 80 } }] },
"Crucifixo inverso com halteres": {
  quadro: [-80, -115, 89, 26], vista: { giro: -52, alto: 18 }, musculos: { "ombro atras": 1, meio: .7, trapezio: .3 }, eq: [["apoioPeito", { x: -14, y: 55.6, ang: 30, comp: 50 }], ["halteres", { eixo: [1, 0, 0] }]],
  poses: [{ quadril: [-20, 66, 0], tronco: 60, pescoco: 2, escapula: [2, 0], perna: { pe: [-76, 0, 14], ponta: true, sola: -35 }, braco: { ang: [6, 90], cot: -14 } }, { escapula: [-3, 0], braco: { ang: [86, 88], cot: -14 } }] },
"Voador inverso": {
  vista: { giro: -52, alto: 13 }, musculos: { "ombro atras": 1, meio: .7, trapezio: .3 }, eq: [["assento", { x: 0, y: 47, comp: 34 }], ["apoioPeito", { x: 12, y: 64, ang: 88, comp: 44, desce: 0 }], ["voador", { eixo: [2, 160], z: 14, poste: 46 }]],
  poses: [{ quadril: [0, 57, 0], tronco: 2, escapula: [2, 0], perna: { pe: [33, 0, 21] }, braco: { ang: [84, 4], cot: 12, dobra: [0, 0, -1] } }, { escapula: [-4, 0], braco: { ang: [84, 92], dobra: [1, 0, 0] } }] },
"Face pull": {
  vista: { giro: -48, alto: 10 }, musculos: { "ombro atras": 1, meio: .7, trapezio: .5 }, eq: [["polia", { de: [92, 158, 0], torre: 106, alt: 178, pega: "corda", no: -1 }]],
  poses: [{ quadril: [-4, 91, 0], tronco: -2, escapula: [4, 0], perna: { pe: [-2, 0, 14], abre: 12 }, braco: { mao: [58, 150, 6], cotovelo: [-.2, -.6, 1] } }, { escapula: [-4, 0], braco: { mao: [7, 160, 27], cotovelo: [-.3, .1, 1] } }] },
});
