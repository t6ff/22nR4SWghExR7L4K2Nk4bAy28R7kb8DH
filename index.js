const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder 
} = require('discord.js');

const fs = require('fs');
const path = './invites.json';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
});

// 🔥 TOKEN din Railway
const TOKEN = process.env.TOKEN;

// ---------------- INVITES DB ----------------

function loadInvites() {
    if (!fs.existsSync(path)) return {};
    return JSON.parse(fs.readFileSync(path));
}

function saveInvites(data) {
    fs.writeFileSync(path, JSON.stringify(data, null, 2));
}

let invitesDB = loadInvites();

// ---------------- READY ----------------

client.once('ready', async () => {
    console.log(`Online ca ${client.user.tag}`);

    for (const guild of client.guilds.cache.values()) {
        const invites = await guild.invites.fetch();

        invitesDB[guild.id] = {};

        invites.forEach(inv => {
            invitesDB[guild.id][inv.code] = inv.uses;
        });
    }

    saveInvites(invitesDB);

    // 🔥 RULES (o singură dată)
    const guild = client.guilds.cache.first();
    const channel = guild.channels.cache.find(c => c.name === 'rules');

    if (channel) {
        const messages = await channel.messages.fetch({ limit: 10 });
        const exists = messages.find(m => m.author.id === client.user.id);

        if (!exists) {
            const embed = new EmbedBuilder()
                .setColor('#2b2d31')
                .setTitle(' Server Rules')
                .setDescription(
                    '**1.** No spam\n' +
                    '**2.** Respect everyone\n' +
                    '**3.** No toxicity\n' +
                    '**4.** Follow staff\n' +
                    '**5.** No ads\n\n' +
                    ' Breaking rules = ban'
                )
                .setImage('https://files.catbox.moe/0cfp09.gif');

            channel.send({
                content: ' Rules ',
                embeds: [embed]
            });

            console.log("Rules trimis");
        }
    }
});

// ---------------- JOIN ----------------

client.on('guildMemberAdd', async (member) => {
    const channel = member.guild.channels.cache.find(c => c.name === 'welcome');
    if (!channel) return;

    const newInvites = await member.guild.invites.fetch();
    const oldInvites = invitesDB[member.guild.id];

    let inviter = null;

    newInvites.forEach(inv => {
        const oldUses = oldInvites?.[inv.code] || 0;

        if (inv.uses > oldUses) {
            inviter = inv.inviter;
        }
    });

    // update DB
    invitesDB[member.guild.id] = {};
    newInvites.forEach(inv => {
        invitesDB[member.guild.id][inv.code] = inv.uses;
    });

    saveInvites(invitesDB);

    // 🔥 FIX: invit count real
    let inviteCount = 0;

    if (inviter) {
        newInvites.forEach(inv => {
            if (inv.inviter && inv.inviter.id === inviter.id) {
                inviteCount = inv.uses;
            }
        });
    }

    const embed = new EmbedBuilder()
        .setColor('#2b2d31')
        .setTitle('🎉 Bine ai venit!')
        .setDescription(
            `Salut <@${member.id}>\n\n` +
            `inv by: **${inviter ? inviter.username : 'unknown'}** (${inviteCount})`
        )
        .setImage('https://files.catbox.moe/0cfp09.gif')
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: 'Enjoy your stay!' });

    channel.send({
        content: `Bine ai venit <@${member.id}> 👋`,
        embeds: [embed]
    });

    // 🔥 ROLE
    const role = member.guild.roles.cache.find(r => r.name === 'role');
    if (role) member.roles.add(role);

    // 🔥 ACCESS
    if (inviteCount >= 2) {
        const access = member.guild.roles.cache.find(r => r.name === 'access');
        if (access) member.roles.add(access);
    }
});

// ---------------- LEAVE ----------------

client.on('guildMemberRemove', async (member) => {
    const channel = member.guild.channels.cache.find(c => c.name === 'welcome');
    if (!channel) return;

    const embed = new EmbedBuilder()
        .setColor('#2b2d31')
        .setTitle('👋 La revedere!')
        .setDescription(`**${member.user.tag}** a părăsit serverul.`)
        .setImage('https://files.catbox.moe/0cfp09.gif')
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: 'Goodbye!' });

    channel.send({
        content: `<@${member.user.id}> a ieșit de pe server.`,
        embeds: [embed]
    });
});

// ---------------- START ----------------

client.login('MTQ4NjE3MzcwMzI1MDExNjY4OA.GRF9dj.6tSVWGmvULJIfrLB9NzevnUjwBOFxCFSAIuIFE');