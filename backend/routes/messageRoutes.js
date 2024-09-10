const express = require('express');
const messageRouter = express.Router();
const messageController = require('../controllers/messageController');
const authController = require('../controllers/authController');
const { STATUS } = require('../lib/constants');

messageRouter.get('/getMessages', authController.authenticateToken, async (req, res) => {
    let messages = null;
    try {
        messages = await messageController.getMessages(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { messages }});
});

messageRouter.post('/editMessage', authController.authenticateToken, async (req, res) => {
    try {
        await messageController.editMessage(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

messageRouter.post('/addMessage', async (req, res) => {
    try {
        await messageController.addMessage(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

messageRouter.post('/deleteMessage', authController.authenticateToken, async (req, res) => {
    try {
        await messageController.deleteMessage(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

module.exports = messageRouter;