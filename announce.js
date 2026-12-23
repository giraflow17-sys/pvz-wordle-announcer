
const fs = require("fs");

async function main() {
  const webhook = process.env.DISCORD_WEBHOOK_URL;

  if (!webhook) {
    throw new Error("Falta configurar el webhook de Discord.");
  }

  const response = await fetch(
    "https://pvzwordletube.lovable.app/api/public/daily-status"
  );

  if (!response.ok) {
    throw new Error(`Error de API: ${response.status}`);
  }

  const data = await response.json();

  const now = Date.parse(data.serverTime);
  const available = Date.parse(data.availableAt);

  if (!Number.isFinite(now) || !Number.isFinite(available)) {
    throw new Error("Fechas inválidas.");
  }

  if (now < available) {
    console.log("Los retos aún no están disponibles.");
    return;
  }

  const ids = data.challenges.map(item => item.challengeId);

  if (ids.length === 0) {
    throw new Error("No hay retos disponibles.");
  }

  const stateFile = "sent.json";
  let sent = [];

  if (fs.existsSync(stateFile)) {
    sent = JSON.parse(
      fs.readFileSync(stateFile, "utf8")
    ).sent || [];
  }

  if (ids.every(id => sent.includes(id))) {
    console.log("Los retos de hoy ya fueron anunciados.");
    return;
  }

  const roleId = "1585121710582005922";

  const message = {
    username: "WordleBot 🌻",
    content:
      `<@&${roleId}>\n\n` +
      "🌻 **¡NUEVOS RETOS DIARIOS!**\n\n" +
      "¡Ya están disponibles los desafíos de hoy!\n\n" +
      "🧟 Reto de Tubers\n" +
      "🌱 Reto de Plantas\n\n" +
      "¡Entra y demuestra cuánto sabes de PvZ!\n\n" +
      "🎮 https://pvzwordletube.lovable.app",
    allowed_mentions: {
      parse: [],
      roles: [roleId]
    }
  };

  const discord = await fetch(webhook, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(message)
  });

  if (!discord.ok) {
    throw new Error(`Error de Discord: ${discord.status}`);
  }

  sent = [...new Set([...sent, ...ids])];

  fs.writeFileSync(
    stateFile,
    JSON.stringify({ sent }, null, 2)
  );

  console.log("Anuncio enviado correctamente.");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
