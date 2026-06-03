const express = require('express');
const router  = express.Router();
const { getOnLeaveReport } = require('../controllers/reportController');

router.get('/on-leave', getOnLeaveReport);

module.exports = router;
