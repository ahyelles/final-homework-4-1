const {
  Weapon, Arm, Bow, Sword, Knife, Staff, LongBow, Axe, StormStaff,
  Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge, play
} = require('../src');

afterEach(() => jest.restoreAllMocks());

test('оружие изнашивается, теряет силу и заменяется', () => {
  const bow = new Bow();
  expect(bow.getDamage()).toBe(10);
  bow.takeDamage(140);
  expect(bow.getDamage()).toBe(10);
  bow.takeDamage(1);
  expect(bow.getDamage()).toBe(5);
  bow.takeDamage(1000);
  expect(bow.isBroken()).toBe(true);
  expect(bow.getDamage()).toBe(0);
  expect(new Arm().takeDamage(50).durability).toBe(Infinity);
  expect(new Weapon('Старый меч', 20, 10, 1).initDurability).toBe(10);
});

test('характеристики наследуемых видов оружия', () => {
  expect(new Sword().attack).toBe(25);
  expect(new Knife().durability).toBe(300);
  expect(new Staff().range).toBe(2);
  expect(new LongBow()).toMatchObject({ attack: 15, range: 4, durability: 200 });
  expect(new Axe()).toMatchObject({ attack: 27, durability: 800, initDurability: 800 });
  expect(new StormStaff()).toMatchObject({ attack: 10, range: 3 });
});

test('классы персонажей получают заданные характеристики', () => {
  expect(new Player(1, 'Игрок')).toMatchObject({ life: 100, magic: 20, position: 1 });
  expect(new Warrior(1, 'Воин').weapon).toBeInstanceOf(Sword);
  expect(new Archer(1, 'Лучник')).toMatchObject({ life: 80, magic: 35, agility: 10 });
  expect(new Mage(1, 'Маг')).toMatchObject({ life: 70, magic: 100 });
  expect(new Dwarf(1, 'Гном').weapon).toBeInstanceOf(Axe);
  expect(new Crossbowman(1, 'Арбалетчик').weapon).toBeInstanceOf(LongBow);
  expect(new Demiurge(1, 'Демиург').weapon).toBeInstanceOf(StormStaff);
});

test('урон и пределы жизни', () => {
  jest.spyOn(Math, 'random').mockReturnValue(0.5);
  const player = new Player(0, 'Один');
  expect(player.getLuck()).toBeCloseTo(0.6);
  expect(player.getDamage(1)).toBeCloseTo(6.6);
  expect(player.getDamage(2)).toBe(0);
  player.takeDamage(1000);
  expect(player.life).toBe(0);
  expect(player.isDead()).toBe(true);
  expect(new Archer(0, 'Лучник').getDamage(3)).toBeCloseTo(9);
});

test('особенности воина, мага, гнома и демиурга', () => {
  const warrior = new Warrior(0, 'Воин');
  jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);
  warrior.takeDamage(70);
  warrior.takeDamage(5);
  expect([warrior.life, warrior.magic]).toEqual([50, 15]);

  const mage = new Mage(0, 'Маг');
  mage.takeDamage(50);
  expect([mage.life, mage.magic]).toEqual([45, 88]);
  mage.magic = 50;
  mage.takeDamage(10);
  expect(mage.life).toBe(35);

  const dwarf = new Dwarf(0, 'Гном');
  jest.spyOn(dwarf, 'getLuck').mockReturnValue(0.6);
  for (let i = 0; i < 6; i += 1) {
    dwarf.takeDamage(10);
  }
  expect(dwarf.life).toBe(75);

  const demiurge = new Demiurge(0, 'Демиург');
  jest.spyOn(demiurge, 'getLuck').mockReturnValue(0.7);
  expect(demiurge.getDamage(1)).toBeCloseTo(16.8);
});

test('движение ограничено скоростью', () => {
  const warrior = new Warrior(6, 'Воин');
  warrior.moveLeft(5);
  expect(warrior.position).toBe(4);
  warrior.moveRight(2);
  warrior.move(-1);
  expect(warrior.position).toBe(5);
});

test('блок, уклонение и попадание', () => {
  const player = new Player(0, 'Цель');
  jest.spyOn(player, 'isAttackBlocked').mockReturnValueOnce(true).mockReturnValue(false);
  jest.spyOn(player, 'dodged').mockReturnValueOnce(true).mockReturnValue(false);
  player.weapon = new Sword();
  expect(player.takeAttack(10)).toBe('blocked');
  expect(player.weapon.durability).toBe(490);
  expect(player.takeAttack(10)).toBe('dodged');
  expect(player.takeAttack(10)).toBe('hit');
  expect(player.life).toBe(90);
});

test('износ основного оружия и ножа', () => {
  const warrior = new Warrior(0, 'Воин');
  warrior.weapon.takeDamage(500);
  warrior.checkWeapon();
  expect(warrior.weapon).toBeInstanceOf(Knife);
  warrior.weapon.takeDamage(300);
  warrior.checkWeapon();
  expect(warrior.weapon).toBeInstanceOf(Arm);
});

test('атака в упор отбрасывает цель вправо', () => {
  const attacker = new Warrior(0, 'Атакующий');
  const defender = new Player(0, 'Цель');
  jest.spyOn(attacker, 'getLuck').mockReturnValue(1);
  jest.spyOn(defender, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(defender, 'dodged').mockReturnValue(false);
  expect(attacker.tryAttack(defender)).toBe(70);
  expect(defender.position).toBe(1);
  expect(defender.life).toBe(30);
  expect(attacker.weapon.durability).toBe(490);
});

test('выбор слабого противника, ход и победитель', () => {
  const strong = new Warrior(0, 'Воин');
  const weak = new Player(2, 'Игрок');
  const third = new Mage(4, 'Маг');
  weak.life = 3;
  expect(strong.chooseEnemy([strong, weak, third])).toBe(weak);
  jest.spyOn(strong, 'getLuck').mockReturnValue(1);
  jest.spyOn(weak, 'isAttackBlocked').mockReturnValue(false);
  jest.spyOn(weak, 'dodged').mockReturnValue(false);
  expect(strong.turn([strong, weak, third])).toBe(weak);
  expect(weak.isDead()).toBe(true);
  third.takeDamage(1000);
  expect(play([strong, weak, third])).toBe(strong);
  expect(play([])).toBeNull();
});

test('бой ограничен числом раундов', () => {
  const first = new Player(0, 'Первый');
  const second = new Player(10000, 'Второй');
  const messages = [];
  expect(play([first, second], { maxRounds: 2, log: (message) => messages.push(message) })).toBeNull();
  expect(messages).toHaveLength(4);
});
