function getReconnectDelaySeconds(config) {
  const value = Number(config?.autoReconnectSeconds ?? 5);
  if (Number.isNaN(value) || value < 0) return 5;
  return value;
}

function scheduleReconnect(startBot, config, logger = console) {
  const delay = getReconnectDelaySeconds(config);
  if (delay <= 0) {
    logger.log("Auto reconnect disabled.");
    return null;
  }

  logger.log(`Reconnecting in ${delay} seconds...`);
  return setTimeout(startBot, delay * 1000);
}

module.exports = { getReconnectDelaySeconds, scheduleReconnect };
