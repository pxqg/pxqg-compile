const { server } = require('../../app');
const { SQL_QUERY } = require('../../lib/constants');
const { insertIntoDB, selectFromDB } = require('../../lib/util');
const connection = require('../../models/model');
const messageController = require('../messageController');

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

describe('test getMessages', () => {
    test('getMessages retrives all messages of a session given a valid sessionId', async () => {
        await expect(await messageController.getMessages({ sessionId: 'session1' })).toEqual([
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
        ])
    });

    test('getMessages returns an empty array given an invalid sessionId', async () => {
        await expect(await messageController.getMessages({ sessionId: 'invalid-session' })).toEqual([]);
    });
});

describe('test addMessage', () => {
    test('addMessage successfully adds a new message given an existing sessionId', async () => {
        await expect(await messageController.getMessages({ sessionId: 'session2' })).toHaveLength(1);
        await messageController.addMessage({ sessionId: 'session2', name: 'purple', message: 'new-message' });
        await expect(await messageController.getMessages({ sessionId: 'session2' })).toHaveLength(2);
    });

    test('addMessage successfully adds a new message given a new sessionId', async () => {
        await expect(await messageController.getMessages({ sessionId: 'session3' })).toHaveLength(0);
        await messageController.addMessage({ sessionId: 'session3', name: 'purple', message: 'new-message' });
        await expect(await messageController.getMessages({ sessionId: 'session3' })).toHaveLength(1);
    });
});

describe('test editMessage', () => {
    test('editMessage edits a message given a valid messageId', async () => {
        await expect(await selectMessageById('session1-message1')).toEqual([{ name: 'red', time: '1', message: 'session1-message1-message' }]);
        await messageController.editMessage({ messageId: 'session1-message1', message: 'new-session1-message1-message' });
        await expect(await selectMessageById('session1-message1')).toEqual([{ name: 'red', time: '1', message: 'new-session1-message1-message' }]);
    });

    test('editMessage does nothing given an invalid action id', async () => {
        await messageController.editMessage({ messageId: 'invalid-message', message: 'new-message' });
        await expect(await selectMessageById('invalid-message')).toEqual([]);
    })
});

describe('test deleteMessage', () => {
    test('deleteMessage deletes a message given a valid message id', async () => {
        await expect(await selectMessageById('session1-message1')).toHaveLength(1);
        await messageController.deleteMessage({ messageId: 'session1-message1' });
        await expect(await selectMessageById('session1-message1')).toHaveLength(0);
    });

    test('deleteMessage does nothing given an invalid message id', async () => {
        await expect(await selectMessageById('invalid-message')).toHaveLength(0);
        await messageController.deleteMessage({ messageId: 'invalid-message' });
        await expect(await selectMessageById('invalid-message')).toHaveLength(0);
    });
});