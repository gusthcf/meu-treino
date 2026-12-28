// Animações: exercícios para fazer em casa. Como escrever está em GUIA.md (pasta do motor)
{
const NO_CHAO = { mao: [57, 3.8, 25], plana: [1, 0, 0], cotovelo: [-1, .3, .9] }, TAPETE = x => ["colchonete", { x, comp: 96 }];
T.anim.define({
"Flexão de braço": {
  vista: { giro: 26, alto: 11 }, musculos: { peito: 1, triceps: .7, "ombro frente": .5 }, eq: [TAPETE(0)],
  poses: [{ raiz: { em: "tornozelo", p: [-70, 18.6] }, perna: { ang: [-86.5, 0], joe: 0, sola: -78 }, tronco: 86.5, pescoco: -6, escapula: [-2, 0], braco: NO_CHAO }, { perna: { ang: [-69.5, 0], sola: -70 }, tronco: 69.5, escapula: [1, 0] }] },
"Flexão com as mãos no sofá": {
  vista: { giro: 24, alto: 10 }, musculos: { peito: 1, triceps: .7, "ombro frente": .4 }, eq: [["sofa", { x: 42 }]],
  poses: [{ raiz: { em: "tornozelo", p: [-70, 18.6] }, perna: { ang: [-69, 0], joe: 0, sola: -65 }, tronco: 69, pescoco: -6, escapula: [-2, 0], braco: { mao: [51, 47.6, 22], plana: [1, 0, 0], cotovelo: [-1, .3, .9] } }, { perna: { ang: [-51.5, 0] }, tronco: 51.5, escapula: [1, 0] }] },
"Flexão com os pés na cadeira": {
  vista: { giro: 24, alto: 11 }, musculos: { peito: 1, "ombro frente": .8, triceps: .7 }, eq: [["cadeira", { x: -76, enc: 40 }]],
  poses: [{ raiz: { em: "tornozelo", p: [-70, 63.6] }, perna: { ang: [-104.5, 0], joe: 0, sola: -92 }, tronco: 104.5, pescoco: -10, escapula: [-2, 0], braco: { ...NO_CHAO, mao: [55, 3.8, 25] } }, { perna: { ang: [-87.5, 0], sola: -80 }, tronco: 87.5, escapula: [1, 0] }] },
"Flexão fechada": {
  vista: { giro: 30, alto: 12 }, musculos: { triceps: 1, peito: .6, "ombro frente": .5 }, eq: [TAPETE(0)],
  poses: [{ raiz: { em: "tornozelo", p: [-70, 18.6] }, perna: { ang: [-85, 0], joe: 0, sola: -77 }, tronco: 85, pescoco: -6, escapula: [-1, 0], braco: { mao: [52, 3.8, 12], plana: [1, 0, -.25], cotovelo: [-1, .5, .25] } }, { perna: { ang: [-69.5, 0], sola: -70 }, tronco: 69.5, escapula: [1, 0] }] },
"Remada com mochila": {
  soLado: "D", vista: { giro: -34, alto: 10 }, musculos: { costas: 1, meio: .9, "ombro atras": .6, biceps: .6 }, eq: [["cadeira", { x: 50, vira: 1, enc: 40 }], ["mochila", { em: "maoD" }]],
  poses: [{ quadril: [-22, 82, 0], tronco: 66, pescoco: -12, escapulaD: [5, 0], escapulaE: [0, 0], pernaD: { pe: [-44, 0, 14], abre: 10 }, pernaE: { pe: [2, 0, 12] }, bracoE: { mao: [42, 48.8, 15], plana: [1, 0, 0], cotovelo: [-.3, -.2, 1] }, bracoD: { mao: [22, 47, 19], cotovelo: [-1, .2, .3] } }, { escapulaD: [-4, 0], bracoD: { mao: [-1, 74, 20], cotovelo: [-1, .8, .25] } }] },
"Pullover com mochila": {
  vista: { giro: 24, alto: 14 }, musculos: { costas: 1, peito: .5, triceps: .3 }, eq: [["colchonete", { x: -18, comp: 84 }], ["mochila", { em: "entre" }]],
  poses: [{ quadril: [0, 11, 0], tronco: -90, pescoco: 0, perna: { pe: [42, 0, 13], joelho: [.1, 1, .2] }, braco: { mao: [-96, 31, 14], plana: [-1, .3, 0], cotovelo: [0, 1, .7] } }, { braco: { mao: [-46, 69, 14], plana: [0, 1, 0], cotovelo: [.5, .2, 1] } }] },
"Desenvolvimento com mochila": {
  vista: { giro: 50, alto: 7 }, musculos: { "ombro frente": 1, ombro: .8, triceps: .6, trapezio: .4 }, eq: [["mochila", { em: "deitada" }]],
  poses: [{ quadril: [0, 91.6, 0], tronco: -2, pescoco: 3, perna: { pe: [0, 0, 14], abre: 14 }, braco: { mao: [27, 133, 19], plana: [.2, 1, 0], cotovelo: [.1, -1, .6] } }, { braco: { mao: [22, 163, 19], cotovelo: [.4, -1, 1] } }, { tronco: 1, escapula: [0, 1.5], braco: { mao: [3, 196, 19], cotovelo: [.5, -.4, 1] } }] },
"Elevação lateral com sacolas": {
  vista: { giro: 76, alto: 7 }, musculos: { ombro: 1, trapezio: .3 }, eq: [["sacolas", {}]],
  poses: [{ quadril: [-1, 92, 0], tronco: 5, pescoco: -3, escapula: [0, -1, 0], perna: { pe: [0, 0, 13], abre: 14 }, braco: { ang: [17, 78], cot: 14, dobra: [1, 0, 0] } }, { escapula: [0, -2.2, 2.2], braco: { ang: [82, 76], cot: 16 } }] },
"Crucifixo inverso com sacolas": {
  vista: { giro: -44, alto: 13 }, musculos: { "ombro atras": 1, meio: .7, trapezio: .3 }, eq: [["sacolas", {}]],
  poses: [{ quadril: [-25, 84, 0], tronco: 66, pescoco: -14, escapula: [2, 0], perna: { pe: [0, 0, 13], joelho: [1, 0, .1], abre: 8 }, braco: { ang: [8, 90], cot: -14 } }, { escapula: [-3, 0], braco: { ang: [82, 90], cot: -14 } }] },
"Rosca com mochila": {
  vista: { giro: 44, alto: 8 }, musculos: { biceps: 1, antebraco: .5 }, eq: [["mochila", { em: "maos", c: [3, -3] }]],
  poses: [{ quadril: [0, 91.5, 0], tronco: 1, toracica: -2, escapula: [-1, 0], perna: { pe: [0, 0, 13], abre: 14 }, braco: { mao: [22, 82, 8], cotovelo: [-1, -.3, .7] } }, { braco: { mao: [36, 104, 8], cotovelo: [-.6, -1, .6] } }, { tronco: 0, braco: { mao: [31, 124, 8], cotovelo: [-.3, -1, .5] } }] },
"Agachamento com mochila": {
  vista: { giro: 40, alto: 8 }, musculos: { quadriceps: 1, gluteo: .8 }, eq: [["mochila", { em: "costas" }]],
  poses: [{ quadril: [-24, 52, 0], tronco: 38, pescoco: -18, perna: { pe: [0, 0, 15], joelho: [1, .3, .4], abre: 16 }, braco: { ang: [84, 6], cot: 6 } }, { quadril: [0, 92.4, 0], tronco: 3, pescoco: 0, braco: { ang: [16, 30], cot: 14 } }] },
"Agachamento búlgaro na cadeira": {
  vista: { giro: 24, alto: 8 }, musculos: { quadriceps: 1, gluteo: .8 }, eq: [["cadeira", { x: -84, enc: 40 }], ["mochila", { em: "costas" }]],
  poses: [{ quadril: [-13, 51, 0], tronco: 18, pescoco: -10, pernaD: { pe: [22, 0, 9], joelho: [1, .3, .15] }, pernaE: { pe: [-74, 51.4, 9], ponta: true, sola: -128, abre: 0, joelho: [1, -.8, 0] }, braco: { ang: [40, 10], cot: 78, dobra: [.4, .8, -.5] } }, { quadril: [0, 87, 0], tronco: 8, pescoco: -4, pernaE: { sola: -138 }, braco: { ang: [20, 20], cot: 70 } }] },
"Cadeirinha na parede": {
  vista: { giro: 34, alto: 9 }, isometrico: 1, ritmo: { sobe: 1.8, cima: .2, desce: 1.8, baixo: .2 }, musculos: { quadriceps: 1, gluteo: .5 }, eq: [["parede", { x: -9, larg: 48, alt: 150 }]],
  poses: [{ quadril: [0, 49, 0], tronco: 0, pescoco: 0, perna: { pe: [43, 0, 13], joelho: [1, .4, .2] }, braco: { ang: [10, 60], cot: 20, dobra: [1, 0, -.1] } }, { toracica: -1.5, escapula: [0, .6] }] },
"Stiff com mochila": {
  vista: { giro: -32, alto: 9 }, musculos: { posterior: 1, gluteo: .8, lombar: .5 }, eq: [["mochila", { em: "maos" }]],
  poses: [{ quadril: [-27, 84, 0], tronco: 66, pescoco: -14, perna: { pe: [0, 0, 11], joelho: [1, 0, .1] }, braco: { reta: { x: 24 }, z: 8 } }, { quadril: [0, 92.6, 0], tronco: 0, pescoco: 0, braco: { reta: { x: 21 }, z: 8 } }] },
"Flexora com toalha no chão": {
  vista: { giro: -24, alto: 12 }, ritmo: { cima: .6 }, musculos: { posterior: 1, gluteo: .6 }, eq: [["colchonete", { x: -32, comp: 62 }], ["pano", {}]],
  poses: [{ quadril: [-6, 19, 0], tronco: -98, pescoco: 10, perna: { pe: [74, 3.2, 12], sola: 30, joelho: [.1, 1, .1] }, braco: { mao: [0, 3.4, 32], plana: [1, 0, 0], cotovelo: [-.3, .2, 1] } }, { quadril: [-6, 30, 0], tronco: -110, pescoco: 22, perna: { pe: [40, 1.9, 12], sola: 12, joelho: [.1, 1, .1] } }] },
"Ponte de glúteo com uma perna": {
  soLado: "D", vista: { giro: -27, alto: 13 }, ritmo: { cima: 1 }, musculos: { gluteo: 1, posterior: .6 }, eq: [["colchonete", { x: -8, comp: 88 }]],
  poses: [{ quadril: [0, 12.6, 0], tronco: -86, pescoco: 0, pernaD: { pe: [40, 0, 9], joelho: [.1, 1, .1] }, pernaE: { ang: [136, 2], joe: 6 }, braco: { mao: [2, 3.4, 30], plana: [1, 0, 0], cotovelo: [-.3, .2, 1] } }, { quadril: [-4, 31, 0], tronco: -111, pescoco: 23, pernaE: { ang: [112, 2], joe: 4 } }] },
"Panturrilha no degrau": {
  soLado: "D", vista: { giro: -30, alto: 8 }, ritmo: { cima: 1, baixo: 1 }, musculos: { panturrilha: 1 }, eq: [["degrau", { x: 29, y: 12, comp: 16, larg: 34 }], ["parede", { x: 58, frente: -1, larg: 44 }]],
  poses: [{ quadril: [2.5, 100.2, 0], tronco: 2, pernaD: { pe: [13, 12, 8], sola: 18, ponta: true }, pernaE: { ang: [4, 2], joe: 52, tornozelo: 20 }, bracoE: { mao: [53, 138, 18], plana: [0, 1, .1], cotovelo: [-.2, -1, .5] }, bracoD: { ang: [6, 60], cot: 14, dobra: [1, 0, -.2] } }, { pernaD: { sola: -28 }, quadril: [2.5, 109.7, 0] }] },
"Abdominal reverso no chão": {
  vista: { giro: -20, alto: 13 }, musculos: { abdomen: 1, obliquo: .4 }, eq: [["colchonete", { x: -20, comp: 80 }]],
  poses: [{ quadril: [0, 11, 0], tronco: -90, pescoco: 4, perna: { ang: [140, 0], joe: 92, tornozelo: 15 }, braco: { mao: [2, 3.4, 30], plana: [1, 0, 0], cotovelo: [-.3, .2, 1] } }, { tronco: -122, lombar: 32, perna: { ang: [234, 0], joe: 100 }, quadril: [-2.3, 20, 0] }] },
});
}
