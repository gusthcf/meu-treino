// Animações: como escrever está em GUIA.md (pasta do motor)
{
// Poltrona do leg press: encosto, assento, pés e pegadores
const poltrona = [["banco", { x: -10, y: 21, encosto: 36, comp: 74, assento: 24, sobe: 14, pes: 0 }],
  ["tubo", { a: [-4, 12], b: [-4, 3], r: 2.6, cam: -8 }], ["tubo", { a: [-46, 40], b: [-46, 3], r: 2.6, cam: -8 }], ["tubo", { a: [-58, 3], b: [34, 3], r: 2.8, cam: -9 }],
  ["tubo", { a: [-46, 3, -20], b: [-46, 3, 20], r: 2.6, cam: -9 }],
  ["tubo", { a: [-4, 25, 27], b: [9, 31, 27], r: 1.7, cam: 2 }], ["tubo", { a: [2, 28, 27], b: [2, 14, 20], r: 1.7, cam: 1 }], ["tubo", { a: [2, 14, 20], b: [2, 3, 0], r: 1.7 }], ["tubo", { a: [2, 14, -20], b: [2, 3, 0], r: 1.7 }], ["tubo", { a: [2, 28, -27], b: [2, 14, -20], r: 1.7 }], ["tubo", { a: [-4, 25, -27], b: [9, 31, -27], r: 1.7, cam: -8 }],
  ["tubo", { a: [22, 14, -24], b: [22, 14, 24], r: 2.4, cam: -21 }], ["tubo", { a: [22, 14], b: [22, 3], r: 2.6, cam: -22 }], ["tubo", { a: [109.7, 101.7, -24], b: [109.7, 101.7, 24], r: 2.4, cam: -21 }]];
T.anim.define({
"Agachamento hack": {
  vista: "lado", musculos: { quadriceps: 1, gluteo: .5, adutor: .4 }, eq: [["hack", { placaPe: { p: [54, 18], ang: 26 } }], ["tubo", { a: [22.7, 33.7, -17], b: [22.7, 33.7, 17], r: 2.6, cam: -40 }]],
  poses: [{ quadril: [27, 64, 0], tronco: -34, pescoco: 12, perna: { pe: [54, 18, 16], sola: 26, joelho: [1, .8, .3] }, braco: { presa: [22, -11, 22], cotovelo: [.1, -1, .7] } }, { quadril: [5, 95.5, 0] }] },
"Leg press 45°": {
  vista: { giro: -16, alto: 9 }, quadroMini: [-70, -126, 104, 2], musculos: { quadriceps: 1, gluteo: .6 }, eq: [...poltrona, ["legpress", { base: [22, 14], comp: 124 }]],
  poses: [{ quadril: [0, 32, 0], tronco: -54, pescoco: 14, perna: { pe: [40, 72, 14], sola: 135, joelho: [-.3, 1, .35] }, braco: { mao: [2, 28, 27], cotovelo: [-1, -.3, .5] } }, { perna: { pe: [63.5, 95.5, 14] } }] },
"Agachamento no Smith": {
  vista: { giro: 58, alto: 8 }, musculos: { quadriceps: 1, gluteo: .6 }, eq: [["smith", { em: "ombros" }], ["caixa", { c: [-1, 92, 62], h: [8, 2, 4], cam: 1 }], ["caixa", { c: [-1, 92, -62], h: [8, 2, 4], cam: -29 }]],
  poses: [{ quadril: [-17, 55, 0], tronco: 23, pescoco: -14, perna: { pe: [17, 0, 17], joelho: [1, .3, .4], abre: 16 }, braco: { presa: [-8.2, 0, 41], cotovelo: [-.1, -1, .2] } }, { quadril: [0, 90.5, 0], tronco: 4, pescoco: 0 }] },
"Stiff com barra": {
  vista: { giro: -30, alto: 9 }, musculos: { posterior: 1, gluteo: .8, lombar: .5 }, ordem: { pernaE: 12.5, tronco: 4, cabeca: 4 }, eq: [["barra", { raio: 15 }]],
  poses: [{ quadril: [-27, 84, 0], tronco: 68, pescoco: -14, perna: { pe: [0, 0, 10], joelho: [1, 0, .1] }, braco: { reta: { x: 11 }, z: 21 } },
    { quadril: [0, 92.6, 0], tronco: 0, pescoco: 0, braco: { reta: { x: 11 } } }] },
"Stiff com halteres": {
  vista: { giro: -30, alto: 9 }, musculos: { posterior: 1, gluteo: .8, lombar: .5 }, eq: [["halteres", {}]],
  poses: [{ quadril: [-27, 84, 0], tronco: 68, pescoco: -14, perna: { pe: [0, 0, 10], joelho: [1, 0, .1] }, braco: { reta: { x: 17 }, z: 21 } },
    { quadril: [0, 92.6, 0], tronco: 0, pescoco: 0, braco: { reta: { x: 17 } } }] },
"Pull-through na polia": {
  vista: { giro: -15, alto: 9 }, musculos: { gluteo: 1, posterior: .9, lombar: .4 }, eq: [["polia", { de: [-84, 16, 0], torre: -102, alt: 170, pega: "corda", no: -1 }], ["tubo", { a: [-84, 16, 0], b: "maoE", r: .6, cam: -2, cor: "cabo" }]], quadroMini: [-110, -167, 42, 5],
  poses: [{ quadril: [-27, 83, 0], tronco: 64, pescoco: -14, perna: { pe: [0, 0, 29], abre: 24, joelho: [1, 0, .7] }, braco: { mao: [-12, 57, 3.5], cotovelo: [1, -.2, .3] } },
    { quadril: [0, 90.5, 0], tronco: 0, pescoco: 0, braco: { mao: [17, 80.5, 4], cotovelo: [-.3, -.2, 1] } }] },
"Cadeira extensora": {
  vista: "lado", quadroMini: [-64, -138, 96, 3], ritmo: { cima: 1 }, musculos: { quadriceps: 1 },
  eq: [["assento", { x: 13.5, y: 52, comp: 39, encosto: 78 }], ["rolinho", { em: "canela", eixo: "joelho", base: [20, 45] }], ["pilha", { x: -52, alt: 130, segue: "tornozeloD", razao: .45 }], ["tubo", { a: [5, 55, 24], b: [23, 55, 24], r: 1.7, cam: 2 }], ["tubo", { a: [14, 55, 24], b: [14, 47, 15], r: 1.7, cam: 1 }]],
  poses: [{ quadril: [0, 63, 0], tronco: -12, pescoco: 8, perna: { ang: [88, 5], joe: 98, tornozelo: 5 }, braco: { mao: [14, 55, 24], cotovelo: [-1, -.2, .3] } }, { perna: { joe: 5 } }] },
"Cadeira abdutora": {
  vista: { giro: 44, alto: 17 }, ritmo: { cima: 1 }, musculos: { "gluteo medio": 1, gluteo: .4 }, eq: [["assento", { x: 8, y: 47, comp: 34, encosto: 88, enc: 60 }], ["abdutora", {}], ["pilha", { x: -52, alt: 130, segue: "joelhoD", razao: .8 }], ["tubo", { a: [2, 52, 25], b: [20, 52, 25], r: 1.7, cam: 2 }], ["tubo", { a: [2, 52, -25], b: [20, 52, -25], r: 1.7, cam: -9 }], ["tubo", { a: [11, 52, 25], b: [11, 43, 14], r: 1.7, cam: 1 }], ["tubo", { a: [11, 52, -25], b: [11, 43, -14], r: 1.7, cam: -10 }]],
  poses: [{ quadril: [0, 57, 0], tronco: -8, pescoco: 4, perna: { ang: [84, 4], joe: 84 }, braco: { mao: [11, 52, 25], cotovelo: [-1, -.2, .4] } }, { perna: { ang: [84, 40], joe: 84 } }] },
"Abdução na polia": {
  soLado: "D", vista: { giro: -48, alto: 8 }, ritmo: { cima: .6 }, musculos: { "gluteo medio": 1, gluteo: .4 }, eq: [["polia", { de: [10, 14, -62], torre: 10, tz: -74, alt: 160, ponto: "tornozeloD", pega: "tornozelo" }], ["tubo", { a: [10, 112, -70], b: [10, 112, -52], r: 1.5 }]],
  poses: [{ quadril: [0, 92, -2], tronco: 1, dobra: 0, pernaE: { pe: [0, 0, -9], abre: 8 }, pernaD: { ang: [9, 42], joe: 6 }, bracoE: { mao: [10, 112, 57], cotovelo: [-.5, -1, -.3] }, bracoD: { ang: [14, 84], cot: 16, dobra: [1, 0, -.2] } }, { quadril: [0, 92, -4], bacia: [0, -5], pernaD: { ang: [35, 88], joe: 5 }, bracoD: { ang: [32, 84], cot: 18 } }] },
"Abdução deitada de lado": {
  soLado: "D", vista: { giro: -52, alto: 26 }, ritmo: { cima: .6 }, musculos: { "gluteo medio": 1, gluteo: .4 }, eq: [["colchonete", { x: 6, comp: 40, larg: 96 }]],
  poses: [{ quadril: [0, 17, 0], rola: -88, tomba: -12, tronco: 0, pernaD: { ang: [4, 60], joe: 3 }, pernaE: { ang: [26, -11], joe: 34 }, bracoE: { mao: [20, 5, 96], plana: [.35, 0, 1], cotovelo: [1, 0, 0] }, bracoD: { mao: [30, 4, -34], plana: [.5, 0, -1], cotovelo: [.4, 1, .3] } }, { pernaD: { ang: [38, 90], joe: 3 } }] },
"Ponte de glúteo no solo": {
  vista: { giro: -27, alto: 14 }, ritmo: { cima: 1 }, musculos: { gluteo: 1, posterior: .5 }, eq: [["colchonete", { x: -8, comp: 88 }]],
  poses: [{ quadril: [0, 12.6, 0], tronco: -86, pescoco: 0, perna: { pe: [42, 0, 13], joelho: [.1, 1, .2] }, braco: { mao: [2, 3.4, 30], plana: [1, 0, 0], cotovelo: [-.3, .2, 1] } }, { quadril: [-4, 32, 0], tronco: -112, pescoco: 24 }] },
"Agachamento sem peso": {
  vista: { giro: 36, alto: 8 }, musculos: { quadriceps: 1, gluteo: .8 }, eq: [],
  poses: [{ quadril: [-25, 52, 0], tronco: 36, pescoco: -16, perna: { pe: [0, 0, 15], joelho: [1, .3, .4], abre: 16 }, braco: { ang: [84, 6], cot: 6 } }, { quadril: [0, 92.4, 0], tronco: 2, pescoco: 0, braco: { ang: [16, 30], cot: 14 } }] },
"Agachamento búlgaro": {
  vista: { giro: 22, alto: 8 }, musculos: { quadriceps: 1, gluteo: .8 },
  eq: [["halteres", { eixo: [1, 0, 0] }], ["caixa", { c: [-83, 40, 0], h: [15, 4, 34], cor: "estofado", cam: -30 }], ["tubo", { a: [-83, 32, 24], b: [-83, 3, 24], r: 2.4, cam: -32 }], ["tubo", { a: [-83, 32, -24], b: [-83, 3, -24], r: 2.4, cam: -34 }], ["tubo", { a: [-97, 3, 24], b: [-69, 3, 24], r: 2.4, cam: -32 }], ["tubo", { a: [-97, 3, -24], b: [-69, 3, -24], r: 2.4, cam: -34 }]],
  poses: [{ quadril: [-13, 51, 0], tronco: 18, pescoco: -10, pernaD: { pe: [22, 0, 9], joelho: [1, .3, .15] }, pernaE: { pe: [-74, 50.4, 9], ponta: true, sola: -128, abre: 0, joelho: [1, -.8, 0] }, braco: { ang: [11, 84], cot: 5 } },
    { quadril: [0, 87, 0], tronco: 8, pescoco: -4, pernaE: { sola: -138 }, braco: { ang: [11, 84], cot: 5 } }] },
"Passada com halteres": {
  vista: { giro: 22, alto: 8 }, ritmo: { sobe: 1.9, desce: 2.4 }, musculos: { quadriceps: 1, gluteo: .8 }, eq: [["halteres", { eixo: [1, 0, 0] }]],
  poses: [{ quadril: [43, 51, 0], tronco: 7, pescoco: -4, pernaD: { pe: [94, 0, 10], ponta: true, sola: 0, joelho: [1, .3, .15] }, pernaE: { pe: [13, 0, 10], ponta: true, sola: -70, joelho: [1, .2, 0] }, braco: { ang: [2, 60], cot: 6 } },
    { quadril: [39.5, 62.5, 0], tronco: 6.5, pernaE: { sola: -52 } },
    { quadril: [33.2, 72.8, 0], tronco: 5.4, pernaD: { pe: [92, .8, 10], sola: 2 }, pernaE: { sola: -34 } },
    { quadril: [23.4, 81.2, 0], tronco: 4, pernaD: { pe: [75, 7, 10], sola: 5 }, pernaE: { sola: -12 } },
    { quadril: [11.6, 88, 0], tronco: 2, pernaD: { pe: [45, 9.5, 10], sola: -3 }, pernaE: { sola: -3 } },
    { quadril: [0, 92.6, 0], tronco: 0, pescoco: 0, pernaD: { pe: [13, 0, 10], sola: 0 } }] },
"Cadeira flexora": {
  vista: { giro: -20, alto: 3 }, quadroMini: [-74, -139, 96, 3], ritmo: { cima: 1 }, musculos: { posterior: 1 },
  eq: [["assento", { x: 13.5, y: 52, comp: 39, encosto: 72 }], ["rolinho", { em: "calcanhar", eixo: "joelho", base: [20, 45] }], ["almofada", { c: [31, 75], h: [7, 3.8, 21], cam: 16 }], ["tubo", { a: [33, 77, 21], b: [43, 65, 21], r: 2, cam: 6 }], ["tubo", { a: [-4, 54, 24], b: [14, 54, 24], r: 1.7, cam: 2 }], ["tubo", { a: [5, 54, 24], b: [5, 47, 15], r: 1.7, cam: 1 }], ["pilha", { x: -56, alt: 130, segue: "tornozeloD", razao: .45 }]],
  poses: [{ quadril: [0, 63, 0], tronco: -16, pescoco: 8, perna: { ang: [89, 5], joe: 8, tornozelo: 0 }, braco: { mao: [5, 54, 24], cotovelo: [-1, -.2, .3] } }, { perna: { joe: 105 } }] },
"Mesa flexora": {
  vista: { giro: -18, alto: 12 }, musculos: { posterior: 1 },
  eq: [["banco", { x: 0, y: 55, encosto: 0, comp: 38, assento: 58 }], ["rolinho", { em: "calcanhar", eixo: "joelho" }], ["tubo", { a: [71, 29, 19], b: [71, 47, 19], r: 1.8, cam: -4 }], ["tubo", { a: [71, 47, 19], b: [48, 49, 12], r: 1.8, cam: -5 }], ["tubo", { a: [71, 29, -19], b: [71, 47, -19], r: 1.8, cam: -14 }], ["tubo", { a: [71, 47, -19], b: [48, 49, -12], r: 1.8, cam: -14 }], ["pilha", { x: 38, z: -58, alt: 124, segue: "tornozeloD", razao: .35 }]],
  poses: [{ quadril: [0, 66, 0], tronco: 90, pescoco: -12, perna: { ang: [-90, 4], joe: 6, tornozelo: 10 }, braco: { mao: [71, 38, 19], cotovelo: [-.6, -.3, 1] } }, { perna: { joe: 115 } }] },
"Flexora em pé": {
  vista: { giro: -26, alto: 9 }, musculos: { posterior: 1 },
  eq: [["degrau", { x: 4, y: 6, comp: 26, larg: 24 }], ["almofada", { c: [15.8, 66, 10], h: [3.2, 11, 9], cam: -6 }], ["tubo", { a: [16, 66, 10], b: [44, 66, 0], r: 2.4, cam: -10 }], ["tubo", { a: [44, 3], b: [44, 122], r: 3, cam: -20 }],
    ["tubo", { a: [44, 120, -24], b: [44, 120, 24], r: 1.8, cam: -4 }], ["flexoraPe", { coluna: 44 }], ["pilha", { x: 64, alt: 150, segue: "tornozeloD", razao: .5 }]],
  poses: [{ quadril: [0, 98, 0], tronco: 4, pescoco: -3, pernaE: { pe: [0, 6, 10] }, pernaD: { ang: [0, 0], joe: 36, tornozelo: 2 }, braco: { mao: [44, 120, 20], cotovelo: [-.5, -1, .6] } }, { pernaD: { ang: [0, 0], joe: 108 } }] },
"Panturrilha em pé": {
  vista: { giro: -28, alto: 8 }, ritmo: { cima: 1, baixo: 1 }, musculos: { panturrilha: 1 },
  eq: [["degrau", { x: 29, y: 12, comp: 16 }], ["almofada", { segue: "ombroD", c: [0, 10, 17], h: [10, 3.4, 6], cam: 3 }], ["almofada", { segue: "ombroE", c: [0, 10, -17], h: [10, 3.4, 6], cam: -2 }],
    ["caixa", { segue: "ombroD", c: [34, 12, 17], h: [24, 2.2, 2.2], cam: 2 }], ["caixa", { segue: "ombroE", c: [34, 12, -17], h: [24, 2.2, 2.2], cam: -4 }], ["tubo", { segue: "ombroD", a: [18, 6, 24], b: [33, 6, 24], r: 1.35 }], ["tubo", { segue: "ombroE", a: [18, 6, -24], b: [33, 6, -24], r: 1.35 }], ["tubo", { segue: "ombroD", a: [33, 6, 24], b: [33, 12, 17], r: 1.35 }], ["tubo", { segue: "ombroE", a: [33, 6, -24], b: [33, 12, -17], r: 1.35 }], ["pilha", { x: 58, alt: 196, segue: "ombroD", razao: 1 }]],
  poses: [{ quadril: [2.5, 100.2, 0], perna: { pe: [13, 12, 11], sola: 18, ponta: true }, braco: { presa: [16, 8, 20], cotovelo: [.2, -1, .5] } }, { perna: { sola: -28 }, quadril: [2.5, 109.7, 0] }] },
"Panturrilha no leg press": (() => {
  const g = Math.SQRT1_2, D = 83.8, em = (d, e) => [d * g - e * g, 32 + d * g + e * g], bola = f => { const a = f * Math.PI / 180; return [D + 13 * Math.sin(a) + 8 * Math.cos(a), 13 * Math.cos(a) - 8 * Math.sin(a)]; };
  const p0 = bola(-18), p1 = bola(32), o = (d, e) => [d * g - e * g, d * g + e * g], q = o(3.4, 20), v = o(11, -8);
  return { vista: { giro: 6, alto: 5 }, quadroMini: [-70, -150, 104, 0], ritmo: { cima: .8, baixo: .8 }, musculos: { panturrilha: 1 },
    eq: [...poltrona.slice(0, -3), ["tubo", { a: [22, 30, -24], b: [22, 30, 24], r: 2.4 }], ["tubo", { a: [22, 30], b: [22, 3], r: 2.6 }], ["tubo", { a: [104, 112, -24], b: [104, 112, 24], r: 2.4 }], ["legpress", { base: [22, 30], comp: 116, ponta: [1.4, 20] }]],
    poses: [{ quadril: [0, 32, 0], tronco: -54, pescoco: 14, perna: { pe: [...em(p0[0], -9), 10], ponta: true, sola: 153, joelho: [-.3, 1, .1] }, braco: { mao: [2, 28, 27], cotovelo: [-1, -.3, .5] } }, { perna: { pe: [...em(p1[0], -9), 10], sola: 103 } }] };
})(),
"Panturrilha sentado": {
  vista: { giro: -24, alto: 9 }, quadroMini: [-17, -133, 98, 3], ritmo: { cima: 1, baixo: .5 }, musculos: { panturrilha: 1 },
  eq: [["assento", { x: 6, y: 47, comp: 34 }], ["degrau", { x: 67, y: 10, comp: 13, larg: 24 }], ["almofada", { segue: "joelhoD", c: [-6, 10], h: [7, 3.6, 20], cam: 15 }], ["caixa", { segue: "joelhoD", c: [21, 11], h: [27, 2.2, 2.2], cam: -2 }], ["tubo", { segue: "joelhoD", a: [15, 12], b: [15, 26], r: 1.8 }], ["tubo", { segue: "joelhoD", a: [15, 26, -21], b: [15, 26, 21], r: 1.35 }], ["tubo", { a: [6, 3], b: [84, 3], r: 2.6, cam: -40 }], ["pilha", { x: 88, alt: 118, segue: "joelhoD", razao: 1 }]],
  poses: [{ quadril: [0, 57, 0], tronco: 2, perna: { pe: [54, 10, 10], ponta: true, sola: 18, joelho: [.4, 1, .1] }, braco: { mao: [38, 72.5, 14], cotovelo: [-.6, -1, .5] } }, { perna: { sola: -28 }, braco: { mao: [37.5, 82, 14] } }] },
"Abdominal reverso no banco": {
  vista: { giro: -18, alto: 14 }, musculos: { abdomen: 1, obliquo: .4 }, eq: [["banco", { x: 8, y: 45, comp: 92, assento: 10 }], ["tubo", { a: [-88, 54, -21], b: [-88, 54, 21], r: 1.35 }], ["tubo", { a: [-88, 54, 21], b: [-80, 41, 12], r: 1.6 }], ["tubo", { a: [-88, 54, -21], b: [-80, 41, -12], r: 1.6 }]],
  poses: [{ quadril: [0, 56, 0], tronco: -90, pescoco: 6, perna: { ang: [140, 0], joe: 92, tornozelo: 15 }, braco: { mao: [-88, 54, 15], cotovelo: [-.2, 1, .8] } }, { tronco: -124, lombar: 34, perna: { ang: [236, 0], joe: 100 }, quadril: [-2.3, 65, 0] }] },
"Elevação de joelhos na paralela": {
  vista: { giro: 34, alto: 8 }, musculos: { abdomen: 1, obliquo: .4 }, eq: [["paralela", { x: 2, y: 119 }]],
  poses: [{ quadril: [-.2, 109.4, 0], tronco: -4, perna: { ang: [6, 0], joe: 12, tornozelo: 30 }, braco: { mao: [32, 128, 25], cotovelo: [-.4, -1, 0] } }, { quadril: [6.2, 111, 0], tronco: -30, lombar: 26, perna: { ang: [108, 5], joe: 110, tornozelo: 10 } }] },
"Dead bug": {
  vista: { giro: 20, alto: 15 }, musculos: { abdomen: 1 }, eq: [["colchonete", { x: 0 }]], seq: [[0, 1, 1.6, .4], [1, 0, 1.6, .3], [0, 2, 1.6, .4], [2, 0, 1.6, .3]],
  poses: [{ quadril: [0, 11, 0], tronco: -90, perna: { ang: [180, 0], joe: 90 }, braco: { ang: [180, 0], cot: 0 } }, { pernaD: { ang: [95, 0], joe: 5 }, bracoE: { ang: [262, 0] } }, { pernaD: { ang: [180, 0], joe: 90 }, bracoE: { ang: [180, 0] }, pernaE: { ang: [95, 0], joe: 5 }, bracoD: { ang: [262, 0] } }] },
});
}
