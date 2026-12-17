const { Arm, Knife, Sword, Bow, Staff, LongBow, Axe, StormStaff } = require('./weapons');

class Player {
  constructor(position, name) {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range || distance <= 0) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - Math.max(0, damage));
    return this;
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(this.speed, Math.max(0, Math.abs(distance)));
    return this;
  }

  moveRight(distance) {
    this.position += Math.min(this.speed, Math.max(0, Math.abs(distance)));
    return this;
  }

  move(distance) {
    return distance < 0 ? this.moveLeft(distance) : this.moveRight(distance);
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.checkWeapon();
      return 'blocked';
    }

    if (this.dodged()) {
      return 'dodged';
    }

    this.takeDamage(damage);
    return 'hit';
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return this.weapon;
    }

    this.weapon = this.weapon instanceof Knife ? new Arm() : new Knife();
    return this.weapon;
  }

  tryAttack(enemy) {
    if (!enemy || enemy.isDead() || this.isDead()) {
      return 0;
    }

    this.checkWeapon();
    const gap = Math.abs(this.position - enemy.position);
    const distance = Math.max(1, gap);

    if (distance > this.weapon.range) {
      return 0;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    const damage = this.getDamage(distance) * (gap === 0 ? 2 : 1);
    this.checkWeapon();

    if (gap === 0) {
      enemy.position += 1;
    }

    enemy.takeAttack(damage);
    return damage;
  }

  chooseEnemy(players) {
    return players.filter((player) => player !== this && !player.isDead())
      .reduce((weakest, player) => !weakest || player.life < weakest.life ? player : weakest, null);
  }

  moveToEnemy(enemy) {
    if (enemy) {
      this.move(enemy.position - this.position);
    }

    return this.position;
  }

  turn(players) {
    if (this.isDead()) {
      return null;
    }

    const enemy = this.chooseEnemy(players);
    if (!enemy) {
      return null;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
    return enemy;
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.maxLife = 120;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (this.life < this.maxLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      this.magic = Math.max(0, this.magic - Math.max(0, damage));
      return this;
    }

    return super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range || distance <= 0) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }

  moveToEnemy(enemy) {
    if (enemy && Math.abs(enemy.position - this.position) > this.weapon.range) {
      super.moveToEnemy(enemy);
    }

    return this.position;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (this.magic > 50) {
      this.magic = Math.max(0, this.magic - 12);
      return super.takeDamage(damage / 2);
    }

    return super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.maxLife = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitsTaken = 0;
  }

  takeDamage(damage) {
    this.hitsTaken += 1;
    const reduced = this.hitsTaken % 6 === 0 && this.getLuck() > 0.5;
    return super.takeDamage(reduced ? damage / 2 : damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    if (distance > this.weapon.range || distance <= 0) {
      return 0;
    }

    const luck = this.getLuck();
    const damage = (this.attack + this.weapon.getDamage()) * luck / distance;
    return this.magic > 0 && luck > 0.6 ? damage * 1.5 : damage;
  }
}

module.exports = { Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge };
