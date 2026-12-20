# Afk-Bot

Small Mineflayer bots for a local Minecraft server.

## Scripts

- `joinServer.js`: joins the server, follows the configured master player, and attacks nearby hostile mobs.
- `enemy.js`: joins the server and attacks configured target players when they are within range.

## Requirements

- Node.js
- A Minecraft server running locally

## Setup

```bash
npm install
```

## Configuration

Edit `config.json`:

```json
{
  "host": "localhost",
  "port": 1111,
  "username": "",
  "auth": "offline",
  "master": "glitchoff",
  "targets": ["glitchoff", "abhinaycraft"],
  "autoReconnectSeconds": 5
}
```

You can also override values with environment variables:

- `MC_HOST`
- `MC_PORT`
- `MC_USERNAME`
- `MC_MASTER`

## Run

```bash
npm run start
npm run enemy
```

## Notes

- These bots are meant for a local/private server.
- `joinServer.js` will try to reconnect after disconnect when `autoReconnectSeconds` is greater than 0.
- Stop the bot with `Ctrl+C` in the terminal.
