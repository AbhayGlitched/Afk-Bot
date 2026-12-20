function formatStatus(bot, master) {
  return {
    username: bot?.username || "unknown",
    master: master || "unknown",
    health: bot?.health ?? null,
    food: bot?.food ?? null,
  };
}

function logStatus(bot, master, reason = "status") {
  const status = formatStatus(bot, master);
  console.log(
    `[${reason}] user=${status.username} master=${status.master} health=${status.health ?? "n/a"} food=${status.food ?? "n/a"}`
  );
  return status;
}

module.exports = { formatStatus, logStatus };
