const request = require('supertest');
const { insertIntoDB, selectFromDB } = require('../../lib/util');
const { SQL_QUERY, STATUS, USER_TYPE, ACTION_TYPE } = require('../../lib/constants');
const { app, server } = require('../../app');
const connection = require('../../models/model');
const { generateAccessToken } = require('../../controllers/authController');
const pixelController = require('../../controllers/pixelController');

const accessToken = generateAccessToken({ email: 'test-email', name: 'test-name', type: USER_TYPE.RESEARCHER });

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

describe('test GET /getPixels', () => {
    test('/getPixels responds with status code SUCESS and pixels given a valid sessionId', async () => {
        await request(app)
            .get('/getPixels')
            .query({ sessionId: 'session1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { pixels }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(pixels).toEqual([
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
    });

    test('/getPixels responds with an empty array given an invalid session id', async () => {
        await request(app)
            .get('/getPixels')
            .query({ sessionId: 'invalid-session' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status, res: { pixels }} = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(pixels).toEqual([]);
            });
    });  
});

describe('test POST /addPixel', () => {
    test('/addPixel responds with status SUCCESS given an existing session id', async () => {
        await expect(await pixelController.getPixels({ sessionId: 'session2' })).toHaveLength(1);
        await request(app)
            .post('/addPixel')
            .send({ sessionId: 'session2', color: '#111111', name: 'user4', x: '3%', y: '99%' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await pixelController.getPixels({ sessionId: 'session2' })).toHaveLength(2);
    });

    test('/addPixel responds with status SUCCESS given a new session id', async () => {
        await expect(await pixelController.getPixels({ sessionId: 'session3' })).toHaveLength(0);
        await request(app)
            .post('/addPixel')
            .send({ sessionId: 'session3', color: '#111111', name: 'user5', x: '3%', y: '99%'  })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await pixelController.getPixels({ sessionId: 'session3' })).toHaveLength(1);
    });
});

describe('test POST /deletePixel', () => {
    test('/deletePixel responds with status SUCCESS and deletes a pixel given a valid pixel id', async () => {
        await expect(await selectPixelById('session1-pixel1')).toHaveLength(1);
        await request(app)
            .post('/deletePixel')
            .send({ pixelId: 'session1-pixel1' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectPixelById('session1-pixel1')).toHaveLength(0);
    });

    test('/deletePixel responds with status SUCCESS and does nothing given an invalid message id', async () => {
        await expect(await selectPixelById('invalid-pixel')).toHaveLength(0);
        await request(app)
            .post('/deletePixel')
            .send({ pixelId: 'invalid-pixel' })
            .set('Content-Type', 'application/json')
            .set("Authorization", "Bearer " + accessToken)
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
            });
        await expect(await selectPixelById('invalid-pixel')).toHaveLength(0);
    });
});