const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    username: {
        type: String,
        required: true,
        unique: true
    },
    displayName: String,
    password: {
        type: String,
        required: true
    },
    refreshTokens: {
        type: [String],
        default: []
    },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);