const express = require('express');
const actionRouter = express.Router();
const actionController = require('../controllers/actionController');
const authController = require('../controllers/authController');
const { STATUS } = require('../lib/constants');

actionRouter.get('/getActions', authController.authenticateToken, async (req, res) => {
    let actions = null;
    try {
        actions = await actionController.getActions(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { actions } });
});

actionRouter.post('/addAction', authController.authenticateToken, async (req, res) => {
    try {
        await actionController.addAction(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

actionRouter.post('/editAction', authController.authenticateToken, async (req, res) => {
    try {
        await actionController.editAction(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

actionRouter.post('/deleteAction', authController.authenticateToken, async (req, res) => {
    try {
        await actionController.deleteAction(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

module.exports = actionRouter;