// ═══════════════════════════════════════════════════
//   BOT DISCORD — RECRUTEMENT N.S.O. — COMPLEXE NOVA
//   Hébergement : Replit (Node.js)
//   Commandes   : boutons Accepter / À voir / Refuser
// ═══════════════════════════════════════════════════

const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Events } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: ['CHANNEL'], // nécessaire pour les DMs
});

// ─── CONFIG — À REMPLIR ───────────────────────────
const CONFIG = {
  TOKEN:          process.env.DISCORD_TOKEN,          // token bot (secret Replit)
  COLONEL_ROLE_ID: process.env.COLONEL_ROLE_ID,       // ID du rôle @Colonel
  RECRUTEMENT_CHANNEL_ID: process.env.CHANNEL_ID,     // ID du salon #recrutement
};
// ─────────────────────────────────────────────────

// Messages MP selon décision
const MP_MESSAGES = {
  accepte: {
    color: 0x1e9455,
    title: '✅ [N.S.O.] — CANDIDATURE ACCEPTÉE',
    desc: `Félicitations, Agent.

Votre dossier a été examiné par le Bureau du Colonel et votre candidature a été **acceptée**.

Vous allez être contacté très prochainement par un officier N.S.O. pour organiser votre intégration et débuter la **Phase 01 — Théorie & Protocoles Nova**.

En attendant : discrétion absolue.

> *"Discipline. Force. Confinement."*
> — Central N.S.O.`,
  },
  entretien: {
    color: 0xFF8C00,
    title: '🟠 [N.S.O.] — CONVOCATION À UN ENTRETIEN',
    desc: `Agent,

Votre dossier a retenu l'attention du Bureau du Colonel. Cependant, avant toute décision finale, nous souhaitons vous convoquer à un **entretien oral** avec un officier N.S.O.

Un membre de l'encadrement va vous contacter prochainement pour fixer la date et l'heure de cet entretien.

Préparez-vous à défendre votre candidature.

> *"Discipline. Force. Confinement."*
> — Central N.S.O.`,
  },
  refuse: {
    color: 0xb52a1e,
    title: '❌ [N.S.O.] — CANDIDATURE REFUSÉE',
    desc: `Agent,

Après examen de votre dossier, le Bureau du Colonel a décidé de **ne pas retenir votre candidature** à cette date.

Cette décision peut être motivée par le niveau d'expérience, la qualité des réponses ou les besoins actuels de l'unité. Vous pourrez soumettre une nouvelle candidature après un délai de **30 jours**.

Continuez à progresser.

> *"Discipline. Force. Confinement."*
> — Central N.S.O.`,
  },
};

// ─── BOT PRÊT ─────────────────────────────────────
client.once(Events.ClientReady, () => {
  console.log(`✅ Bot N.S.O. connecté en tant que : ${client.user.tag}`);
  client.user.setPresence({
    activities: [{ name: 'Dossiers N.S.O. | Complexe Nova', type: 3 }],
    status: 'online',
  });
});

// ─── RÉCEPTION D'UN DOSSIER (message webhook entrant) ─
// Le site envoie un webhook → le bot écoute le salon et
// ajoute les boutons au dernier message reçu.
// On utilise un endpoint HTTP Express pour recevoir les
// données du formulaire directement et poster l'embed+boutons.

const express = require('express');
const app = express();
app.use(express.json());

// Keepalive pour Replit
app.get('/', (req, res) => res.send('🟢 Bot N.S.O. opérationnel.'));

// ─── ENDPOINT : reçoit les données du formulaire ──
app.post('/candidature', async (req, res) => {
  try {
    const d = req.body;

    const channel = await client.channels.fetch(CONFIG.RECRUTEMENT_CHANNEL_ID);
    if (!channel) return res.status(404).json({ error: 'Salon introuvable' });

    const embed = new EmbedBuilder()
      .setTitle('🛡️ [CENTRAL N.S.O.] - DOSSIER DE RECRUTEMENT ENTRANT')
      .setColor(0xFF8C00)
      .setDescription('Un nouveau dossier a été soumis au Central N.S.O. — Décision en attente.')
      .addFields(
        { name: '▸ Nom_RP',         value: `\`\`\`${d.nomRP || '—'}\`\`\``,     inline: true  },
        { name: '▸ Matricule',       value: `\`\`\`${d.matricule || '—'}\`\`\``, inline: true  },
        { name: '▸ Age IRL',         value: `\`\`\`${d.age || '—'} ans\`\`\``,   inline: true  },
        { name: '▸ Discord',         value: `\`\`\`${d.discord || '—'}\`\`\``,   inline: true  },
        { name: '▸ Ancienne Unité',  value: `\`\`\`${d.unite || '—'}\`\`\``,     inline: true  },
        { name: '\u200B', value: '\u200B', inline: false },
        { name: '🔷 Q1 — Devise N.S.O.',        value: trunc(d.q1,  400) || '—', inline: false },
        { name: '🔷 Q2 — Commandement FIM',      value: trunc(d.q2,  400) || '—', inline: false },
        { name: '🔷 Q3 — Zones de patrouille',   value: trunc(d.q3,  500) || '—', inline: false },
        { name: '⚡ Scénario — Interrogatoire',  value: trunc(d.scTorture,  550) || '—', inline: false },
        { name: '🔍 Scénario — Trahison interne',value: trunc(d.scTrahison, 550) || '—', inline: false },
        { name: '🚧 Scénario — Base Extérieure', value: trunc(d.scForce,    550) || '—', inline: false },
      )
      .setFooter({ text: `Unité N.S.O. — Discipline | Force | Confinement  •  ${d.dossierId || 'NSO-???'}  •  ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}` });

    // Boutons
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`accepte__${d.discord}__${d.nomRP}`)
        .setLabel('✅  ACCEPTER')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`entretien__${d.discord}__${d.nomRP}`)
        .setLabel('🟠  À VOIR EN ENTRETIEN')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`refuse__${d.discord}__${d.nomRP}`)
        .setLabel('❌  REFUSER')
        .setStyle(ButtonStyle.Danger),
    );

    // Ping @Colonel
    const pingMsg = CONFIG.COLONEL_ROLE_ID
      ? `<@&${CONFIG.COLONEL_ROLE_ID}> — Nouveau dossier reçu.`
      : '— Nouveau dossier reçu.';

    await channel.send({ content: pingMsg, embeds: [embed], components: [row] });

    res.json({ ok: true });
  } catch (err) {
    console.error('Erreur /candidature :', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── INTERACTION BOUTONS ───────────────────────────
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isButton()) return;

  const [decision, discordTag, nomRP] = interaction.customId.split('__');
  if (!['accepte', 'entretien', 'refuse'].includes(decision)) return;

  const cfg = MP_MESSAGES[decision];
  const officier = interaction.user.username;

  // 1. Modifier l'embed original — ajouter le verdict
  const originalEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
  const labels = { accepte: '✅ ACCEPTÉ', entretien: '🟠 ENTRETIEN', refuse: '❌ REFUSÉ' };
  originalEmbed
    .setColor(cfg.color)
    .addFields({ name: '─── DÉCISION ───', value: `**${labels[decision]}**\nTraité par : ${officier}`, inline: false });

  // Désactiver les boutons
  const disabledRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('d1').setLabel('✅  ACCEPTER').setStyle(ButtonStyle.Success).setDisabled(true),
    new ButtonBuilder().setCustomId('d2').setLabel('🟠  À VOIR EN ENTRETIEN').setStyle(ButtonStyle.Primary).setDisabled(true),
    new ButtonBuilder().setCustomId('d3').setLabel('❌  REFUSER').setStyle(ButtonStyle.Danger).setDisabled(true),
  );

  await interaction.message.edit({ embeds: [originalEmbed], components: [disabledRow] });

  // 2. Envoyer un MP au candidat si on a son Discord
  let mpStatus = '';
  if (discordTag && discordTag !== 'undefined' && discordTag !== '—') {
    try {
      // Cherche l'utilisateur par son tag (username#0000) ou ID
      let targetUser = null;

      // Si c'est un ID numérique
      if (/^\d{17,20}$/.test(discordTag)) {
        targetUser = await client.users.fetch(discordTag).catch(() => null);
      } else {
        // Cherche dans tous les membres du guild par username
        const guilds = client.guilds.cache;
        for (const [, guild] of guilds) {
          await guild.members.fetch(); // charge les membres
          const member = guild.members.cache.find(
            m => m.user.tag === discordTag || m.user.username === discordTag
          );
          if (member) { targetUser = member.user; break; }
        }
      }

      if (targetUser) {
        const mpEmbed = new EmbedBuilder()
          .setTitle(cfg.title)
          .setColor(cfg.color)
          .setDescription(cfg.desc)
          .setFooter({ text: `Dossier traité par ${officier} — Complexe Nova` })
          .setTimestamp();

        await targetUser.send({ embeds: [mpEmbed] });
        mpStatus = `MP envoyé à ${discordTag}`;
      } else {
        mpStatus = `⚠️ Impossible de trouver l'utilisateur "${discordTag}" pour le MP.`;
      }
    } catch (err) {
      mpStatus = `⚠️ Erreur MP : ${err.message}`;
      console.error('Erreur MP :', err);
    }
  } else {
    mpStatus = 'Aucun Discord Tag renseigné — pas de MP envoyé.';
  }

  // 3. Répondre à l'officier
  await interaction.reply({
    content: `**Décision enregistrée : ${labels[decision]}**\nCandidat : \`${nomRP}\`\n${mpStatus}`,
    ephemeral: true,
  });
});

// ─── HELPERS ──────────────────────────────────────
function trunc(str, max) {
  if (!str) return '—';
  return str.length > max ? str.slice(0, max) + '…' : str;
}

// ─── DÉMARRAGE ────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🌐 Serveur Express actif sur le port ${PORT}`));

client.login(CONFIG.TOKEN);
