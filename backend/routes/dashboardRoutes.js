const express = require('express');
const dashboardRouter = express.Router();
const sessionsController = require('../controllers/sessionsController');
const authController = require('../controllers/authController');
const { STATUS } = require('../lib/constants');
const connection = require('../models/model');
const { pickProperties } = require('../lib/util');

dashboardRouter.get('/getGroups', authController.authenticateToken, async (req, res) => {
    let groups = [];
    try {
        groups = await sessionsController.getGroups(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { groups }});
});

dashboardRouter.get('/getSessions', authController.authenticateToken, async (req, res) => {
    let sessions = [];
    try {
        sessions = await sessionsController.getSessions(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { sessions }});
});

dashboardRouter.post('/createGroup', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.createGroup(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

dashboardRouter.post('/editGroup', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.editGroup(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

dashboardRouter.post('/deleteGroup', authController.authenticateToken, async (req, res) => {
    let sessions = null;
    try {
        sessions = await sessionsController.getSessions(req.body);
        sessions = sessions.map(({ session_id }) => session_id);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    try {
        await sessionsController.deleteGroup(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    try {
        await sessions.forEach(async sessionId => await sessionsController.deleteSession({ sessionId }));
    } catch(err) {
        await connection.rollback();
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

dashboardRouter.post('/createSession', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.createSession(req.body);
    } catch(err) {
        console.log('err', err);
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

dashboardRouter.post('/deleteSession', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.deleteSession(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

dashboardRouter.get('/getParticipantSessions', authController.authenticateToken, async (req, res) => {
    let sessions = null;
    try {
        sessions = await sessionsController.getParticipantSessions(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { sessions } });
});

module.exports = dashboardRouter;