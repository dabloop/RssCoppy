const axios = require("axios");
const cron = require("node-cron");

const Site = require("../model/Site");
const Post = require("../model/Post");
const Feed = require("../model/Feed");
const Webhook = require("../model/Webhook");

const scrapeAll = async () => {
    try { 
        const sites = await Site.find();
    
        for( const site of sites ) {
            try { 
                const response = await axios.get(`http://localhost:5000/posts?url=${encodeURIComponent(site.url)}`);
                const responsePosts = response.data.posts;
        
                const posts = await Post.find({ site_id: site._id});
        
                const newPosts = []
                for ( const post of responsePosts ) {
                    if(!posts.some(p => p.href === post.href)) {
                        newPosts.push(post)
                    }
                }
                if(newPosts.length > 0) {
                    const postDocs = newPosts.map(post => ({
                        site_id: site._id,
                        title: post.title,
                        href: post.href,
                        image: post.image,
                        is_new: true
                    }));
                    await Post.insertMany(postDocs);
                    
                    site.post_count = posts.length + newPosts.length;
                    site.last_scraped = Date.now();
                    await site.save();

                    const hasWebhook = await Webhook.find();
                    if(!hasWebhook) {
                        console.log("No Webhook register yet");
                        return;
                    };

                    const feeds = await Feed.find({ sites: site._id }).populate('webhooks');
                    for(const feed of feeds) {
                        for(const webhook of feed.webhooks) {
                            try {
                                await axios.post(webhook.url, {
                                    feedName: feed.name,
                                    siteName: site.url,
                                    newPosts: newPosts
                                });
                            } catch(err) {
                                console.error(`Webhook failed for ${webhook.url}:`, err.message);
                            }
                        }
                    }
                
                }
            } catch (err) {
                console.error(`Failed to scrape ${site.url}:`, err.message);
            }
        }
    } catch (err) {
        console.error('Cron job failed:', err.message);
    }
}

cron.schedule('*/30 * * * *', scrapeAll);
scrapeAll();