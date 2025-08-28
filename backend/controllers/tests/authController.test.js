// const jwt = require('jsonwebtoken');
// const { server } = require('../../app');
// const { SQL_QUERY, STATUS } = require('../../lib/constants');
// const { insertIntoDB } = require('../../lib/util');
// const connection = require('../../models/model');
// const { getUserType, setNewUser, generateAccessToken, generateRefreshToken, getUserFromToken, getAccessTokenFromRefreshToken, getAllParticipants } = require('../authController');

// const emailR = 'xxxR@gmail.com';
// const nameR = 'xxxR';
// const typeR = 'researcher';
// const emailP = 'xxxP@gmail.com';
// const nameP = 'xxxP';
// const typeP = 'participant';

// /**
//  * Get difference in hours to test JWT token expiration
//  * @param {Object} startTime a Date object for the start time
//  * @param {Object} endTime a Date object for the end time
//  * @returns difference in hours
//  */
// const getHoursDiff = ({ startTime, endTime }) => Math.round(Math.abs(startTime - endTime) / (60 * 60));


// beforeAll(async () => {
//     await connection.promise().query(SQL_QUERY.CREATE_USER_INFO);
//     await connection.promise().query(insertIntoDB({ tableName: 'user_info', values: { email: emailR, name: nameR, type: typeR } }));
//     await connection.promise().query(insertIntoDB({ tableName: 'user_info', values: { email: emailP, name: nameP, type: typeP } }));
// });

// afterAll(async () => {
//     await server.close();
//     await connection.promise().query(SQL_QUERY.DROP_USER_INFO);
//     await connection.promise().end();
// });

// describe('test getUserType', () => {
//     test(`getUserType successfully retrieves user type 'researcher'
//     1) call getUserType with a valid email
//     2) check that the result contains user information including user type`, async () => {
//         const res = await getUserType({ email: emailR });
//         await expect(res).toEqual([{ type: 'researcher' }]);
//     });

//     test(`getUserType successfully retrieves user type 'participant'
//     1) call getUserType with a valid email
//     2) check that the result contains user information including user type`, async () => {
//         const res = await getUserType({ email: emailP });
//         await expect(res).toEqual([{ type: 'participant' }]);
//     });

//     test(`getUserType returns an empty array if the email doesn't exist
//     1) call getUserType with an invalid email
//     2) check that an empty array is resolved`, async () => {
//         const res = await getUserType({ email: 'wrong_email' });
//         await expect(res).toEqual([]);
//     });
// });

// describe('test setNewUser', () => {
//     test(`setNewUser successfully sets a new user as a researcher'
//     1) call setNewUser with type being equal to researcher
//     2) check that setNewUser resolves
//     3) call getUserType with the email used for the new user
//     4) check that the type retrieved from getUserType is researcher`, async () => {
//         await setNewUser({ email: 'newR@gmail.com', name: 'newR', type: 'researcher' });
//         const res = await getUserType({ email: 'newR@gmail.com' });
//         await expect(res).toEqual([{ type: 'researcher' }]);
//     });

//     test(`setNewUser successfully sets a new user as a participant'
//     1) call setNewUser with type being equal to participant
//     2) check that setNewUser resolves
//     3) call getUserType with the email used for the new user
//     4) check that the type retrieved from getUserType is participant`, async () => {
//         await setNewUser({ email: 'newP@gmail.com', name: 'newP', type: 'participant' });
//         const res = await getUserType({ email: 'newP@gmail.com' });
//         await expect(res).toEqual([{ type: 'participant' }]);
//     });

//     test(`setNewUser rejects with an error if email is repeated'
//     1) call setNewUser with a repeated email
//     2) check that setNewUser rejects with an error`, async () => {
//         await expect(setNewUser({ email: emailP, name: 'newP', type: 'participant' })).rejects.toEqual(new Error("Duplicate entry 'xxxP@gmail.com' for key 'user_info.PRIMARY'"));
//     });

//     test(`setNewUser rejects with an error if the provided type is neither researcher nor participant'
//     1) call setNewUser with an invalid type
//     2) check that setNewUser rejects with an error`, async () => {
//         await expect(setNewUser({ email: 'wrongType@gmail.com', name: 'wrongType', type: 'wrong_type' })).rejects.toEqual(STATUS.INVALID_TYPE);
//     });
// });

// describe('test generateAccessToken', () => {
//     test(`generateAccessToken successfully generates an access token'
//     1) call generateAccessToken with emailR, nameR, typeR and store the returned token in a variable
//     2) check that the token has emailR, nameR, and typeR
//     3) check that the difference between iat and exp is 2 hours`, async () => {
//         const token = await generateAccessToken({ email: emailR, name: nameR, type: typeR });
//         const { email, name, type, iat, exp } = await jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
//         await expect(email).toEqual(emailR);
//         await expect(name).toEqual(nameR);
//         await expect(type).toEqual(typeR);
//         await expect(getHoursDiff({ startTime: iat, endTime: exp })).toEqual(2);
//     });
// });

// describe('test generateRefreshToken', () => {
//     test(`generateRefreshToken successfully generates a refresh token'
//     1) call generateRefreshToken with emailR, nameR, typeR and store the returned token in a variable
//     2) check that the token has emailR, nameR, and typeR
//     3) check that the difference between iat and exp is 3 days`, async () => {
//         const token = await generateRefreshToken({ email: emailR, name: nameR, type: typeR });
//         const { email, name, type, iat, exp } = await jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
//         await expect(email).toEqual(emailR);
//         await expect(name).toEqual(nameR);
//         await expect(type).toEqual(typeR);
//         await expect(getHoursDiff({ startTime: iat, endTime: exp })).toEqual(3 * 24);
//     });
// });

// describe('test getUserFromToken', () => {
//     test(`getUserFromToken successfully resolves with user info based on an access token'
//     1) call generateAccessToken with emailR, nameR, typeR and store the returned token in a variable
//     2) call getUserFromToken with the access token
//     3) check that getUserFromToken resolves with emailR, nameR, and typeR`, async () => {
//         const accessToken = await generateAccessToken({ email: emailR, name: nameR, type: typeR });
//         await expect(await getUserFromToken({ accessToken })).toEqual({ email: emailR, name: nameR, type: typeR });
//     });
// });

// describe('test getAccessTokenFromRefreshToken', () => {
//     test(`getAccessTokenFromRefreshToken successfully resolves with an access token based on a refresh token'
//     1) call generateRefreshToken with emailR, nameR, typeR and store the returned refresh token in a variable
//     2) call getAccessTokenFromRefreshToken with the refresh token and store the returned access token in a variable
//     3) check that the access token contains the correct user info
//     4) check that the access token expires in 2 hours`, async () => {
//         const refreshToken = await generateRefreshToken({ email: emailR, name: nameR, type: typeR });
//         const accessToken = await getAccessTokenFromRefreshToken({ refreshToken });
//         const { email, name, type, iat, exp } = await jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
//         await expect(email).toEqual(emailR);
//         await expect(name).toEqual(nameR);
//         await expect(type).toEqual(typeR);
//         await expect(getHoursDiff({ startTime: iat, endTime: exp })).toEqual(2);
//     });
// });

// describe('test getAllParticipants', () => {
//     test('getAllParticipants retrieves all participants in the system', async () => {
//         const res = await getAllParticipants();
//         await expect(res).toEqual([
//             { email: 'newP@gmail.com', name: 'newP' },
//             { email: emailP, name: nameP},
//         ]);
//     });
// });