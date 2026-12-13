const mongoose = require('mongoose');

const feedSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: String,
    color: {
        type: String,
        default: "#7a8aff"
    },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Site' }],
    webhooks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Webhook' }]
});

module.exports = mongoose.model('Feed', feedSchema);


