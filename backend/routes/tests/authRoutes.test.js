const jwt = require('jsonwebtoken');
const request = require('supertest');
const { SQL_QUERY, STATUS } = require('../../lib/constants');
const { insertIntoDB } = require('../../lib/util');
const { app, server } = require('../../app');
const { generateRefreshToken, generateAccessToken } = require('../../controllers/authController');
const connection = require('../../models/model');

const emailR = 'xxxR@gmail.com';
const nameR = 'xxxR';
const typeR = 'researcher';
const emailP = 'xxxP@gmail.com';
const nameP = 'xxxP';
const typeP = 'participant';


/**
 * Get difference in hours to test JWT token expiration
 * @param {Object} startTime a Date object for the start time
 * @param {Object} endTime a Date object for the end time
 * @returns difference in hours
 */
const getHoursDiff = ({ startTime, endTime }) => Math.round(Math.abs(startTime - endTime) / (60 * 60));

/**
 * Verify that access token and refresh token carry the correct payloads
 * @param {String} name the expected name of the user 
 * @param {String} email the expected email of the user 
 * @param {String} type the expected name of the user 
 * @param {String} accessToken the access token to be checked
 * @param {String} refreshToken the refresh token to be checked
 */
const verifyTokens = async ({ name, email, type, accessToken, refreshToken }) => {
    if(accessToken) {
        const accessTokenPayload = await jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
        await expect(accessTokenPayload.email).toEqual(email);
        await expect(accessTokenPayload.name).toEqual(name);
        await expect(accessTokenPayload.type).toEqual(type);
        await expect(getHoursDiff({ startTime: accessTokenPayload.iat, endTime: accessTokenPayload.exp })).toEqual(2);
    }
    if(refreshToken) {
        const refreshTokenPayload = await jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        await expect(refreshTokenPayload.email).toEqual(email);
        await expect(refreshTokenPayload.name).toEqual(name);
        await expect(refreshTokenPayload.type).toEqual(type);
        await expect(getHoursDiff({ startTime: refreshTokenPayload.iat, endTime: refreshTokenPayload.exp })).toEqual(3 * 24);
    }
}


beforeAll(async () => {
    await connection.promise().query(SQL_QUERY.CREATE_USER_INFO);
    await connection.promise().query(insertIntoDB({ tableName: 'user_info', values: { email: emailR, name: nameR, type: typeR } }));
    await connection.promise().query(insertIntoDB({ tableName: 'user_info', values: { email: emailP, name: nameP, type: typeP } }));
});

afterAll(async () => {
    await server.close();
    await connection.promise().query(SQL_QUERY.DROP_USER_INFO);
    await connection.promise().end();
});

describe('test GET /getUserTokens', () => {
    test(`/getUserTokens responds with status code SUCCESS, accessToken, and refreshToken if the researcher exists
    1) send a GET request to /getUserTokens with the email and name of a valid user
    2) check that the request responds with { status: STATUS.SUCCESS, res: { accessToken, refreshToken }}
    3) verify that accessToken and refreshToken carry the correct payloads`, async () => {
        await request(app)
            .get('/getUserTokens')
            .query({ email: emailR, name: nameR })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken, refreshToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ name: nameR, email: emailR, type: typeR, accessToken, refreshToken });
            });
    });

    test(`/getUserTokens responds with status code SUCCESS, accessToken, and refreshToken if the participant exists
    1) send a GET request to /getUserTokens with the email and name of a valid user
    2) check that the request responds with { status: STATUS.SUCCESS, res: { accessToken, refreshToken }}
    3) verify that accessToken and refreshToken carry the correct payloads`, async () => {
        await request(app)
            .get('/getUserTokens')
            .query({ email: emailP, name: nameP })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken, refreshToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ name: nameP, email: emailP, type: typeP, accessToken, refreshToken });
            });
    });

    test(`/getUserTokens responds with status code NO_USER_EMAIL if the user doesn't exist
    1) send a GET request to /getUserTokens with invalid email and name
    2) check that the request responds with { status: STATUS.NO_USER_EMAIL }`, async () => {
        await request(app)
            .get('/getUserTokens')
            .query({ email: 'wrong_email', name: 'wrong_name' })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.NO_USER_EMAIL);
            });
    });
});

describe('test POST /setNewUser', () => {
    test(`/setNewUser responds with status code SUCCESS, accessToken, and refreshToken if it successfully sets a new researcher
    1) send a POST request to /setNewUser with the email, name and type of a new researcher
    2) check that the request responds with { status: STATUS.SUCCESS, res: { accessToken, refreshToken }}
    3) verify that accessToken and refreshToken carry the correct payloads
    4) call GET /getUserTokens with the email of the new researcher
    5) check that the result is 'researcher'`, async () => {
        const newEmail = 'newEmailR@gmail.com';
        const newName = 'newNameR';
        const newType = 'researcher';
        await request(app)
            .post('/setNewUser')
            .send({ email: newEmail, name: newName, type: newType })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken, refreshToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ name: newName, email: newEmail, type: newType, accessToken, refreshToken });
            });
        await request(app)
            .get('/getUserTokens')
            .query({ email: newEmail, name: newName })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken, refreshToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ name: newName, email: newEmail, type: newType, accessToken, refreshToken });
            });
    });

    test(`/setNewUser responds with status code SUCCESS, accessToken, and refreshToken if it successfully sets a new participant
    1) send a POST request to /setNewUser with the email, name and type of a new participant
    2) check that the request responds with { status: STATUS.SUCCESS, res: { accessToken, refreshToken }}
    3) verify that accessToken and refreshToken carry the correct payloads
    4) call GET /getUserTokens with the email of the new participant
    5) check that the result is 'participant'`, async () => {
        const newEmail = 'newEmailP@gmail.com';
        const newName = 'newNameP';
        const newType = 'participant';
        await request(app)
            .post('/setNewUser')
            .send({ email: newEmail, name: newName, type: newType })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken, refreshToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ name: newName, email: newEmail, type: newType, accessToken, refreshToken });
            });
        await request(app)
            .get('/getUserTokens')
            .query({ email: newEmail, name: newName })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken, refreshToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ name: newName, email: newEmail, type: newType, accessToken, refreshToken });
            });
    });

    test(`/setNewUser responds with status code ERROR if the user alreay exists
    1) send a POST request to /setNewUser with the email, name and type of an existing user
    2) check that the request responds with { status: STATUS.ERROR }`, async () => {
        await request(app)
            .post('/setNewUser')
            .send({ email: emailR, name: emailR, type: typeR })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status } = response.body;
                await expect(status).toEqual(STATUS.ERROR);
            });
    });
});

describe('test POST /getAccessTokenFromRefreshToken', () => {
    test(`/getAccessTokenFromRefreshToken responds with status code SUCCESS and accessToken given a refreshToken of a researcher
    1) generate a refreshToken of a researcher using emailR, nameR, and typeR by calling generateRefreshToken
    2) send a POST request to /getAccessTokenFromRefreshToken with the refreshToken
    3) check that the request responds with { status: STATUS.SUCCESS, res: { accessToken }}
    4) verify that the accessToken contains the correct payloads`, async () => {
        const refreshToken = generateRefreshToken({ email: emailR, name: nameR, type: typeR });
        await request(app)
            .post('/getAccessTokenFromRefreshToken')
            .send({ refreshToken })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ email: emailR, name: nameR, type: typeR, accessToken });
            });
    });

    test(`/getAccessTokenFromRefreshToken responds with status code SUCCESS and accessToken given a refreshToken of a participant
    1) generate a refreshToken of a participant using emailP, nameP, and typeP by calling generateRefreshToken
    2) send a POST request to /getAccessTokenFromRefreshToken with the refreshToken
    3) check that the request responds with { status: STATUS.SUCCESS, res: { accessToken }}
    4) verify that the accessToken contains the correct payloads`, async () => {
        const refreshToken = generateRefreshToken({ email: emailP, name: nameP, type: typeP });
        await request(app)
            .post('/getAccessTokenFromRefreshToken')
            .send({ refreshToken })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { accessToken } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await verifyTokens({ email: emailP, name: nameP, type: typeP, accessToken });
            });
    });
});

describe('test GET /getUserFromToken', () => {
    test(`/getUserFromToken responds with status code SUCCESS, email, name, and type given the access token of a researcher
    1) generate an access token of a researcher using emailR, nameR, and typeR by calling generateAccessToken
    2) send a GET request to /getUserFromToken with the access token
    3) check that the request responds with { status: STATUS.SUCCESS, res: { user: { email, name, type }}}
    4) verify that email, name and type correspond to user info of the researcher`, async () => {
        const accessToken = generateAccessToken({ email: emailR, name: nameR, type: typeR });
        await request(app)
            .get('/getUserFromToken')
            .query({ accessToken })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { user: { email, name, type } } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(email).toEqual(emailR);
                await expect(name).toEqual(nameR);
                await expect(type).toEqual(typeR);
            });
    });

    test(`/getUserFromToken responds with status code SUCCESS, email, name, and type given the access token of a participant
    1) generate an access token of a participant using emailP, nameP, and typeP by calling generateAccessToken
    2) send a GET request to /getUserFromToken with the access token
    3) check that the request responds with { status: STATUS.SUCCESS, res: { user: { email, name, type }}}
    4) verify that email, name and type correspond to user info of the participant`, async () => {
        const accessToken = generateAccessToken({ email: emailP, name: nameP, type: typeP });
        await request(app)
            .get('/getUserFromToken')
            .query({ accessToken })
            .set('Content-Type', 'application/json')
            .then(async response => {
                const { status, res: { user: { email, name, type } } } = response.body;
                await expect(status).toEqual(STATUS.SUCCESS);
                await expect(email).toEqual(emailP);
                await expect(name).toEqual(nameP);
                await expect(type).toEqual(typeP);
            });
    });
});