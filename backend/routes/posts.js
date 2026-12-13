const express = require('express');
const router = express.Router();
const Post = require('../model/Post');

router.get('/:siteId', async (req, res) => {
    try {
        const posts = await Post.find({ site_id: req.params.siteId });
        res.json({ posts, count: posts.length });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;