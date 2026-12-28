// Dados do plano: catálogo de exercícios, fichas, mobilidade e corridas.
// Exercício da ficha: [[principal, substituto 1, substituto 2], séries, dose, descanso em s, dupla (1 = primeiro, 2 = segundo, 0 = sozinho), preparo (2 = aquecimento e reconhecimento, 1 = só reconhecimento, 0 = nada)]
// dose: "6–10" repetições, "30–45 s" tempo, "8–12/lado" por lado. Dose e descanso podem ser uma lista, um valor por nome.
window.T = window.T || {};
{
// ---------- Catálogo ----------
// O NOME é a chave permanente do histórico: nunca mude um nome aqui sem registrar em EX_ANTIGO.
// passo = salto de peso até o limite (10 kg nos halteres, 60 nos outros); acima dele quem faz a conta é T.regras.passo
const PASSO = { halter: 1, barra: 2.5, maquina: 2.5, polia: 2.5, corpo: 1, contrapeso: 2.5 };
const EX = {};
// põe(grupo, músculos que ajudam, tipo, nomes, extras). par = peso anotado por halter; comp = composto. topo = o que mudar cada vez que bate o topo sem carga
const poe = (grupo, outros, tipo, nomes, mais = {}) => { for (const n of [nomes].flat()) EX[n] = { grupo, outros, tipo, passo: PASSO[tipo], ...mais }; };
const comp = true, par = true, lado = true, tempo = true;
poe("Peito", ["Tríceps"], "halter", ["Supino reto com halteres", "Supino inclinado com halteres"], { comp, par });
poe("Peito", ["Tríceps"], "maquina", ["Supino máquina", "Supino inclinado na máquina"], { comp });
poe("Peito", ["Tríceps"], "barra", ["Supino reto com barra", "Supino inclinado no Smith"], { comp });
poe("Peito", [], "polia", "Crossover na polia"); poe("Peito", [], "maquina", "Voador"); poe("Peito", [], "halter", "Crucifixo com halteres", { par });
poe("Costas", ["Bíceps", "Posterior de ombro"], "maquina", ["Remada com o peito apoiado", "Cavalinho com apoio"], { comp });
poe("Costas", ["Bíceps", "Posterior de ombro"], "polia", "Remada baixa com triângulo", { comp });
poe("Costas", ["Bíceps"], "polia", "Puxada na frente, pegada neutra", { comp }); poe("Costas", ["Bíceps"], "polia", "Puxada unilateral na polia", { comp, lado });
poe("Costas", ["Bíceps"], "contrapeso", "Barra fixa assistida", { comp });
poe("Trapézio inferior", [], "halter", "Y no banco inclinado", { par }); poe("Trapézio inferior", [], "polia", "Y na polia", { par });
poe("Trapézio inferior", [], "corpo", "Y no solo", { topo: ["Segure 3 segundos em cima", "Passe para o banco inclinado, com halteres leves"] });
poe("Ombro lateral", [], "halter", "Elevação lateral com halteres", { par }); poe("Ombro lateral", [], "polia", "Elevação lateral na polia", { lado }); poe("Ombro lateral", [], "maquina", "Elevação lateral na máquina");
poe("Posterior de ombro", [], "halter", "Crucifixo inverso com halteres", { par }); poe("Posterior de ombro", [], "maquina", "Voador inverso"); poe("Posterior de ombro", ["Trapézio inferior"], "polia", "Face pull");
poe("Quadríceps", ["Glúteo"], "maquina", ["Agachamento hack", "Leg press 45°"], { comp }); poe("Quadríceps", ["Glúteo"], "barra", "Agachamento no Smith", { comp });
poe("Quadríceps", ["Glúteo"], "halter", ["Agachamento búlgaro", "Passada com halteres"], { comp, par, lado }); poe("Quadríceps", [], "maquina", "Cadeira extensora");
poe("Posterior de coxa", ["Glúteo", "Lombar"], "halter", "Stiff com halteres", { comp, par }); poe("Posterior de coxa", ["Glúteo", "Lombar"], "barra", "Stiff com barra", { comp }); poe("Posterior de coxa", ["Glúteo", "Lombar"], "polia", "Pull-through na polia", { comp });
poe("Posterior de coxa", [], "maquina", ["Cadeira flexora", "Mesa flexora"]); poe("Posterior de coxa", [], "maquina", "Flexora em pé", { lado });
poe("Glúteo", [], "barra", "Elevação pélvica", { comp }); poe("Glúteo", ["Posterior de coxa"], "corpo", "Ponte de glúteo no solo", { topo: ["Segure 2 segundos em cima", "Apoie um halter no quadril e anote o peso", "Passe para a elevação pélvica"] });
poe("Glúteo médio", [], "maquina", "Cadeira abdutora"); poe("Glúteo médio", [], "polia", "Abdução na polia", { lado }); poe("Glúteo médio", [], "corpo", "Abdução deitada de lado", { lado, topo: ["Segure 2 segundos em cima", "Use uma caneleira leve e anote o peso"] });
poe("Ombro lateral", ["Tríceps"], "halter", "Desenvolvimento sentado com halteres", { comp, par });
poe("Panturrilha", [], "maquina", ["Panturrilha em pé", "Panturrilha no leg press", "Panturrilha sentado"]);
poe("Tríceps", [], "polia", ["Tríceps francês na polia", "Tríceps na corda", "Tríceps na barra"]); poe("Tríceps", [], "barra", "Tríceps testa"); poe("Tríceps", [], "halter", "Tríceps francês com halter"); poe("Tríceps", ["Peito"], "maquina", "Mergulho na máquina");
poe("Bíceps", [], "halter", ["Rosca inclinada com halteres", "Rosca martelo"], { par }); poe("Bíceps", [], "polia", "Rosca na polia, braço atrás do corpo", { lado }); poe("Bíceps", [], "polia", "Martelo na corda"); poe("Bíceps", [], "barra", ["Rosca direta com barra W", "Rosca inversa"]);
poe("Lombar", ["Posterior de coxa"], "corpo", "Extensão no banco romano", { topo: ["Segure um peso leve junto ao peito"] }); poe("Lombar", [], "maquina", "Extensão lombar na máquina"); poe("Lombar", [], "corpo", "Superman no solo", { topo: ["Segure 3 segundos em cima", "Estique os braços à frente", "Troque pelo banco romano"] });
// No reverso, o pé passa por cima do rosto: nada de halter solto entre os pés
poe("Abdômen", [], "corpo", "Abdominal reverso no banco", { topo: ["Desça em 3 segundos", "Use caneleiras leves e anote o peso"] });
poe("Abdômen", [], "corpo", "Elevação de joelhos na paralela", { topo: ["Desça em 3 segundos", "Prenda um halter leve entre os pés e anote o peso"] });
poe("Abdômen", [], "corpo", "Roda abdominal", { topo: ["Role um pouco mais longe", "Desça em 3 segundos", "Pare 2 segundos no ponto mais longe"] });
poe("Abdômen", [], "corpo", "Prancha", { tempo, topo: ["Passe para a roda abdominal"] }); poe("Abdômen", [], "corpo", "Prancha lateral", { tempo, lado, topo: ["Faça com a perna de cima elevada", "Passe para a elevação de joelhos na paralela"] });
poe("Abdômen", [], "corpo", "Dead bug", { lado, topo: ["Desça mais devagar, em 3 segundos", "Segure um halter leve em cada mão"] }); poe("Abdômen", [], "polia", "Pallof press", { lado });
// ---------- Em casa: peso do corpo, mochila com carga, sacolas, cadeira, sofá, toalha e um degrau ----------
// casa = não precisa de academia. A carga da mochila pode ser anotada; sem anotar, o app acompanha pelas repetições
const casa = true, MAIS = "Ponha mais peso na mochila", SACO = "Ponha mais peso nas sacolas";
poe("Peito", ["Tríceps"], "corpo", "Flexão com as mãos no sofá", { comp, casa, topo: ["Desça em 3 segundos", "Passe para a flexão de braço"] });
poe("Peito", ["Tríceps"], "corpo", "Flexão de braço", { comp, casa, topo: ["Desça em 3 segundos", "Passe para a flexão com os pés na cadeira"] });
poe("Peito", ["Tríceps"], "corpo", "Flexão com os pés na cadeira", { comp, casa, topo: ["Desça em 3 segundos", "Pare 2 segundos embaixo"] });
poe("Tríceps", ["Peito"], "corpo", "Flexão fechada", { comp, casa, topo: ["Desça em 3 segundos", "Pare 2 segundos embaixo"] });
poe("Costas", ["Bíceps", "Posterior de ombro"], "corpo", "Remada com mochila", { comp, casa, lado, topo: [MAIS] }); poe("Costas", ["Peito"], "corpo", "Pullover com mochila", { comp, casa, topo: [MAIS] });
poe("Ombro lateral", ["Tríceps"], "corpo", "Desenvolvimento com mochila", { comp, casa, topo: [MAIS] }); poe("Ombro lateral", [], "corpo", "Elevação lateral com sacolas", { casa, topo: [SACO] }); poe("Posterior de ombro", [], "corpo", "Crucifixo inverso com sacolas", { casa, topo: [SACO] });
poe("Bíceps", [], "corpo", "Rosca com mochila", { casa, topo: [MAIS] });
poe("Quadríceps", ["Glúteo"], "corpo", "Agachamento com mochila", { comp, casa, topo: ["Desça em 3 segundos", MAIS] }); poe("Quadríceps", ["Glúteo"], "corpo", "Agachamento búlgaro na cadeira", { comp, casa, lado, topo: ["Desça em 3 segundos", MAIS] });
poe("Quadríceps", ["Glúteo"], "corpo", "Cadeirinha na parede", { casa, tempo, topo: ["Segure a mochila no colo"] });
poe("Posterior de coxa", ["Glúteo", "Lombar"], "corpo", "Stiff com mochila", { comp, casa, topo: [MAIS] }); poe("Posterior de coxa", ["Glúteo"], "corpo", "Flexora com toalha no chão", { casa, topo: ["Volte em 3 segundos", "Faça com uma perna de cada vez"] });
poe("Glúteo", ["Posterior de coxa"], "corpo", "Ponte de glúteo com uma perna", { comp, casa, lado, topo: ["Segure 2 segundos em cima", "Apoie a mochila no quadril"] });
poe("Panturrilha", [], "corpo", "Panturrilha no degrau", { casa, lado, topo: ["Segure 2 segundos em cima", "Use a mochila nas costas"] });
poe("Abdômen", [], "corpo", "Abdominal reverso no chão", { casa, topo: ["Desça em 3 segundos", "Estique mais as pernas"] });
for (const n of ["Y no solo", "Ponte de glúteo no solo", "Abdução deitada de lado", "Superman no solo", "Prancha", "Prancha lateral", "Dead bug"]) EX[n].casa = true;
const EX_ANTIGO = {};
const GRUPOS = ["Peito", "Costas", "Trapézio inferior", "Ombro lateral", "Posterior de ombro", "Bíceps", "Tríceps", "Quadríceps", "Posterior de coxa", "Glúteo", "Glúteo médio", "Panturrilha", "Lombar", "Abdômen"];

// ---------- Fichas ----------
// Regra ao montar uma ficha: o mesmo exercício sempre com a mesma faixa, senão a dica de carga se contradiz entre os treinos
const FICHA_1 = {
  A: { id: "A", nome: "Superior", dia: "Segunda", sub: "Peito, costas e ombro", leve: true, ex: [
    [["Supino reto com halteres", "Supino máquina", "Supino reto com barra"], 3, "6–10", 120, 0, 2],
    [["Remada com o peito apoiado", "Remada baixa com triângulo", "Cavalinho com apoio"], 3, "8–12", 105, 0, 2],
    [["Puxada na frente, pegada neutra", "Barra fixa assistida", "Puxada unilateral na polia"], 3, ["8–12", "8–12", "8–12/lado"], 90, 0, 0],
    [["Crossover na polia", "Voador", "Crucifixo com halteres"], 3, "10–15", 75, 0, 0],
    [["Elevação lateral com halteres", "Elevação lateral na polia", "Elevação lateral na máquina"], 3, ["12–20", "12–20/lado", "12–20"], 60, 1, 0],
    [["Crucifixo inverso com halteres", "Voador inverso", "Face pull"], 3, "12–20", 60, 2, 0]] },
  B: { id: "B", nome: "Inferior", dia: "Terça", sub: "Quadríceps e abdômen", ex: [
    [["Agachamento hack", "Leg press 45°", "Agachamento no Smith"], 4, "8–12", 120, 0, 2],
    [["Stiff com halteres", "Stiff com barra", "Pull-through na polia"], 3, "8–12", 120, 0, 1],
    [["Cadeira extensora", "Agachamento búlgaro", "Passada com halteres"], 3, ["10–15", "10–15/lado", "10–15/lado"], 75, 1, 0],
    [["Cadeira flexora", "Mesa flexora", "Flexora em pé"], 3, ["10–15", "10–15", "10–15/lado"], 75, 2, 0],
    [["Panturrilha em pé", "Panturrilha no leg press", "Panturrilha sentado"], 4, "10–15", 75, 1, 0],
    [["Abdominal reverso no banco", "Elevação de joelhos na paralela", "Dead bug"], 3, ["10–15", "10–15", "8–12/lado"], 75, 2, 0]] },
  C: { id: "C", nome: "Empurrar", dia: "Quarta", sub: "Peito, ombro, tríceps e abdômen", ex: [
    [["Supino inclinado com halteres", "Supino inclinado na máquina", "Supino inclinado no Smith"], 4, "6–10", 120, 0, 2],
    [["Voador", "Crossover na polia", "Crucifixo com halteres"], 3, "10–15", 75, 0, 0],
    [["Elevação lateral na polia", "Elevação lateral com halteres", "Elevação lateral na máquina"], 4, ["12–20/lado", "12–20", "12–20"], [45, 60, 60], 0, 0], // na polia, um braço descansa enquanto o outro trabalha
    [["Tríceps francês na polia", "Tríceps testa", "Tríceps francês com halter"], 3, "10–15", 75, 0, 1],
    [["Tríceps na corda", "Tríceps na barra", "Mergulho na máquina"], 3, "10–15", 75, 1, 0],
    [["Roda abdominal", "Prancha", "Pallof press"], 3, ["6–12", "30–45 s", "8–12/lado"], 75, 2, 0]] },
  D: { id: "D", nome: "Puxar", dia: "Sexta", sub: "Costas, bíceps e abdômen", ex: [
    [["Puxada na frente, pegada neutra", "Barra fixa assistida", "Puxada unilateral na polia"], 4, ["8–12", "8–12", "8–12/lado"], 105, 0, 2],
    [["Cavalinho com apoio", "Remada com o peito apoiado", "Remada baixa com triângulo"], 3, "8–12", 105, 0, 1],
    [["Rosca inclinada com halteres", "Rosca na polia, braço atrás do corpo", "Rosca direta com barra W"], 3, ["8–12", "8–12/lado", "8–12"], 75, 1, 0],
    [["Y no banco inclinado", "Y na polia", "Y no solo"], 3, "10–15", 75, 2, 0],
    [["Face pull", "Voador inverso", "Crucifixo inverso com halteres"], 3, "12–20", 60, 1, 0],
    [["Rosca martelo", "Martelo na corda", "Rosca inversa"], 3, "10–15", 60, 2, 0],
    [["Elevação de joelhos na paralela", "Abdominal reverso no banco", "Prancha lateral"], 3, ["10–15", "10–15", "20–30 s/lado"], 60, 0, 0]] },
  E: { id: "E", nome: "Pernas", dia: "Sábado", sub: "Posterior, glúteo e lombar", ex: [
    [["Stiff com barra", "Stiff com halteres", "Pull-through na polia"], 3, "8–12", 120, 0, 2],
    [["Leg press 45°", "Agachamento hack", "Agachamento no Smith"], 4, "8–12", 120, 0, 1],
    [["Panturrilha no leg press", "Panturrilha em pé", "Panturrilha sentado"], 4, "10–15", 60, 0, 0],
    [["Elevação pélvica", "Agachamento búlgaro", "Passada com halteres"], 3, ["8–12", "10–15/lado", "10–15/lado"], 90, 0, 1],
    [["Cadeira flexora", "Mesa flexora", "Flexora em pé"], 3, ["10–15", "10–15", "10–15/lado"], 75, 0, 0],
    [["Extensão no banco romano", "Extensão lombar na máquina", "Superman no solo"], 3, "10–15", 60, 0, 0]] },
};
// Ficha nova do app: acrescente no fim, com id e data novos. As antigas ficam, para o histórico saber o nome delas
// Revisão da Ficha 1: braço direto em dois dias, uma perna por vez no treino E e a lateral do abdômen no D
const troca = (t, sub, q) => ({ ...FICHA_1[t], sub, ex: q(FICHA_1[t].ex) });
const MARTELO = FICHA_1.D.ex[5], CORDA = FICHA_1.C.ex[4], dupla = (d, desc) => [d[0], d[1], d[2], desc, 2, 0];
const FICHA_2 = { ...FICHA_1,
  C: troca("C", "Peito, ombro, braços e abdômen", ([sup, voa, lat, fra, , roda]) => [sup, voa, lat, [...fra.slice(0, 4), 1, fra[5]], dupla(MARTELO, 60), [...roda.slice(0, 4), 0, 0]]),
  D: troca("D", "Costas, braços e abdômen", ([pux, cav, inc, y, face]) => [pux, cav, inc, y, face, dupla(CORDA, 60),
    [["Prancha lateral", "Pallof press", "Elevação de joelhos na paralela"], 3, ["20–30 s/lado", "8–12/lado", "10–15"], 45, 0, 0]]),
  E: troca("E", "Glúteo, posterior e lombar", ([stiff, , pant, pel, flex, lom]) => [stiff,
    [["Agachamento búlgaro", "Passada com halteres", "Agachamento hack"], 3, ["10–15/lado", "10–15/lado", "8–12"], 90, 0, 1], pant,
    [["Elevação pélvica", "Leg press 45°", "Agachamento no Smith"], 3, "8–12", 90, 0, 1], flex, lom]) };
// ---------- Fichas femininas ----------
// Glúteo e pernas primeiro, com a parte de cima completa. Até 3 dias por semana, corpo todo; com 4 ou mais, inferior e superior alternados
// Joelho e lombar: quadríceps dividido entre dois dias, uma só dobradiça de quadril pesada por treino e remada com apoio
const X = { // um exercício e seus substitutos: a mesma faixa em toda a ficha
  pelve: [["Elevação pélvica", "Pull-through na polia", "Ponte de glúteo no solo"], ["8–12", "8–12", "15–25"]], leg: [["Leg press 45°", "Agachamento no Smith", "Agachamento hack"], "8–12"], smith: [["Agachamento no Smith", "Leg press 45°", "Agachamento hack"], "8–12"],
  stiff: [["Stiff com halteres", "Pull-through na polia", "Extensão no banco romano"], ["8–12", "8–12", "10–15"]], stiffT: [["Stiff com halteres", "Pull-through na polia", "Mesa flexora"], ["8–12", "8–12", "10–15"]], pelveS: [["Elevação pélvica", "Ponte de glúteo no solo"], ["8–12", "15–25"]], bulg: [["Agachamento búlgaro", "Passada com halteres", "Agachamento no Smith"], ["10–15/lado", "10–15/lado", "8–12"]], ext: [["Cadeira extensora", "Leg press 45°", "Agachamento no Smith"], ["10–15", "8–12", "8–12"]],
  flex: [["Cadeira flexora", "Mesa flexora", "Flexora em pé"], ["10–15", "10–15", "10–15/lado"]], mesa: [["Mesa flexora", "Cadeira flexora", "Flexora em pé"], ["10–15", "10–15", "10–15/lado"]], abd: [["Cadeira abdutora", "Abdução na polia", "Abdução deitada de lado"], ["12–20", "12–20/lado", "12–20/lado"]], abdP: [["Abdução na polia", "Cadeira abdutora", "Abdução deitada de lado"], ["12–20/lado", "12–20", "12–20/lado"]],
  pant: [["Panturrilha em pé", "Panturrilha no leg press", "Panturrilha sentado"], "10–15"], pantS: [["Panturrilha sentado", "Panturrilha em pé", "Panturrilha no leg press"], "10–15"],
  supino: [["Supino reto com halteres", "Supino máquina", "Supino reto com barra"], "8–12"], incl: [["Supino inclinado com halteres", "Supino inclinado na máquina", "Supino inclinado no Smith"], "8–12"], puxa: [["Puxada na frente, pegada neutra", "Barra fixa assistida", "Puxada unilateral na polia"], ["8–12", "8–12", "8–12/lado"]],
  remaA: [["Remada com o peito apoiado", "Remada baixa com triângulo", "Cavalinho com apoio"], "8–12"], remaB: [["Remada baixa com triângulo", "Remada com o peito apoiado", "Cavalinho com apoio"], "8–12"], desen: [["Desenvolvimento sentado com halteres", "Elevação lateral com halteres", "Elevação lateral na máquina"], ["8–12", "12–20", "12–20"]],
  lat: [["Elevação lateral com halteres", "Elevação lateral na polia", "Elevação lateral na máquina"], ["12–20", "12–20/lado", "12–20"]], tri: [["Tríceps na corda", "Tríceps francês na polia", "Tríceps na barra"], "10–15"], bi: [["Rosca martelo", "Martelo na corda", "Rosca inclinada com halteres"], ["10–15", "10–15", "8–12"]],
  bug: [["Dead bug", "Prancha", "Pallof press"], ["8–12/lado", "30–45 s", "8–12/lado"]], pran: [["Prancha", "Dead bug", "Prancha lateral"], ["30–45 s", "8–12/lado", "20–30 s/lado"]], pranL: [["Prancha lateral", "Dead bug", "Pallof press"], ["20–30 s/lado", "8–12/lado", "8–12/lado"]], pall: [["Pallof press", "Prancha lateral", "Dead bug"], ["8–12/lado", "20–30 s/lado", "8–12/lado"]],
};
const ex = (k, series, desc, dupla = 0, preparo = 0) => [X[k][0], series, X[k][1], desc, dupla, preparo], fichaDe = l => Object.fromEntries(l.map(([id, nome, sub, ...x]) => [id, { id, nome, dia: "", sub, ex: x }]));
const CORPO_TODO = fichaDe([
  ["A", "Treino 1", "Corpo todo, com mais coxa", ex("leg", 3, 120, 0, 2), ex("stiffT", 3, 120, 0, 1), ex("supino", 3, 90, 0, 1), ex("puxa", 3, 90, 0, 1), ex("abd", 3, 60, 1), ex("bug", 3, 60, 2)],
  ["B", "Treino 2", "Corpo todo, com mais glúteo", ex("pelve", 4, 120, 0, 2), ex("bulg", 3, 90, 0, 1), ex("remaA", 3, 90, 0, 1), ex("desen", 3, 90, 0, 1), ex("flex", 3, 60), ex("pant", 3, 60, 1), ex("pran", 2, 60, 2)],
  ["C", "Treino 3", "Corpo todo, com pernas e glúteo", ex("smith", 3, 120, 0, 2), ex("pelve", 3, 120, 0, 1), ex("incl", 3, 90, 0, 1), ex("remaB", 3, 90), ex("mesa", 2, 60, 1), ex("abd", 2, 60, 2), ex("pantS", 3, 60, 1), ex("pranL", 2, 60, 2)]]);
const GLUTEO = fichaDe([
  ["A", "Glúteo", "Glúteo e posterior", ex("pelveS", 4, 120, 0, 2), ex("stiff", 3, 120, 0, 1), ex("flex", 3, 60, 1, 1), ex("ext", 3, 60, 2, 1), ex("abd", 3, 60), ex("pantS", 3, 60)],
  ["B", "Costas", "Costas, peito e ombro", ex("puxa", 3, 90, 0, 2), ex("supino", 3, 90, 0, 2), ex("remaA", 3, 90, 0, 1), ex("lat", 2, 60), ex("pran", 3, 60)],
  ["C", "Pernas", "Quadríceps e glúteo", ex("leg", 3, 120, 0, 2), ex("pelve", 3, 120, 0, 1), ex("bulg", 3, 90, 0, 1), ex("mesa", 2, 60), ex("pant", 3, 60)],
  ["D", "Ombros", "Ombros, costas, peito e braços", ex("desen", 3, 90, 0, 2), ex("remaB", 3, 90, 0, 1), ex("incl", 3, 90, 0, 1), ex("tri", 2, 60, 1), ex("bi", 2, 60, 2), ex("pall", 3, 60)],
  ["E", "Glúteo 2", "Mais curto: agachamento, posterior e abdômen", ex("smith", 3, 120, 0, 2), ex("mesa", 2, 60, 0, 1), ex("abdP", 2, 60), ex("pantS", 2, 60, 1), ex("bug", 2, 60, 2)]]);
// sexo: de quem é a ficha ("m" = mulher; sem nada = homem). dias = até quantos dias por semana ela vale
const FICHAS = [{ id: "2026-12", nome: "Ficha inicial", desde: "2026-12-23", TREINOS: FICHA_1 }, { id: "2026-12b", nome: "Ficha do app", desde: "2026-12-24", TREINOS: FICHA_2 },
  { id: "2026-12m3", nome: "Corpo todo", desde: "2026-12-25", sexo: "m", dias: 3, TREINOS: CORPO_TODO }, { id: "2026-12m4", nome: "Glúteo e pernas, 4 dias", desde: "2026-12-25", sexo: "m", dias: 4, TREINOS: Object.fromEntries("ABCD".split("").map(t => [t, GLUTEO[t]])) },
  { id: "2026-12m", nome: "Glúteo e pernas, 5 dias", desde: "2026-12-25", sexo: "m", TREINOS: GLUTEO }];
// A ficha que vem com o app para esta pessoa
const padrao = (e = T.store?.estado) => { const l = FICHAS.filter(f => (f.sexo === "m") === (e?.sexo === "m")); return l.find(f => f.dias && (e?.meta || 5) <= f.dias) || l.filter(f => !f.dias).at(-1); };

// ---------- O mesmo treino, em casa ----------
// Cada exercício da ficha vira um que trabalha o mesmo músculo sem aparelho. Serve para qualquer ficha, também as montadas pela pessoa.
// Faixas mais altas: com menos peso, é chegar perto do limite que faz o músculo crescer. [nomes, doses, descanso]
const REP = "10–20", LADO = "10–20/lado", FL = "8–20", CASA = {
  flexao: [["Flexão de braço", "Flexão com as mãos no sofá", "Flexão com os pés na cadeira"], FL, 90], flexaoPe: [["Flexão com os pés na cadeira", "Flexão de braço", "Flexão com as mãos no sofá"], FL, 90], flexaoSofa: [["Flexão com as mãos no sofá", "Flexão de braço", "Flexão com os pés na cadeira"], FL, 75],
  fechada: [["Flexão fechada", "Flexão com as mãos no sofá"], FL, 75], remada: [["Remada com mochila", "Pullover com mochila"], [LADO, REP], 60], pullover: [["Pullover com mochila", "Remada com mochila"], [REP, LADO], 75],
  desenv: [["Desenvolvimento com mochila", "Elevação lateral com sacolas"], [REP, "12–25"], 75], lateral: [["Elevação lateral com sacolas", "Desenvolvimento com mochila"], ["12–25", REP], 60], inverso: [["Crucifixo inverso com sacolas", "Y no solo"], ["12–25", "10–15"], 60], y: [["Y no solo", "Crucifixo inverso com sacolas"], ["10–15", "12–25"], 60], rosca: [["Rosca com mochila"], REP, 60],
  agacha: [["Agachamento com mochila", "Agachamento búlgaro na cadeira", "Cadeirinha na parede"], ["12–25", LADO, "30–60 s"], 90], bulgaro: [["Agachamento búlgaro na cadeira", "Agachamento com mochila", "Cadeirinha na parede"], [LADO, "12–25", "30–60 s"], 75], parede: [["Cadeirinha na parede", "Agachamento com mochila"], ["30–60 s", "12–25"], 60],
  stiff: [["Stiff com mochila", "Flexora com toalha no chão"], ["12–25", "8–15"], 90], toalha: [["Flexora com toalha no chão", "Stiff com mochila"], ["8–15", "12–25"], 75], ponte: [["Ponte de glúteo com uma perna", "Ponte de glúteo no solo"], [LADO, "15–25"], 60], abdu: [["Abdução deitada de lado"], "12–20/lado", 45],
  pant: [["Panturrilha no degrau"], "12–25/lado", 45], lombar: [["Superman no solo", "Stiff com mochila"], ["10–15", "12–25"], 60], reverso: [["Abdominal reverso no chão", "Dead bug"], [REP, "8–12/lado"], 60], prancha: [["Prancha", "Dead bug"], ["30–45 s", "8–12/lado"], 60], pranchaL: [["Prancha lateral", "Dead bug"], ["20–30 s/lado", "8–12/lado"], 45], bug: [["Dead bug", "Prancha"], ["8–12/lado", "30–45 s"], 60] };
// Do mais parecido para o menos: se o primeiro já está no treino, vale o seguinte
const paraCasa = (n, ela) => { const x = EX[n] || {}; switch (x.grupo) {
  case "Peito": return !x.comp ? ["flexaoSofa", "flexaoPe", "flexao"] : ela ? ["flexaoSofa", "flexao"] : /inclinado|pés/.test(n) ? ["flexaoPe", "flexao", "flexaoSofa"] : ["flexao", "flexaoSofa"];
  case "Costas": return /Remada|Cavalinho/.test(n) ? ["remada", "pullover"] : ["pullover", "remada"]; case "Trapézio inferior": return ["y", "inverso"]; case "Posterior de ombro": return ["inverso", "y"];
  case "Ombro lateral": return x.comp ? ["desenv", "lateral"] : ["lateral", "desenv"]; case "Bíceps": return ["rosca"]; case "Tríceps": return ["fechada"];
  case "Quadríceps": return !x.comp ? ["parede", "bulgaro", "agacha"] : x.lado ? ["bulgaro", "agacha", "parede"] : ["agacha", "bulgaro", "parede"]; case "Posterior de coxa": return x.comp ? ["stiff", "toalha"] : ["toalha", "stiff"];
  case "Glúteo": return ["ponte"]; case "Glúteo médio": return ["abdu"]; case "Panturrilha": return ["pant"]; case "Lombar": return ["lombar"];
  case "Abdômen": return /Prancha lateral|Pallof/.test(n) ? ["pranchaL", "bug"] : /Prancha|Roda/.test(n) ? ["prancha", "bug"] : n === "Dead bug" ? ["bug", "prancha"] : ["reverso", "bug"]; } return []; };
const prontos = new WeakMap();
// Treino da ficha → a versão em casa, ou null se nada dele tem substituto. No lugar 6 de cada exercício vai o nome do que ele substitui
const emCasa = F => { if (!F?.ex) return null; const ela = T.store?.estado?.sexo === "m", k = ela ? "m" : "h", g = prontos.get(F.ex) || {}; if (k in g) return g[k] && { ...g[k], nome: F.nome, sub: F.sub }; const usados = new Set(), l = [];
  for (const d of F.ex) { const c = paraCasa(d[0][0], ela).find(c => !usados.has(CASA[c][0][0])); if (!c) { const y = l.at(-1); if (d[4] === 2 && y?.[4] === 1) y[4] = 0; l.solto = d[4] === 1; continue; } const [nomes, dose, desc] = CASA[c]; usados.add(nomes[0]); l.push([nomes, d[1], dose, desc, d[4] === 2 && l.solto ? 0 : d[4], 0, d[0][0]]); l.solto = false; }
  g[k] = l.length ? { ...F, casa: true, ex: [...l] } : null; prontos.set(F.ex, g); return g[k]; };
// O que separar antes de começar
const material = nomes => { const t = nomes.join(" "), l = []; if (/mochila/i.test(t)) l.push("uma mochila com peso"); if (/sacolas/.test(t)) l.push("duas sacolas cheias e iguais"); if (/cadeira(?!inha)/.test(t) || /Remada com mochila/.test(t)) l.push("uma cadeira firme"); if (/sofá/.test(t)) l.push("o sofá"); if (/toalha/.test(t)) l.push("uma toalha"); if (/degrau/.test(t)) l.push("um degrau"); return l; };

// ---------- Mobilidade ----------
const m = (n, q, x, ...subs) => ({ n, q, x, subs: subs.map(([n, q, x]) => ({ n, q, x })) });
const TORAX = m("Extensão torácica no rolo", "2 × 8", "Rolo na altura das escápulas, mãos na nuca.", ["Extensão no encosto da cadeira", "2 × 8", "Encosto na altura das escápulas."], ["Deitado sobre toalha enrolada", "60 s", "Toalha atravessada sob as escápulas."]);
const GIRO = m("Rotação torácica em quatro apoios", "8 por lado", "Mão na nuca, cotovelo para o teto.", ["Livro aberto", "8 por lado", "Deitado de lado, abra o braço como uma página."], ["Rotação sentado", "8 por lado", "Braços cruzados no peito, gire só o tronco."]);
const PEITO = m("Peitoral no batente da porta", "30 s por lado", "Antebraço no batente e um passo à frente.", ["Deitado no rolo de braços abertos", "60 s", "Rolo ao longo da coluna."], ["Peitoral na polia", "30 s por lado", "Segure a polia e gire o corpo para o outro lado."]);
const ANJO = m("Anjo na parede", "10 repetições", "Costas e braços encostados na parede.", ["Y no banco inclinado", "10 repetições", "Aqui, sem peso."], ["Deslize na parede com elástico", "10 repetições", "Elástico nos punhos, suba os antebraços."]);
const NUCA = m("Retração cervical", "8 de 5 s", "Queixo para trás, sem baixar a cabeça.", ["Nuca na parede", "8 de 5 s", "Empurre a nuca de leve contra a parede."], ["Retração cervical deitado", "8 de 5 s", "Empurre a nuca de leve contra o colchonete."]);
const SERRATIL = m("Flexão na parede com avanço das escápulas", "12 repetições", "No fim, empurre a parede e afaste as escápulas.", ["Flexão no banco com avanço das escápulas", "12 repetições", "A mesma flexão, com as mãos num banco."], ["Soco com elástico", "12 por lado", "Elástico preso atrás. No fim, leve o ombro à frente."]);
const PONTE = m("Ponte de glúteo no solo", "12 repetições", "Aperte o glúteo em cima, sem arquear a lombar."), ABRE = m("Abdução deitada de lado", "10 por lado", "Ponta do pé para a frente, sem rolar o quadril."), SENTA = m("Agachamento sem peso", "10 repetições", "Desça até onde o joelho não incomoda.");
const MOB = [TORAX, GIRO, PEITO, ANJO, NUCA, SERRATIL], MOB_M = [GIRO, PONTE, ABRE, SENTA, PEITO, SERRATIL];
// Para ela, o aquecimento segue o treino: glúteo e quadril antes de perna, ombro e alto das costas antes do superior
const mob = t => { const e = T.store?.estado; if (e?.sexo !== "m") return !t ? MOB : [TORAX, GIRO, PEITO, ANJO, t === "A" || t === "C" ? SERRATIL : NUCA]; if (!t) return MOB_M; if (t === "P" || t === "L") return [PONTE, ABRE, SENTA];
  const g = {}; for (const d of T.data.TREINOS[t]?.ex || []) { const x = EX[d[0][0]]?.grupo; g[x] = (g[x] || 0) + d[1]; } const perna = (g["Quadríceps"] || 0) + (g["Glúteo"] || 0) >= 3, cima = (g["Peito"] || 0) + (g["Costas"] || 0) >= 3; return perna ? [...(cima ? [GIRO] : []), PONTE, ABRE, SENTA] : [GIRO, PEITO, SERRATIL]; };

// ---------- Ordem e corridas ----------
// Sequência sugerida. P = corrida principal (dia só dela), L = corrida leve, no mesmo dia da musculação
const ORDEM = ["A", "B", "C", "P", "D", "E"];
const CORRIDAS = { P: { id: "P", nome: "Corrida principal", dia: "Quinta", sub: "Dia só de corrida" }, L: { id: "L", nome: "Corrida leve", dia: "Segunda", sub: "Depois do treino A" } };
// Trecho: { n: nome, k: "anda" | "leve" | "forte", s: segundos ou null (sem tempo fixo), kmh, km }
const anda = s => ({ n: "Caminhe", k: "anda", s, kmh: 5 }), leve = (s, kmh = 6.5) => ({ n: "Trote leve", k: "leve", s, kmh }), forte = (s, kmh, n = "Forte") => ({ n, k: "forte", s, kmh });
const rep = (n, ...x) => Array.from({ length: n }, () => x.map(y => ({ ...y }))).flat();
const comeco = [["8 × (1 min de trote, 2 andando)", rep(8, leve(60), anda(120))], ["6 × (2 min de trote, 2 andando)", rep(6, leve(120), anda(120))], ["6 × (3 min de trote, 1 andando)", rep(6, leve(180), anda(60))]];
const solto = (km, kmh, txt) => [txt, [{ n: "Trote leve", k: "leve", s: null, kmh, km }]];
const L1 = solto(2.4, 6.5, "2,4 km leves, andando nas ladeiras"), L2 = solto(2.4, 6.8, "2,4 km leves, sem andar"), L3 = solto(1.6, 6.5, "1,6 km leves, e ande o resto");
const cinco = n => [n + " × (5 min de trote, 1 andando)", rep(n, leve(300), anda(60))], dezMin = ["2 × (10 min de trote, 2 andando)", rep(2, leve(600), anda(120))];
const LEVE = [...comeco, cinco(3), cinco(4), dezMin, L1, L3, L2, L2, L2, L3, L2, L2, L2, L3];
const METAS_TESTE = [{ w: 8, pace: "8:15", seg: 1188, km: 2.4 }, { w: 12, pace: "7:45", seg: 1116, km: 2.4 }, { w: 16, pace: "7:15", seg: 1044, km: 2.4 }];
// Testes, tiros e longos começam com 3 min andando
const teste = (w, kmh, antes = 600) => { const { pace, seg, km } = METAS_TESTE.find(x => x.w === w); return ["Teste de 2,4 km", [anda(180), leve(antes), { n: "Teste: 2,4 km no seu melhor ritmo", k: "forte", s: null, kmh, km }], { pace, seg }]; };
const acel = n => ["20 min leves e " + n + " × 20 s acelerando", [leve(1200), ...rep(n, forte(20, 11, "Acelere, solto"), anda(90))]];
const tiro = (n, kmh) => [n + " × (1 min forte, 1 min leve)", [anda(180), leve(600), ...rep(n, forte(60, kmh), leve(60, 6))]];
const longo = kmh => ["3 × 6 min fortes, com 2 min de trote", [anda(180), leve(600), ...rep(3, forte(360, kmh, "Forte e constante"), leve(120, 6))]];
// No dia só de corrida, 3 min andando antes; a leve vem depois do treino A, já aquecido
// Trote sem parar: 3, 5, 10 e 20 min. A distância de cada corrida fica no máximo uns 20% acima da maior até ali
const vinte = ["20 min leves, sem parar", [anda(180), leve(1200)]];
const PACE = [...[...comeco, cinco(4), dezMin].map(([t, x]) => [t, [anda(180), ...x]]), vinte, acel(6), teste(8, 7.3, 300), tiro(8, 8.5), tiro(9, 8.5), tiro(10, 8.5), teste(12, 7.7), longo(7.5), tiro(12, 9), longo(7.8), teste(16, 8.3)];
const FASES = ["Correr sem parar", "Base", "Velocidade", "Ritmo"];

// Pergunta de primeiro uso. nv = nível da pausa, que define a retomada
const NIVEIS = [{ nv: 3, txt: "Vou começar agora", novo: true }, { nv: 0, txt: "Estou treinando" }, { nv: 1, txt: "Parei há até 3 semanas" }, { nv: 2, txt: "Parei entre 3 semanas e 3 meses" }, { nv: 3, txt: "Parei há mais de 3 meses" }];

T.data = { EX, EX_ANTIGO, GRUPOS, FICHAS, MOB, mob, emCasa, material, CORRIDAS, LEVE, PACE, FASES, METAS_TESTE, NIVEIS,
  // Ficha em uso: a do usuário, se ele criou uma, senão a última do app
  padrao, get TREINOS() { return (T.store?.estado?.ficha || padrao()).TREINOS; },
  get ORDEM() { const t = T.data.TREINOS, c = T.regras.corre(T.store?.estado); return ORDEM.filter(x => x === "P" ? c : t[x]); },
  // corrida("P" | "L", semana 1 a 16) → { titulo, segs, meta: { pace, seg } | null, fase, min, km previstos }
  corrida(t, wk) { const [titulo, segs, meta = null] = (t === "P" ? PACE : LEVE)[wk - 1]; let s = 0, km = 0;
    for (const x of segs) { const q = x.s ?? (meta ? meta.seg : x.km / x.kmh * 3600); s += q; km += x.km ?? q * x.kmh / 3600; }
    return { titulo, segs: segs.map(x => ({ ...x })), meta: meta && { ...meta }, fase: FASES[Math.floor((wk - 1) / 4)], min: Math.round(s / 60), km: Math.round(km * 10) / 10 }; } };
}
