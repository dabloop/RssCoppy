const path = require('path');

const User = require("../model/User");
const Feed = require("../model/Feed")
const Webhook = require("../model/Webhook");

const getWebhooks = async (req, res) => {
    try {
        const { feedId } = req.params;
        const userId = req.userId;
        if(!userId) {
            res.status(404).json({ message: "userID not found, mayb an error on jwt verification"});
            return;
        }

        const user = await User.findOne({ _id: req.userId});
        if(!user) {
            res.status(404).json({ message: "User not found"});
            return;
        }

        const userWebhooks = await Webhook.find({ feed_id: feedId }).populate('feed_id');
        
        res.json({ 
            userWebhooks
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

const createWebhook = async (req, res) => {
    try {

        const {
            feedId,
            url,
        } = req.body;

        if(!feedId || !url ) {
            res.status(400).json({ message: "Missing field"});
            return;
        }

        const userId = req.userId
        if(!userId) {
            res.status(404).json({ message: "userID not found, mayb an error on jwt verification"});
            return;
        }

        const user = await User.findOne({ _id: req.userId});
        if(!user) {
            res.status(404).json({ message: "User not found"});
            return;
        }

        const feed = await Feed.findOne({ _id: feedId, user_id: userId });
        if(!feed) return res.status(404).json({ message: "Feed not found" });

        const foundWebhook = await Webhook.findOne({ feed_id: feedId, url });
        if(foundWebhook) return res.status(400).json({ message: "Webhook with this url already exists for this feed" });

        const newWebhook = new Webhook({
            feed_id: feedId,
            url,
            type: "discord"
        });
        await newWebhook.save();
        
        feed.webhooks.push(newWebhook._id);
        await feed.save();
        res.json({ newWebhook });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }

}

const deleteWebhook = async (req, res) => {
    try {
        const feedId = req.params.id;
        const webhookId = req.params.webhookId;

        if(!feedId) {
            res.status(404).json({ message: "Missing feed id"});
            return;
        }

        if(!webhookId) {
            res.status(404).json({ message: "Missing webhook id"});
            return;
        }

        const userId = req.userId
        if(!userId) {
            res.status(404).json({ message: "userID not found, mayb an error on jwt verification"});
            return;
        }

        const user = await User.findOne({ _id: req.userId});
        if(!user) {
            res.status(404).json({ message: "User not found"});
            return;
        }

        const feed = await Feed.findOne({ _id: feedId, user_id: userId });
        if(!feed) return res.status(404).json({ message: "Feed not found" });

        const webhook = await Webhook.findOne({ _id: webhookId, feed_id: feedId });
        if(!webhook) return res.status(404).json({ message: "Webhook not found" });
        await webhook.deleteOne();
        res.json({ message: "Webhook deleted" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


module.exports = { 
    getWebhooks,
    createWebhook,
    deleteWebhook
}