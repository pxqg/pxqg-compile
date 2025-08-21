const express = require('express');
const sessionInfoRouter = express.Router();
const sessionsController = require('../controllers/sessionsController');
const authController = require('../controllers/authController');
const { STATUS } = require('../lib/constants');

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

// Initiate multipart upload session
sessionInfoRouter.post('/uploadVideo/initiate', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.initiateMultipartUpload(req, res);
    } catch (err) {
        return res.send({ status: STATUS.ERROR });
    }
});

// Generate a presigned URL for one upload part
sessionInfoRouter.post('/uploadVideo/presign', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.generatePresignedPartUrl(req, res);
    } catch (err) {
        return res.send({ status: STATUS.ERROR });
    }
});

// Complete the multipart upload after all parts are uploaded
sessionInfoRouter.post('/uploadVideo/complete', authController.authenticateToken, async (req, res) => {
    try {
        await sessionsController.completeMultipartUpload(req, res);
    } catch (err) {
        return res.send({ status: STATUS.ERROR });
    }
});

sessionInfoRouter.get('/getVideoInfo', authController.authenticateToken, async (req, res) => {
    try {
        result = await sessionsController.getVideoInfo(req.query);
    } catch(err) {
        return res.send({ status: STATUS.ERROR });
    }
    res.send({ status: STATUS.SUCCESS, res: result });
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