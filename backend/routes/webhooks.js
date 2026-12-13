const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

router.post('/', webhookController.createWebhook);

router.get('/:feedId', webhookController.getWebhooks);

router.delete('/:id/:webhookId', webhookController.deleteWebhook);

module.exports = router;