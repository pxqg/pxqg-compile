const express = require('express');
const authRouter = express.Router();
const authController = require('../controllers/authController');
const sessionsController = require('../controllers/sessionsController');
const { STATUS } = require('../lib/constants');
const { pickProperties } = require('../lib/util');
const connection = require('../models/model');

authRouter.get('/getUserTokens', async (req, res) => {
    let type = [];
    let name = '';
    try {
        type = await authController.getUserType(pickProperties(['email'], req.query));
        name = await authController.getUserName(pickProperties(['email'], req.query));
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    if(type.length === 0) {
        return res.send({ status: STATUS.NO_USER_EMAIL });
    }
    let accessToken = null, refreshToken = null;
    try {
        accessToken = await authController.generateAccessToken({ ...req.query, name: name[0].name, type: type[0].type });
        refreshToken = await authController.generateRefreshToken({ ...req.query, name: name[0].name, type: type[0].type });
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { accessToken, refreshToken }});
});

authRouter.post('/setNewUser', async (req, res) => {
    try {
        await authController.setNewUser(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    let accessToken = null, refreshToken = null;
    try {
        accessToken = await authController.generateAccessToken({ ...req.body });
        refreshToken = await authController.generateRefreshToken({ ...req.body });
    } catch(err) {
        await connection.rollback();
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { accessToken, refreshToken }});
});

authRouter.post('/getAccessTokenFromRefreshToken', async (req, res) => {
    let accessToken = null;
    try {
        accessToken = await authController.getAccessTokenFromRefreshToken(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { accessToken } });
});

authRouter.get('/getUserFromToken', async (req, res) => {
    let user = null;
    try {
        user = await authController.getUserFromToken(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { user } });
});

authRouter.post('/deleteUser', async (req, res) => {
    try {
        await authController.deleteUser(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    try {
        await sessionsController.deleteGroup(req.body);
    } catch(err) {
        await connection.rollback();
        return res.send({ status: STATUS.ERROR });
    }
    let sessions = null;
    try {
        sessions = await sessionsController.getSessions(req.body);
        sessions = sessions.map(({ session_id }) => session_id);
    } catch(err) {
        await connection.rollback();
        return res.send({ status: STATUS.ERROR });
    }
    try {
        await sessions.forEach(async sessionId => sessionsController.deleteSession({ sessionId }));
    } catch(err) {
        await connection.rollback();
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
})

module.exports = authRouter;