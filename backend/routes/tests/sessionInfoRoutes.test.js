const request = require('supertest');
const { insertIntoDB } = require('../../lib/util');
const { SQL_QUERY, SESSION_TYPE, STATUS, USER_TYPE } = require('../../lib/constants');
const { app, server } = require('../../app');
const connection = require('../../models/model');
const { generateAccessToken } = require('../../controllers/authController');
const fs = require('fs');
const sessionsController = require('../../controllers/sessionsController');
const rootDir = require('app-root-path').path;
const path = require('path')

const session1 = {
    tableName: 'sessions',
    values: {
        session_id: 'session1-email1',
        creator_email: 'email1',
        title: 'session1-email1-title',
        scope: '',
        type: SESSION_TYPE.STREAM,
        source: '',
        group_id: 'group1',
        track: 'no',
    }
};

const session2 = {
    tableName: 'sessions',
    values: {
        session_id: 'session2-email1',
        creator_email: 'email1',
        title: 'session2-email1-title',
        scope: '',
        type: SESSION_TYPE.CHAT,
        source: '',
        group_id: 'group1',
        track: 'no',
    }
};

const session3 = {
    tableName: 'sessions',
    values: {
        session_id: 'session1-email2',
        creator_email: 'email2',
        title: 'session1-email2-title',
        scope: '',
        type: SESSION_TYPE.STREAM,
        source: '',
        group_id: 'group2',
        track: 'no',
    }
};

const accessToken = generateAccessToken({ email: 'test-email', name: 'test-name', type: USER_TYPE.RESEARCHER });

beforeAll(async () => {
    // /*await !fs.existsSync(`${rootDir}/${process.env.SESSIONS_DIR}`) && */await fs.mkdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`);
    /*await connection.promise().query(SQL_QUERY.CREATE_SESSION_GROUPS);
    await connection.promise().query(SQL_QUERY.CREATE_SESSIONS);
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group1-email1', title: 'group1-title', creator_email: 'test-email1' }}));
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group2-email1', title: 'group2-title', creator_email: 'test-email1' }}));
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group1-email2', title: 'group1-title', creator_email: 'test-email2' }}));
    await connection.promise().query(insertIntoDB(session1));
    await connection.promise().query(insertIntoDB(session2));
    await connection.promise().query(insertIntoDB(session3));*/
});

afterAll(async () => {
    await server.close();
    // await connection.promise().query(SQL_QUERY.DROP_SESSION_GROUPS);
    // await connection.promise().query(SQL_QUERY.DROP_SESSIONS);
    await connection.promise().end();
    await fs.existsSync(`${rootDir}/${process.env.SESSIONS_DIR}`) && await fs.rmdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`, { recursive: true } , err => {});
});

describe('test GET /getSessionInfo', () => {
    beforeAll(async () => {
        await connection.promise().query(SQL_QUERY.CREATE_SESSIONS);
        await connection.promise().query(insertIntoDB(session1));
    });

    afterAll(async () => {
        await connection.promise().query(SQL_QUERY.DROP_SESSIONS);
    });

    test('/getSessionInfo responds with SUCESS and session info given a valid session id', async () => {
        await request(app)
            .get('/getSessionInfo')
            .query({ sessionId: 'session1-email1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { sessionInfo } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(sessionInfo).toEqual({
                    title: 'session1-email1-title',
                    scope: '',
                    type: SESSION_TYPE.STREAM,
                    source: '',
                    track: 'no',
                });
            });
    });

    test('/getSessionInfo responds with SUCCESS and an empty object given an invalid session id', async () => {
        await request(app)
            .get('/getSessionInfo')
            .query({ sessionId: 'invalid-session' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.INVALID_SESSION_ID);
            });
    });
});

describe('test POST /editSessionInfo', () => {
    beforeAll(async () => {
        await connection.promise().query(SQL_QUERY.CREATE_SESSIONS);
        await connection.promise().query(insertIntoDB(session1));
    });

    afterAll(async () => {
        await connection.promise().query(SQL_QUERY.DROP_SESSIONS);
    });

    test('/editSessionInfo responds with SUCESS given a valid session id', async () => {
        await request(app)
            .post('/editSessionInfo')
            .send({
                sessionId: 'session1-email1',
                title: 'new-title',
                scope: JSON.stringify(['user1', 'user2']),
                source: '123jiewaf',
                track: 'yes',
                type: SESSION_TYPE.STREAM
            })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
    });

    test('/getSessionInfo responds with SUCCESS given an invalid session id', async () => {
        await request(app)
            .post('/editSessionInfo')
            .send({
                sessionId: 'invalid-session',
                title: 'new-title',
                scope: JSON.stringify(['user1', 'user2']),
                source: '123jiewaf',
                track: 'yes',
                type: SESSION_TYPE.STREAM
            })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
    });
});

describe('test GET /getAllParticipants', () => {
    beforeAll(async () => {
        await connection.promise().query(SQL_QUERY.CREATE_USER_INFO);
    });

    afterAll(async () => {
        await connection.promise().query(SQL_QUERY.DROP_USER_INFO);
    });

    test('/getAllParticipants responds with SUCCESS and an empty array if there is no participant in the system', async () => {
        await request(app)
            .get('/getAllParticipants')
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { participants } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(participants).toEqual([]);
            });
    });

    test('/getAllParticipants responds with SUCCESS and an array of participants with their email and name if there are participants in the system', async () => {
        await connection.promise().query(insertIntoDB({ tableName: 'user_info', values: { email: 'email1', name: 'name1', type: 'participant' } }));
        await connection.promise().query(insertIntoDB({ tableName: 'user_info', values: { email: 'email2', name: 'name2', type: 'participant' } }));

        await request(app)
            .get('/getAllParticipants')
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { participants } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(participants).toEqual([
                    { email: 'email1', name: 'name1' },
                    { email: 'email2', name: 'name2' },
                ]);
            });
    });
});

// Needs to be configured with S3
// describe('test POST /uploadVideo', () => {
//     let sessionId = null;
//     beforeAll(async () => {
//         await !fs.existsSync(`${rootDir}/${process.env.SESSIONS_DIR}`) && await fs.mkdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`);
//         await connection.promise().query(SQL_QUERY.CREATE_SESSION_GROUPS);
//         await connection.promise().query(SQL_QUERY.CREATE_SESSIONS);
//         await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group-id', title: 'group-title', creator_email: 'user-email' }}));
//         await request(app)
//             .post('/createSession')
//             .send({ groupId:'group-id', email: 'user-email' })
//             .set('Content-Type', 'application/json')
//             .set("Authorization", "Bearer " + accessToken);
//         const sessions = await sessionsController.getSessions({ email: 'user-email', groupId: 'group-id' });
//         sessionId = sessions[0].session_id;
//     });

//     afterAll(async () => {
//         await connection.promise().query(SQL_QUERY.DROP_SESSION_GROUPS);
//         await connection.promise().query(SQL_QUERY.DROP_SESSIONS);
//     });

//     test('/uploadVideo responds with SUCCESS if the session id exists', async () => {
//         await request(app)
//             .post('/uploadVideo')
//             .field('sessionId', sessionId)
//             .attach('file', `${rootDir}/assets/sample.mp4`)
//             .set('Content-Type', 'application/json')
//             .set("Authorization", "Bearer " + accessToken)
//             .then(async response => {
//                 const { status } = response.body;
//                 await expect(status).toEqual(STATUS.SUCCESS);
//             });
//     });

//     test('/uploadVideo responds with ERROR if the session id does not exist', async () => {
//         await request(app)
//             .post('/uploadVideo')
//             .field('sessionId', 'invalid-session')
//             .attach('file', `${rootDir}/assets/sample.mp4`)
//             .set('Content-Type', 'application/json')
//             .set("Authorization", "Bearer " + accessToken)
//             .then(async response => {
//                 const { status } = response.body;
//                 await expect(status).toEqual(STATUS.ERROR);
//             });
//     });
// });

// describe('test GET /getVideoInfo', () => {
//     let sessionId = null;
//     beforeAll(async () => {
//         await !fs.existsSync(`${rootDir}/${process.env.SESSIONS_DIR}`) && await fs.mkdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`);
//         await connection.promise().query(SQL_QUERY.CREATE_SESSION_GROUPS);
//         await connection.promise().query(SQL_QUERY.CREATE_SESSIONS);
//         await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group-id', title: 'group-title', creator_email: 'user-email' }}));
//         await request(app)
//             .post('/createSession')
//             .send({ groupId:'group-id', email: 'user-email' })
//             .set('Content-Type', 'application/json')
//             .set("Authorization", "Bearer " + accessToken);
//         const sessions = await sessionsController.getSessions({ email: 'user-email', groupId: 'group-id' });
//         sessionId = sessions[0].session_id;
//         const tmpFilePath = path.join(__dirname, 'sample.mp4');
//         fs.writeFileSync(tmpFilePath, 'fake-video-content');
//         const video = { originalname: 'sample.mp4', path: tmpFilePath };
//         await sessionsController.uploadVideo({ sessionId, video });
//     });

//     afterAll(async () => {
//         await connection.promise().query(SQL_QUERY.DROP_SESSION_GROUPS);
//         await connection.promise().query(SQL_QUERY.DROP_SESSIONS);
//     });

//     test('/getVideoInfo responds with SUCCESS and name of the video if the session id exists', async () => {
//         await request(app)
//             .get('/getVideoInfo')
//             .query({ sessionId })
//             .set('Content-Type', 'application/json')
//             .set("Authorization", "Bearer " + accessToken)
//             .then(async response => {
//                 const { status, res: { name } } = response.body;
//                 await expect(status).toEqual(STATUS.SUCCESS);
//                 await expect(name).toEqual('sample.mp4');
//             });
//     });

//     test('/getVideoInfo responds with SUCCESS and undefined as the name of the video if the session id does not exist', async () => {
//         await request(app)
//             .get('/getVideoInfo')
//             .query({ sessionId: 'invalid' })
//             .set('Content-Type', 'application/json')
//             .set("Authorization", "Bearer " + accessToken)
//             .then(async response => {
//                 const { status, res: { name } } = response.body;
//                 await expect(status).toEqual(STATUS.SUCCESS);
//                 await expect(name).toEqual();
//             });
//     });
// });