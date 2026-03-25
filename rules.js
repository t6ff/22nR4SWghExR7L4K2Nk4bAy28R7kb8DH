const { EmbedBuilder } = require('discord.js');

module.exports = (client) => {
    client.once('ready', async () => {

        const guild = client.guilds.cache.first();
        if (!guild) return;

        const channel = guild.channels.cache.find(c => c.name === 'rules');
        if (!channel) {
            console.log("❌ Canalul rules nu există");
            return;
        }

        // verificăm dacă există deja mesaj de la bot
        const messages = await channel.messages.fetch({ limit: 5 });
        const existing = messages.find(m => m.author.id === client.user.id);

        if (existing) {
            console.log("✅ Rules există deja");
            return;
        }

        const embed = new EmbedBuilder()
            .setColor('#2b2d31')
            .setTitle('📜 Server Rules')
            .setDescription(
                '**1.** No spam\n' +
                '**2.** Respect everyone\n' +
                '**3.** No toxicity\n' +
                '**4.** Follow staff\n' +
                '**5.** No ads\n\n' +
                '📌 Breaking rules = ban'
            )
            .setImage('https://files.catbox.moe/pw589k.gif');

        await channel.send({
            content: '📢 Rules below 👇',
            embeds: [embed]
        });

        console.log("✅ Rules trimis");
    });
};