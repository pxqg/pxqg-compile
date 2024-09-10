const { server } = require('../../app');
const { SQL_QUERY } = require('../../lib/constants');
const { insertIntoDB, selectFromDB } = require('../../lib/util');
const connection = require('../../models/model');
const pixelController = require('../pixelController');

const selectPixelById = async pixel_id => {
    const res = await connection.promise().query(selectFromDB({ 
        tableName: 'pixels',
        columns: ['color', 'time', 'name', 'x', 'y'],
        conditions: { pixel_id }
    }));
    return res[0];
}

beforeAll(async () => {
    await connection.promise().query(SQL_QUERY.CREATE_PIXELS);
    await connection.promise().query(insertIntoDB({ tableName: 'pixels', values: { 
        session_id: 'session1', 
        pixel_id: 'session1-pixel1', 
        color: '#jawief', 
        time: '1',
        name: 'user1',
        x: '23%',
        y: '45%',
    }}));
    await connection.promise().query(insertIntoDB({ tableName: 'pixels', values: { 
        session_id: 'session1', 
        pixel_id: 'session1-pixel2', 
        color: '#njibhu', 
        time: '2',
        name: 'user2',
        x: '93%',
        y: '15%',
    }}));
    await connection.promise().query(insertIntoDB({ tableName: 'pixels', values: { 
        session_id: 'session2', 
        pixel_id: 'session2-pixel1', 
        color: '#182930', 
        time: '3',
        name: 'user3',
        x: '23%',
        y: '85%',
    }}));
});

afterAll(async () => {
    await server.close();
    await connection.promise().query(SQL_QUERY.DROP_PIXELS);
    await connection.promise().end();
});

describe('test getPixels', () => {
    test('getPixels retrives all pixels of a session given a valid sessionId', async () => {
        await expect(await pixelController.getPixels({ sessionId: 'session1' })).toEqual([
            {
                pixel_id: 'session1-pixel1', 
                color: '#jawief', 
                time: '1',
                name: 'user1',
                x: '23%',
                y: '45%',
            },
            {
                pixel_id: 'session1-pixel2', 
                color: '#njibhu', 
                time: '2',
                name: 'user2',
                x: '93%',
                y: '15%',
            },
        ]);
    });

    test('getPixels returns an empty array given an invalid sessionId', async () => {
        await expect(await pixelController.getPixels({ sessionId: 'invalid-session' })).toEqual([]);
    });
});

describe('test addPixel', () => {
    test('addPixel successfully adds a new pixel given an existing sessionId', async () => {
        await expect(await pixelController.getPixels({ sessionId: 'session2' })).toHaveLength(1);
        await expect(await pixelController.addPixel({ sessionId: 'session2', color: '#111111', name: 'user4', x: '3%', y: '99%' }));
        await expect(await pixelController.getPixels({ sessionId: 'session2' })).toHaveLength(2);
    });

    test('addPixel successfully adds a new pixel given a new sessionId', async () => {
        await expect(await pixelController.getPixels({ sessionId: 'session3' })).toHaveLength(0);
        await pixelController.addPixel({ sessionId: 'session3', color: '#111111', name: 'user5', x: '3%', y: '99%'  });
        await expect(await pixelController.getPixels({ sessionId: 'session3' })).toHaveLength(1);
    });
});

describe('test deletePixel', () => {
    test('deletePixel deletes a pixel given a valid pixel id', async () => {
        await expect(await selectPixelById('session1-pixel1')).toHaveLength(1);
        await pixelController.deletePixel({ pixelId: 'session1-pixel1' });
        await expect(await selectPixelById('session1-pixel1')).toHaveLength(0);
    });

    test('deletePixel does nothing given an invalid pixel id', async () => {
        await expect(await selectPixelById('invalid-pixel')).toHaveLength(0);
        await pixelController.deletePixel({ pixelId: 'invalid-pixel' });
        await expect(await selectPixelById('invalid-pixel')).toHaveLength(0);
    });
});