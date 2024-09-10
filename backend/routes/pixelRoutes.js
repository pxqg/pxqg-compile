const express = require('express');
const pixelRouter = express.Router();
const pixelController = require('../controllers/pixelController');
const authController = require('../controllers/authController');
const { STATUS } = require('../lib/constants');

pixelRouter.get('/getPixels', authController.authenticateToken, async (req, res) => {
    let pixels = null;
    try {
        pixels = await pixelController.getPixels(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { pixels }});
});

pixelRouter.post('/addPixel', authController.authenticateToken, async (req, res) => {
    try {
        await pixelController.addPixel(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

pixelRouter.post('/deletePixel', authController.authenticateToken, async (req, res) => {
    try {
        await pixelController.deletePixel(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

module.exports = pixelRouter;