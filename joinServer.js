const mineflayer = require('mineflayer');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');
const minecraftData = require('minecraft-data');
const pvp = require('mineflayer-pvp').plugin;
const fs = require('fs');
const path = require('path');
const { logStatus } = require('./modules/status');
const { scheduleReconnect } = require('./modules/reconnect');

function loadConfig() {
  const configPath = path.join(__dirname, 'config.json');
  const defaults = {
    host: 'localhost',
    port: 1111,
    username: '',
    auth: 'offline',
    master: 'glitchoff',
    autoReconnectSeconds: 5,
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
  const adjectives = ['Fast', 'Smart', 'Mighty', 'Sneaky', 'Happy', 'Crazy', 'Brave'];
  const nouns = ['Bot', 'Explorer', 'Miner', 'Jumper', 'Runner', 'Digger', 'Guardian'];
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const number = Math.floor(Math.random() * 1000);
  return `${adjective}${noun}${number}`;
}

function startBot() {
  const serverOptions = {
    host: process.env.MC_HOST || config.host,
    port: Number(process.env.MC_PORT || config.port),
    username: process.env.MC_USERNAME || config.username || generateRandomUsername(),
    auth: config.auth || 'offline',
    version: config.version || false,
  };

  const master = process.env.MC_MASTER || config.master;
  const bot = mineflayer.createBot(serverOptions);
  bot.loadPlugin(pathfinder);
  bot.loadPlugin(pvp);

  function followMaster() {
    const mcData = minecraftData(bot.version);
    const movements = new Movements(bot, mcData);
    bot.pathfinder.setMovements(movements);

    const checkMasterEntity = () => {
      const player = bot.players[master];

      if (!player || !player.entity) {
        setTimeout(checkMasterEntity, 1000);
        return;
      }

      bot.chat(`Following ${master}`);
      const goal = new goals.GoalFollow(player.entity, 1);
      bot.pathfinder.setGoal(goal, true);
    };

    checkMasterEntity();
  }

  function protectMaster() {
    const attackRadius = 10;
    const player = bot.players[master];

    if (!player || !player.entity) return;

    const hostileMobs = ['zombie', 'skeleton', 'spider', 'creeper', 'witch', 'enderman', 'drowned', 'husk'];

    const nearbyHostileMob = bot.nearestEntity((entity) => {
      if (hostileMobs.includes(entity.name)) {
        const distance = entity.position.distanceTo(player.entity.position);
        return distance <= attackRadius;
      }
      return false;
    });

    if (nearbyHostileMob) {
      bot.chat(`Attacking ${nearbyHostileMob.name} to protect ${master}!`);
      bot.pvp.attack(nearbyHostileMob);
    }
  }

  bot.on('login', () => {
    console.log(`Bot logged in as ${bot.username}`);
  });

  bot.on('spawn', () => {
    console.log('Bot has spawned in the world.');
    logStatus(bot, master, 'spawn');
    followMaster();
  });

  bot.on('playerJoined', (player) => {
    if (player.username === master) {
      console.log(`${master} joined the server, following and protecting...`);
      followMaster();
    }
  });

  bot.on('respawn', () => {
    console.log('Bot respawned, resuming follow and protection...');
    logStatus(bot, master, 'respawn');
    followMaster();
  });

  setInterval(() => {
    protectMaster();
  }, 1000);

  bot.on('chat', (username, message) => {
    if (username === bot.username) return;
    console.log(`<${username}>: ${message}`);

    if (message === 'stop') {
      bot.pathfinder.setGoal(null);
      bot.chat('Stopped following.');
    }
  });

  bot.on('kicked', (reason) => {
    console.log('Bot was kicked:', reason);
  });

  bot.on('error', (err) => {
    console.error('An error occurred:', err);
  });

  bot.on('end', () => {
    console.log('Bot disconnected from the server.');
    scheduleReconnect(startBot, config, console);
  });
}

startBot();
