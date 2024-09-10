const { server } = require('../../app');
const { SQL_QUERY, ACTION_TYPE } = require('../../lib/constants');
const { insertIntoDB, selectFromDB } = require('../../lib/util');
const connection = require('../../models/model');
const actionController = require('../actionController');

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

describe('test getActions', () => {
    test('getActions retrives all actions of a session given a valid sessionId', async () => {
        await expect(await actionController.getActions({ sessionId: 'session1' })).toEqual([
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
        ])
    });

    test('getActions returns an empty array given an invalid sessionId', async () => {
        await expect(await actionController.getActions({ sessionId: 'invalid-session' })).toEqual([]);
    });
});

describe('test addAction', () => {
    test('addAction successfully adds a new default action given an existing sessionId', async () => {
        await expect(await actionController.getActions({ sessionId: 'session2' })).toHaveLength(1);
        await actionController.addAction({ sessionId: 'session2' });
        await expect(await actionController.getActions({ sessionId: 'session2' })).toHaveLength(2);
    });

    test('addAction successfully adds a new default action given a new sessionId', async () => {
        await expect(await actionController.getActions({ sessionId: 'session3' })).toHaveLength(0);
        await actionController.addAction({ sessionId: 'session3' });
        await expect(await actionController.getActions({ sessionId: 'session3' })).toHaveLength(1);
    });
});

describe('test editAction', () => {
    test('editAction edits name, color, type, icon of an action given a valid actionId', async () => {
        await expect(await selectActionById('session1-action1')).toEqual([{ name: 'read', type: ACTION_TYPE.FILLED, icon: 'book', color: '#123456' }]);
        await actionController.editAction({ actionId: 'session1-action1', name: 'blink', color: '#ffffff', type: ACTION_TYPE.TWO_TONE, icon: 'star' });
        await expect(await selectActionById('session1-action1')).toEqual([{ name: 'blink', color: '#ffffff', type: ACTION_TYPE.TWO_TONE, icon: 'star' }]);
    });

    test('editAction does nothing given an invalid action id', async () => {
        await actionController.editAction({ actionId: 'invalid-action', name: 'newName' });
        await expect(await selectActionById('invalid-action')).toEqual([]);
    })
});

describe('test deleteAction', () => {
    test('deleteAction deletes an action given a valid action id', async () => {
        await expect(await selectActionById('session1-action1')).toHaveLength(1);
        await actionController.deleteAction({ actionId: 'session1-action1' });
        await expect(await selectActionById('session1-action1')).toHaveLength(0);
    });

    test('deleteAction does nothing given an invalid action id', async () => {
        await expect(await selectActionById('invalid-action')).toHaveLength(0);
        await actionController.deleteAction({ actionId: 'invalid-action' });
        await expect(await selectActionById('invalid-action')).toHaveLength(0);
    });
});