const mongoose = require('mongoose');

const siteSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true
    },
    last_scraped: Date,
    post_count: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model('Site', siteSchema);



