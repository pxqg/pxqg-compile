const request = require('supertest');
const { insertIntoDB, selectFromDB } = require('../../lib/util');
const { SQL_QUERY, STATUS, USER_TYPE, ACTION_TYPE } = require('../../lib/constants');
const { app, server } = require('../../app');
const connection = require('../../models/model');
const { generateAccessToken } = require('../../controllers/authController');
const messageController = require('../../controllers/messageController');

const accessToken = generateAccessToken({ email: 'test-email', name: 'test-name', type: USER_TYPE.RESEARCHER });

const selectMessageById = async message_id => {
    const res = await connection.promise().query(selectFromDB({ 
        tableName: 'messages',
        columns: ['message', 'time', 'name'],
        conditions: { message_id }
    }));
    return res[0];
}

beforeAll(async () => {
    await connection.promise().query(SQL_QUERY.CREATE_MESSAGES);
    await connection.promise().query(insertIntoDB({ tableName: 'messages', values: { 
        session_id: 'session1', 
        message_id: 'session1-message1', 
        name: 'red', 
        time: '1',
        message: 'session1-message1-message',
    }}));
    await connection.promise().query(insertIntoDB({ tableName: 'messages', values: { 
        session_id: 'session1', 
        message_id: 'session1-message2', 
        name: 'black', 
        time: '2',
        message: 'session1-message2-message',
    }}));
    await connection.promise().query(insertIntoDB({ tableName: 'messages', values: { 
        session_id: 'session2', 
        message_id: 'session2-message1', 
        name: 'blue', 
        time: '3',
        message: 'session2-message1-message',
    }}));
});

afterAll(async () => {
    await server.close();
    await connection.promise().query(SQL_QUERY.DROP_MESSAGES);
    await connection.promise().end();
});

describe('test GET /getMessages', () => {
    test('/getMessages responds with status code SUCESS and messages given a valid sessionId', async () => {
        await request(app)
            .get('/getMessages')
            .query({ sessionId: 'session1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { messages }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(messages).toEqual([
                    {
                        message_id: 'session1-message1', 
                        name: 'red', 
                        time: '1',
                        message: 'session1-message1-message',
                    },
                    {
                        message_id: 'session1-message2', 
                        name: 'black', 
                        time: '2',
                        message: 'session1-message2-message',
                    },
                ]);
            });
    });

    test('/getMessages responds with an empty array given an invalid session id', async () => {
        await request(app)
            .get('/getMessages')
            .query({ sessionId: 'invalid-session' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { messages }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(messages).toEqual([]);
            });
    });  
});

describe('test POST /addMessage', () => {
    test('/addMessage responds with status SUCCESS given an existing session id', async () => {
        await expect(await messageController.getMessages({ sessionId: 'session2' })).toHaveLength(1);
        await request(app)
            .post('/addMessage')
            .send({ sessionId: 'session2', name: 'purple', message: 'new-message' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await messageController.getMessages({ sessionId: 'session2' })).toHaveLength(2);
    });

    test('/addMessage responds with status SUCCESS given a new session id', async () => {
        await expect(await messageController.getMessages({ sessionId: 'session3' })).toHaveLength(0);
        await request(app)
            .post('/addMessage')
            .send({ sessionId: 'session3', name: 'purple', message: 'new-message' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await messageController.getMessages({ sessionId: 'session3' })).toHaveLength(1);
    });
});

describe('test POST /editMessage', () => {
    test('/editMessage responses with status SUCCESS given a valid messageId', async () => {
        await expect(await selectMessageById('session1-message1')).toEqual([{ name: 'red', time: '1', message: 'session1-message1-message' }]);
        await request(app)
            .post('/editMessage')
            .send({ messageId: 'session1-message1', message: 'new-session1-message1-message' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectMessageById('session1-message1')).toEqual([{ name: 'red', time: '1', message: 'new-session1-message1-message' }]);
    });

    test('/editMessage responses with status SUCCESS and does nothing given a valid messageId', async () => {
        await request(app)
            .post('/editMessage')
            .send({ messageId: 'invalid-message', message: 'new-message' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectMessageById('invalid-message')).toEqual([]);
    });
});

describe('test POST /deleteMessage', () => {
    test('/deleteMessage responds with status SUCCESS and deletes an action given a valid message id', async () => {
        await expect(await selectMessageById('session1-message1')).toHaveLength(1);
        await request(app)
            .post('/deleteMessage')
            .send({ messageId: 'session1-message1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectMessageById('session1-message1')).toHaveLength(0);
    });

    test('/deleteMessage responds with status SUCCESS and does nothing given an invalid message id', async () => {
        await expect(await selectMessageById('invalid-message')).toHaveLength(0);
        await request(app)
            .post('/deleteMessage')
            .send({ messageId: 'invalid-message' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectMessageById('invalid-message')).toHaveLength(0);
    });
});