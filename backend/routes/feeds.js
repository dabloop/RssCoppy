const express = require('express');
const router = express.Router();
const feedController = require('../controllers/feedController');

router.get('/', feedController.getFeeds);

router.post('/', feedController.createFeed);

router.delete('/:id', feedController.deleteFeed);

module.exports = router;