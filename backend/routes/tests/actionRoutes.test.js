const request = require('supertest');
const { insertIntoDB, selectFromDB } = require('../../lib/util');
const { SQL_QUERY, STATUS, USER_TYPE, ACTION_TYPE } = require('../../lib/constants');
const { app, server } = require('../../app');
const connection = require('../../models/model');
const { generateAccessToken } = require('../../controllers/authController');
const actionController = require('../../controllers/actionController');

const accessToken = generateAccessToken({ email: 'test-email', name: 'test-name', type: USER_TYPE.RESEARCHER });

const selectActionById = async action_id => {
    const res = await connection.promise().query(selectFromDB({ 
        tableName: 'actions',
        columns: ['name', 'color', 'type', 'icon'],
        conditions: { action_id }
    }));
    return res[0];
}

beforeAll(async () => {
    await connection.promise().query(SQL_QUERY.CREATE_ACTIONS);
    await connection.promise().query(insertIntoDB({ tableName: 'actions', values: { 
        session_id: 'session1', 
        action_id: 'session1-action1', 
        name: 'read', 
        type: ACTION_TYPE.FILLED,
        icon: 'book',
        color: '#123456'
    }}));
    await connection.promise().query(insertIntoDB({ tableName: 'actions', values: {
        session_id: 'session1', 
        action_id: 'session1-action2', 
        name: 'sport', 
        type: ACTION_TYPE.OUTLINED,
        icon: 'basketball',
        color: '#93n8v3'
    }}));
    await connection.promise().query(insertIntoDB({ tableName: 'actions', values: {
        session_id: 'session2', 
        action_id: 'session2-action1', 
        name: 'dance', 
        type: ACTION_TYPE.ROUND,
        icon: 'dress',
        color: '#awen02'
    }}));
});

afterAll(async () => {
    await server.close();
    await connection.promise().query(SQL_QUERY.DROP_ACTIONS);
    await connection.promise().end();
});

describe('test GET /getActions', () => {
    test('/getActions responds with status code SUCESS and actions given a valid sessionId', async () => {
        await request(app)
            .get('/getActions')
            .query({ sessionId: 'session1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { actions }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(actions).toEqual([
                    {
                        action_id: 'session1-action1', 
                        name: 'read', 
                        type: ACTION_TYPE.FILLED,
                        icon: 'book',
                        color: '#123456'
                    },
                    {
                        action_id: 'session1-action2', 
                        name: 'sport', 
                        type: ACTION_TYPE.OUTLINED,
                        icon: 'basketball',
                        color: '#93n8v3'
                    },
                ]);
            });
    });

    test('/getActions responds with an empty array given an invalid session id', async () => {
        await request(app)
            .get('/getActions')
            .query({ sessionId: 'invalid-session' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { actions }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(actions).toEqual([]);
            });
    });  
});

describe('test POST /addAction', () => {
    test('/addAction responds with status SUCCESS given an existing session id', async () => {
        await expect(await actionController.getActions({ sessionId: 'session2' })).toHaveLength(1);
        await request(app)
            .post('/addAction')
            .send({ sessionId: 'session2' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
            await expect(await actionController.getActions({ sessionId: 'session2' })).toHaveLength(2);
    });

    test('/addAction responds with status SUCCESS given a new session id', async () => {
        await expect(await actionController.getActions({ sessionId: 'session3' })).toHaveLength(0);
        await request(app)
            .post('/addAction')
            .send({ sessionId: 'session3' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
            await expect(await actionController.getActions({ sessionId: 'session3' })).toHaveLength(1);
    });
});

describe('test POST /editAction', () => {
    test('/editAction responses with status SUCCESS given a valid actionId', async () => {
        await expect(await selectActionById('session1-action1')).toEqual([{ name: 'read', type: ACTION_TYPE.FILLED, icon: 'book', color: '#123456' }]);
        await request(app)
            .post('/editAction')
            .send({ actionId: 'session1-action1', name: 'blink', color: '#ffffff', type: ACTION_TYPE.TWO_TONE, icon: 'star' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectActionById('session1-action1')).toEqual([{ name: 'blink', color: '#ffffff', type: ACTION_TYPE.TWO_TONE, icon: 'star' }]);
    });

    test('/editAction responses with status SUCCESS and does nothing given a valid actionId', async () => {
        await actionController.editAction({ actionId: 'invalid-action', name: 'newName' });
        await request(app)
            .post('/editAction')
            .send({ actionId: 'invalid-action', name: 'blink' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectActionById('invalid-action')).toEqual([]);
    });
});

describe('test POST /deleteAction', () => {
    test('/deleteAction responds with status SUCCESS and deletes an action given a valid action id', async () => {
        await expect(await selectActionById('session1-action1')).toHaveLength(1);
        await request(app)
            .post('/deleteAction')
            .send({ actionId: 'session1-action1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectActionById('session1-action1')).toHaveLength(0);
    });

    test('/deleteAction responds with status SUCCESS and does nothing given an invalid action id', async () => {
        await expect(await selectActionById('invalid-action')).toHaveLength(0);
        await request(app)
            .post('/deleteAction')
            .send({ actionId: 'invalid-action' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectActionById('invalid-action')).toHaveLength(0);
    });
});