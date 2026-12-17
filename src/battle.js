function play(players, options = {}) {
  const maxRounds = options.maxRounds || 1000;
  const log = options.log || (() => {});

  for (let round = 1; round <= maxRounds; round += 1) {
    const active = players.filter((player) => !player.isDead());
    if (active.length <= 1) {
      return active[0] || null;
    }

    for (const player of [...active]) {
      if (player.isDead()) {
        continue;
      }

      const enemy = player.turn(players);
      if (enemy) {
        log(`${player.name} атакует ${enemy.name}. Здоровье цели ${enemy.life.toFixed(1)}.`);
      }
    }
  }

  return players.filter((player) => !player.isDead()).length === 1
    ? players.find((player) => !player.isDead()) : null;
}

module.exports = { play };
