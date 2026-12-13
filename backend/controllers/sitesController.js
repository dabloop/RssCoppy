const path = require('path');
const axios = require("axios");

const User = require("../model/User");
const Feed = require("../model/Feed");
const Site = require("../model/Site");
const Post = require("../model/Post");



const getSites = async (req, res) => {
    try {
        const { feedId } = req.params;

        if(!feedId ) {
            res.status(404).json({ message: "Missing feed id"});
            return;
        }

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

        const feed = await Feed.findOne({ _id: feedId, user_id: userId }).populate('sites');
        if(!feed) return res.status(404).json({ message: "Feed not found" });

        
        res.json({ 
            sites: feed.sites
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

const addSite = async (req, res) => {
    try {

        const {
            url, 
            feedId
        } = req.body;

        if(!url || !feedId ) {
            res.status(400).json({ message: "Missing field"});
            return;
        }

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

        const feed = await Feed.findOne({ _id: feedId, user_id: userId });
        if(!feed) return res.status(404).json({ message: "Feed not found" });
        
        
        let site = await Site.findOne({ url });
        if(!site) {
            site = new Site({
                url,
            });
            
            try {
                feed.sites.push(site._id);
                await feed.save();
                const response = await axios.get(`http://localhost:5000/posts?url=${encodeURIComponent(url)}`);
                const posts = response.data.posts;
    
                const postDocs = posts.map(post => ({
                    site_id: site._id,
                    feed_id: feedId,
                    title: post.title,
                    href: post.href,
                    image: post.image
                }));

                await Post.insertMany(postDocs);
                site.post_count = posts.length;
                site.last_scraped = Date.now();

            } catch (err) {
                throw err;
            }
        }

        await site.save();

        res.json({ feed, message: "successfuly added site." });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


const deleteSite = async (req, res) => {
    try {
        const { feedId, siteId } = req.params;

        if(!feedId ) {
            res.status(400).json({ message: "Missing feed id"});
            return;
        }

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

        const feed = await Feed.findOne({ _id: feedId, user_id: userId });
        if(!feed) return res.status(404).json({ message: "Feed not found" });
        
        const site = await Site.findOne({ _id: siteId});
        if(!site) return res.status(404).json({ message: "Site not found" });

        feed.sites = feed.sites.filter(site => site.toString() !== siteId); 
        await feed.save()
        res.json({ 
            sites: feed.sites
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


module.exports = { 
    getSites,
    addSite,
    deleteSite
}