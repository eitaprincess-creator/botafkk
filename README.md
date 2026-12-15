# Discord AFK Bot

A small Discord bot that stays online with an idle/AFK presence and no activity text. Type `!jol` in any text channel and it will join the voice channel you are in.

## Setup

1. **Create a Discord bot**
   - Go to the [Discord Developer Portal](https://discord.com/developers/applications).
   - Create a new application, then open the **Bot** tab and create a bot.
   - Copy the bot token.
   - On the Bot tab, enable **Message Content Intent** (needed to read `!jol`).

2. **Configure the bot**
   - Copy `.env.example` to `.env`.
   - Put your token in `.env`:

     ```env
     DISCORD_TOKEN=your_real_bot_token_here
     AFK_STATUS=idle
     ```

   - The bot shows **no activity** (no "Playing AFK").

3. **Install dependencies** (already installed if this folder was just set up)

   ```powershell
   npm install
   ```

4. **Invite the bot to your server**
   - In the Developer Portal, go to **OAuth2 > URL Generator**.
   - Select the `bot` scope.
   - Add these bot permissions: **Connect**, **Speak**, and **Send Messages** / **Read Message History** in the text channels where you want to use `!jol`.
   - Open the generated URL and invite the bot to your server.

## Run

```powershell
npm start
```

When it connects, you'll see something like:

```text
AFK bot logged in as YourBot#1234
Presence set: idle with no activity
Text command ready: !jol (join your voice channel and set AFK)
The bot is now AFK. Keep this process running to stay online.
```

Keep the terminal/window open. If you close it, the bot goes offline.

## Command

- `!jol` — makes the bot join the voice channel you are currently in and sets its AFK presence. The `!jol` message is deleted automatically after the bot joins, so no confirmation appears in chat. If you are not in a voice channel or joining fails, you get a short error message.

The AFK status comes from `.env` (`AFK_STATUS`) so the command stays simple — just `!jol`.

## Notes

- This uses a **Discord bot token** (not a user account). Automating a personal user account (self-botting) violates Discord's Terms of Service.
- To keep the bot online 24/7, run it on a machine/server that stays on, or use a process manager like `pm2`.
