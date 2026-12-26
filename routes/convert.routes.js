const express = require('express');
const router = express.Router();
const { convertData, validateXsdData } = require('../controllers/convert.controller');

router.post('/convert', convertData);
router.post('/validate-xsd', validateXsdData);

module.exports = router;