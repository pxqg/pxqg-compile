const express = require('express');
const sessionInfoRouter = express.Router();
const sessionsController = require('../controllers/sessionsController');
const authController = require('../controllers/authController');
const { STATUS } = require('../lib/constants');
const multer = require("multer");
const upload = multer({ dest: 'uploads/' }); // Store temp uploaded files in /uploads

sessionInfoRouter.get('/getSessionInfo', authController.authenticateToken, async (req, res) => {
    let sessionInfo = null;
    try {
        sessionInfo = await sessionsController.getSessionInfo(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    if(sessionInfo?.length === 0 || sessionInfo === null) return res.send({ status: STATUS.INVALID_SESSION_ID });
    res.send({ status: STATUS.SUCCESS, res: { sessionInfo: sessionInfo[0] }});
});

sessionInfoRouter.post('/editSessionInfo', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.editSessionInfo(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

sessionInfoRouter.get('/getAllParticipants', authController.authenticateToken, async (req, res) => {
    let participants = null;
    try {
        participants = await authController.getAllParticipants(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { participants }});
});

sessionInfoRouter.post('/uploadVideo', authController.authenticateToken, upload.single('file'), async (req, res) => {
    try {
        await sessionsController.uploadVideo({ sessionId: req.body.sessionId, video: req.file });
    } catch (err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

sessionInfoRouter.get('/getVideoInfo', authController.authenticateToken, async (req, res) => {
    let name = null;
    try {
        name = await sessionsController.getVideoInfo(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: { name } });
});

sessionInfoRouter.post('/deleteVideo', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.deleteVideo(req.body);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS });
});

module.exports = sessionInfoRouter;