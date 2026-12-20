const mineflayer = require('mineflayer');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');
const minecraftData = require('minecraft-data');
const pvp = require('mineflayer-pvp').plugin;
const fs = require('fs');
const path = require('path');

function loadConfig() {
  const configPath = path.join(__dirname, 'config.json');
  const defaults = {
    host: 'localhost',
    port: 1111,
    username: '',
    auth: 'offline',
    targets: ['glitchoff', 'abhinaycraft'],
  };

  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    return { ...defaults, ...JSON.parse(raw) };
  } catch (err) {
    console.warn(`Could not read config.json, using defaults: ${err.message}`);
    return defaults;
  }
}

const config = loadConfig();

function generateRandomUsername() {
  const adjectives = ['Dark', 'Evil', 'Angry', 'Aggressive', 'Fierce', 'Vicious'];
  const nouns = ['Warrior', 'Bandit', 'Enemy', 'Hunter', 'Fighter', 'Assailant'];
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const number = Math.floor(Math.random() * 1000);
  return `${adjective}${noun}${number}`;
}

const serverOptions = {
  host: process.env.MC_HOST || config.host,
  port: Number(process.env.MC_PORT || config.port),
  username: process.env.MC_USERNAME || config.username || generateRandomUsername(),
  auth: config.auth || 'offline',
  version: config.version || false,
};

const bot = mineflayer.createBot(serverOptions);
bot.loadPlugin(pathfinder);
bot.loadPlugin(pvp);

const attackRadius = 10;
const targetPlayers = Array.isArray(config.targets) && config.targets.length > 0
  ? config.targets
  : ['glitchoff', 'abhinaycraft'];

async function equipWeapon() {
  const weapon = bot.inventory.items().find(item => item.name.includes('sword') || item.name.includes('axe'));
  if (weapon) {
    try {
      await bot.equip(weapon, 'hand');
      bot.chat(`Equipped ${weapon.displayName}`);
    } catch (err) {
      console.error('Failed to equip weapon:', err);
    }
  }
}

function findNearestPlayer() {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const name of targetPlayers) {
    const player = bot.players[name];
    if (!player || !player.entity) continue;
    const distance = bot.entity.position.distanceTo(player.entity.position);
    if (distance <= attackRadius && distance < nearestDistance) {
      nearest = player.entity;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function engageInCombat() {
  const targetEntity = findNearestPlayer();
  if (targetEntity) {
    bot.chat(`Engaging in combat with ${targetEntity.username}`);
    bot.pvp.attack(targetEntity);
  } else {
    bot.pvp.stop();
  }
}

bot.on('login', () => {
  console.log(`Enemy Bot logged in as ${bot.username}`);
});

let combatInterval = null;

bot.on('spawn', async () => {
  console.log('Enemy Bot has spawned.');
  await equipWeapon();
  if (!combatInterval) {
    combatInterval = setInterval(engageInCombat, 1000);
  }
});

bot.on('playerJoined', async (player) => {
  if (targetPlayers.includes(player.username)) {
    console.log(`${player.username} joined the server. Preparing for combat...`);
    await equipWeapon();
  }
});

bot.on('playerLeft', (player) => {
  if (targetPlayers.includes(player.username)) {
    bot.pvp.stop();
    bot.chat(`${player.username} left. Stopping combat.`);
  }
});

bot.on('chat', (username, message) => {
  if (username === bot.username) return;
  if (message === 'stop') {
    bot.pvp.stop();
    bot.chat('Stopped attacking.');
  }
});

bot.on('kicked', (reason) => {
  console.log('Enemy Bot was kicked:', reason);
});

bot.on('error', (err) => {
  console.error('An error occurred:', err);
});

bot.on('end', () => {
  console.log('Enemy Bot disconnected from the server.');
});
