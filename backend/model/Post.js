const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    site_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    title: {
        type: String,
        required: true,
    },
    href: {
        type: String,
        required: true,
    },
    image: String,
    found_at: {
        type: Date,
        default: Date.now,
    },
    is_new: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Post', postSchema);