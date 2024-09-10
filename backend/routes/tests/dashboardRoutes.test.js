const request = require('supertest');
const { insertIntoDB } = require('../../lib/util');
const { SQL_QUERY, SESSION_TYPE, STATUS, USER_TYPE } = require('../../lib/constants');
const { app, server } = require('../../app');
const connection = require('../../models/model');
const { generateAccessToken } = require('../../controllers/authController');
const { getGroups, getSessions } = require('../../controllers/sessionsController');
const fs = require('fs');
const rootDir = require('app-root-path').path;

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
    await fs.mkdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`);
    await connection.promise().query(SQL_QUERY.CREATE_SESSION_GROUPS);
    await connection.promise().query(SQL_QUERY.CREATE_SESSIONS);
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group1-email1', title: 'group1-title', creator_email: 'test-email1' }}));
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group2-email1', title: 'group2-title', creator_email: 'test-email1' }}));
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group1-email2', title: 'group1-title', creator_email: 'test-email2' }}));
    await connection.promise().query(insertIntoDB(session1));
    await connection.promise().query(insertIntoDB(session2));
    await connection.promise().query(insertIntoDB(session3));
});

afterAll(async () => {
    await server.close();
    await connection.promise().query(SQL_QUERY.DROP_SESSION_GROUPS);
    await connection.promise().query(SQL_QUERY.DROP_SESSIONS);
    await connection.promise().end();
    await fs.rmdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`, { recursive: true } , err => {});
});

describe('test GET /getGroups', () => {
    test('/getGroups responds with status code SUCESS and groups given a valid email', async () => {
        await request(app)
            .get('/getGroups')
            .query({ email: 'test-email1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { groups }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(groups).toEqual([
                    { group_id: 'group1-email1', title: 'group1-title' },
                    { group_id: 'group2-email1', title: 'group2-title' }
                ]);
            });
    });

    test('/getGroups responds with an empty array given an invalid email', async () => {
        await request(app)
            .get('/getGroups')
            .query({ email: 'invalid-email' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { groups }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(groups).toEqual([]);
            });
    });  
});

describe('test GET /getSessions', () => {
    test('/getSessions responds with the session given a valid groupId', async () => {
        await request(app)
            .get('/getSessions')
            .query({ groupId: 'group1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { sessions }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(sessions).toEqual([
                    { session_id: "session1-email1", title: "session1-email1-title", type: "stream" },
                    { session_id: "session2-email1", title: "session2-email1-title", type: "chat" },
                ]);
            });
    });

    test('/getSessions responds with an empty array given an invalid groupId', async () => {
        await request(app)
            .get('/getSessions')
            .query({ groupId: 'invalid-groupId' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { sessions }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(sessions).toEqual([]);
            });
    });
});

describe('test POST /createGroup', () => {
    test('/createGroup creates a new group given an email', async () => {
        await request(app)
            .post('/createGroup')
            .send({ email: 'createGroup-email' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        const group = await getGroups({ email: 'createGroup-email' });
        await expect(group.length).toEqual(1);
    });
});

describe('test POST /editGroup', () => {
    test('/editGroup alters the title of a group given the new title and the group id', async () => {
        await request(app)
            .post('/editGroup')
            .send({ title: 'group1-new-title', groupId:'group1-email1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        const group = await getGroups({ groupId: 'group1-email1' });
        await expect(group).toEqual([{ title: 'group1-new-title', group_id: 'group1-email1' }]);
    });

    test('/editGroup responds with SUCCESS given an invalid group id', async () => {
        await request(app)
            .post('/editGroup')
            .send({ title: 'group1-new-title', groupId:'invalid-groupId' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        const group = await getGroups({ groupId: 'invalid-groupId' });
        await expect(group).toEqual([]);
    });
});

describe('test POST /deleteGroup', () => {
    test('/deleteGroup deletes a group and responds with SUCCESS given a valid group id', async () => {
        let group = await getGroups({ groupId: 'group1-email1' });
        await expect(group.length).toEqual(1);
        await request(app)
            .post('/deleteGroup')
            .send({ groupId:'group1-email1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        group = await getGroups({ groupId: 'group1-email1' });
        await expect(group.length).toEqual(0);
    });

    test('/deleteGroup responds with SUCCESS given a valid group id', async () => {
        await request(app)
            .post('/deleteGroup')
            .send({ groupId:'invalid-groupId' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
    });
});

describe('test POST createSession', () => {
    test('/createSession creates a new session given a valid group id and creator email', async () => {
        await request(app)
            .post('/createSession')
            .send({ groupId:'createSession-groupid', email: 'email1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        const res = await getSessions({ email: 'email1', groupId: 'createSession-groupid' });
        await expect(res.length).toEqual(1);
    });
});

describe('test POST deleteSession', () => {
    test('/deleteSession deletes a session given a valid session id', async () => {
        let res = await getSessions({ email: 'email2', groupId: 'group2' });
        await expect(res.length).toEqual(1);
        await request(app)
            .post('/deleteSession')
            .send({ sessionId: 'session1-email2' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        res = await getSessions({ email: 'email2', groupId: 'group2' });
        await expect(res.length).toEqual(0);
    });

    test('/deleteSession responds with SUCCESS given an invalid session id', async () => {
        await request(app)
            .post('/deleteSession')
            .send({ sessionId: 'invalid-sessionId' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
    });
});