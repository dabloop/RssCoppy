const mongoose = require('mongoose');

const webhookSchema = new mongoose.Schema({
    feed_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Feed', required: true },
    url: {
        type: String,
        required: true
    },
    type: {
        type: String,
        default: "discord"
    }
});

module.exports = mongoose.model('Webhook', webhookSchema);