const { Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge, play } = require('./src');

const players = [
  new Warrior(0, 'Алёша'),
  new Archer(4, 'Леголас'),
  new Mage(8, 'Гендальф'),
  new Dwarf(12, 'Гимли'),
  new Crossbowman(16, 'Робин'),
  new Demiurge(20, 'Мерлин')
];

const winner = play(players, { log: console.log });
console.log(winner ? `Победитель ${winner.name}` : 'Победитель не определён');
