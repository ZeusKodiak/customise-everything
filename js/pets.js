// Pets are the animals, drawn by animals.js. The monster (monster.js) has its own area; its stage and card pictures are here too.
const PETS = ["cat", "dog", "bunny", "chick", "fish", "penguin", "koala", "panda", "elephant", "giraffe", "cow", "pig", "monkey",
              "crab", "parrot", "fox", "deer", "beaver", "lion", "tiger", "hog", "bee", "caterpillar", "polar",
              "horse", "unicorn", "zebra", "sheep", "duck", "frog", "owl", "turtle", "mouse", "dragon", "dino", "octopus"];
// Colours replace an animal's coat (the monster has its own colours). Rainbow gives a rainbow coat that slowly shifts.
const PCOLOURS = ["natural", ...Object.keys(PTINT), "rainbow"];
const PSIZES = { normal: 1, small: .65, big: 1.4 };   // for animals (psize) and the monster (msize)
const petClass = p => p.pcolour === "rainbow" ? "petrainbow" : "";
// An animal's box: [width, height, x, y of the middle of its feet] (animals.js draws them all in this box).
const PETBOX = [200, 200, 100, 190];
// Turned in a room, an animal faces right at angles 0 and 3 (SE, NE) and left at 1 and 2 (SW, NW).
const petFlip = d => d === 1 || d === 3;   // the angles that face left on screen (down-left, up-left)
// An animal's <svg>, filling whatever box it is put in.
const animalFit = (p, flip = false) => animalArt(p.pet, p.pcolour, flip).replace('width="200" height="200"', 'width="100%" height="100%"');

// The pet on the stage, on the monster's 400 x 720 board with its feet on the ground line (y = 690).
function petStage(p) {
  const [w, h, fx, fy] = PETBOX, z = 1.5 * PSIZES[p.psize];   // an animal stands about as tall as the monster
  return `<div class="${petClass(p)}" style="position:absolute;left:${200 - fx * z}px;top:${690 - fy * z}px;width:${w * z}px;height:${h * z}px">${animalFit(p)}</div>`;
}
// The monster on the stage, on the same board.
const monsterStage = p => `<div style="position:absolute;inset:0;transform:scale(${PSIZES[p.msize]});transform-origin:200px 690px">${monsterArt(p)}</div>`;
// A small picture of a saved pet, for its card.
const petMini = p => `<div class="${petClass(p)}" style="position:absolute;left:6%;top:6%;width:88%;height:88%;transform:none">${animalFit(p)}</div>`;
// A saved monster's card picture. Monsters come in very different heights, so once the card is on the page
// fitMonsters() crops each picture to the monster's own outline, which centres it in the card.
const monsterMini = p => `<div class="mfit" style="position:absolute;left:5%;top:5%;width:90%;height:90%;transform:none">${monsterArt(p)}</div>`;
function fitMonsters(root = document) {
  for (const svg of root.querySelectorAll(".mfit svg")) {
    const b = svg.getBBox(), pad = 8;
    if (!b.width) continue;
    svg.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
    svg.setAttribute("width", "100%"); svg.setAttribute("height", "100%");
  }
}
