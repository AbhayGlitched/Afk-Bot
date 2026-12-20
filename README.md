# Afk-Bot

Small Mineflayer bots for a local Minecraft server.

## Scripts

- `joinServer.js`: joins the server and follows the player `glitchoff`. It checks for nearby hostile mobs and attacks them.
- `enemy.js`: joins the server and attacks configured target players when they are within range.
- `joinServer copy.js`: older copy of the join script kept in the repo.
- `de.c`: placeholder file.

## Requirements

- Node.js
- A Minecraft server running locally

## Setup

```bash
npm install
```

## Configuration

Both bot scripts currently use local server settings:

```js
host: 'localhost'
port: 1111
```

Update `serverOptions` in the script you run if your server uses different values.

- `joinServer.js` follows and protects the player name `glitchoff`.
- `enemy.js` targets the names in `targetPlayers`.

## Run

```bash
node joinServer.js
node enemy.js
```

## Notes

- These bots are meant for a local/private server.
- Stop the bot with `Ctrl+C` in the terminal.
