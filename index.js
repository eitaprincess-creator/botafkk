import {
  ActivityType,
  Client,
  Events,
  GatewayIntentBits,
} from "discord.js";
import {
  entersState,
  getVoiceConnection,
  joinVoiceChannel,
  VoiceConnectionStatus,
} from "@discordjs/voice";
import "dotenv/config";

const token = process.env.DISCORD_TOKEN;

if (!token || token === "your_bot_token_here") {
  console.error(
    "Missing DISCORD_TOKEN. Copy .env.example to .env and set your Discord bot token."
  );
  process.exit(1);
}

const allowedStatuses = new Set(["online", "idle", "dnd", "invisible"]);
const defaultStatus = allowedStatuses.has(process.env.AFK_STATUS)
  ? process.env.AFK_STATUS
  : "idle";
const defaultMessage = process.env.AFK_MESSAGE?.trim() || "AFK";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
  ],
});

function setAfkPresence(user, status, message) {
  const safeStatus = allowedStatuses.has(status) ? status : defaultStatus;
  const safeMessage = message?.trim() || defaultMessage;
  user.setPresence({
    status: safeStatus,
    activities: [{ name: safeMessage, type: ActivityType.Playing }],
  });
  return { status: safeStatus, message: safeMessage };
}

function getVoiceChannelForMember(message) {
  const voiceChannel = message.member?.voice?.channel;
  if (!voiceChannel) {
    return { error: "Join a voice channel first, then type `!jol`." };
  }
  return { channel: voiceChannel };
}

async function joinVoice(message, channel) {
  const existing = getVoiceConnection(message.guildId);
  if (existing && existing.joinConfig.channelId === channel.id) {
    return { already: true };
  }

  const connection = joinVoiceChannel({
    channelId: channel.id,
    guildId: message.guildId,
    adapterCreator: message.guild.voiceAdapterCreator,
    selfDeaf: true,
  });

  try {
    await entersState(connection, VoiceConnectionStatus.Ready, 15_000);
    return { joined: true };
  } catch (error) {
    connection.destroy();
    throw error;
  }
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`AFK bot logged in as ${readyClient.user.tag}`);

  const initial = setAfkPresence(readyClient.user, defaultStatus, defaultMessage);
  console.log(`Presence set: ${initial.status} | Playing ${initial.message}`);
  console.log("Text command ready: !jol (join your voice channel and set AFK)");
  console.log("The bot is now AFK. Keep this process running to stay online.");
});

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;
  if (message.content.trim().toLowerCase() !== "!jol") return;

  try {
    setAfkPresence(client.user, defaultStatus, defaultMessage);

    const target = getVoiceChannelForMember(message);
    if (target.error) {
      await message.reply(target.error).catch(() => {});
      return;
    }

    await joinVoice(message, target.channel);
    await message.delete().catch(() => {});
  } catch (error) {
    console.error("!jol error:", error);
    await message
      .reply(
        "Could not join the voice channel. Check that I have **Connect** and **Speak** permissions there."
      )
      .catch(() => {});
  }
});

client.on("error", (error) => {
  console.error("Discord client error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
});

client.login(token).catch((error) => {
  console.error("Login failed:", error?.message || error);
  console.error("Check that your DISCORD_TOKEN is valid and the bot exists.");
  process.exit(1);
});
