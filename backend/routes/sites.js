const express = require('express');
const router = express.Router();
const sitesController = require('../controllers/sitesController');

router.get('/:feedId', sitesController.getSites);
router.post('/', sitesController.addSite);
router.delete('/:feedId/:siteId', sitesController.deleteSite);

module.exports = router;