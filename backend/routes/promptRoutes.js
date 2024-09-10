const express = require('express');
const promptRouter = express.Router();
const promptController = require('../controllers/promptController');
const authController = require('../controllers/authController');
const { STATUS } = require('../lib/constants');

promptRouter.get('/getPrompts', authController.authenticateToken, async (req, res) => {
    let prompts = null;
    try {
        prompts = await promptController.getPrompts(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { prompts }});
});

promptRouter.post('/addPrompt', authController.authenticateToken, async (req, res) => {
    try {
        await promptController.addPrompt(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

promptRouter.post('/deletePrompt', authController.authenticateToken, async (req, res) => {
    try {
        await promptController.deletePrompt(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

promptRouter.post('/editPrompt', authController.authenticateToken, async (req, res) => {
    try {
        await promptController.editPrompt(req.body);
    } catch(err) {
        console.log(err);
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

module.exports = promptRouter;