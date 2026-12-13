const path = require('path');

const User = require("../model/User");
const Feed = require("../model/Feed")

const getFeeds = async (req, res) => {

    try {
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

        const userFeeds = await Feed.find({ user_id: userId });
        if(!userFeeds) {
            res.status(404).json({ message: "User feeds not found"});
            return;
        }  

        res.json({ 
            userFeeds
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

const createFeed = async (req, res) => {
    try {

        const {
            name, 
            description, 
            color
        } = req.body;

        if(!name || !color ) {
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

        const feed = new Feed({
            name,
            description: description || "",
            color,
            user_id: userId,
            sites: [],
            webhooks: []
        });

        await feed.save();

        res.json({ feed });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }

}

const deleteFeed = async (req, res) => {
    try {
        const feed = await Feed.findOneAndDelete({ 
            _id: req.params.id, 
            user_id: req.userId
        });

        if(!feed) return res.status(404).json({ message: "Feed not found" });
        res.json({ message: "Feed deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


module.exports = { 
    getFeeds,
    createFeed,
    deleteFeed
}