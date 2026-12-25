# Meu treino

Diário de treino e corrida para iPhone. Um só código, dois jeitos de instalar:

- **Tela de Início (sem prazo):** abra o endereço do GitHub Pages no Chrome ou no Safari do iPhone, toque em Compartilhar e em "Adicionar à Tela de Início". Abre em tela cheia e funciona sem internet.
- **App nativo:** baixe `MeuTreino.ipa` em Releases e instale com o Sideloadly ou o AltStore, pelo computador, com o seu Apple ID. Tem vibração e avisa o fim do descanso com a tela bloqueada. Com Apple ID gratuito, precisa ser renovado a cada 7 dias.

Os treinos anotados ficam só no iPhone. Em Plano, "Guardar cópia" gera um arquivo para restaurar em outro aparelho ou no outro jeito de instalar.

`www/` é o app. `ios/` é o projeto do Xcode, feito com Capacitor. O fluxo em `.github/workflows/app.yml` atualiza os dois a cada envio.
A fonte Archivo está em `www/fontes`, com a licença dela.

O boneco 3D usa a malha, a pele, o cabelo e o tênis do MakeHuman (CC0), trabalhados para este app, e é desenhado em WebGL 2 pelos arquivos de `www/js/anim`. Os corpos prontos estão em `corpo-2.js` (homem) e `corpof-2.js` (mulher, com os ajustes de encaixe dela); se um mudar, troque o número no nome, em `figura.js` e em `sw.js`.

Movimentos conferidos com desenhos de Workout Guide (Bryl Lim) e Everkinetic (CC BY-SA 4.0), stickfit (CC BY 4.0) e tv-exercise-figures (MIT). As animações foram escritas do zero; nenhum desenho foi copiado.

As falas da corrida foram gravadas com o Supertonic 3, da Supertone (código MIT, modelo OpenRAIL-M). O app traz só as gravações prontas, em `www/js/voz-f.js` e `www/js/voz-m.js`.
