const connection = require('../models/model');
const jwt = require('jsonwebtoken');
const { selectFromDB, insertIntoDB, deleteFromTable } = require('../lib/util');
const { USER_TYPE, STATUS } = require('../lib/constants');

/**
 * Get the type of an user given the user's email
 * @param {String} email the user's email
 * @returns a promise that resolves with the user's type or rejects with an error
 */
exports.getUserType = ({ email }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ columns: ['type'], tableName: 'user_info', conditions: { email } }), (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Get the name of an user given the user's email
 * @param {String} email the user's email
 * @returns a promise that resolves with the user's name or rejects with an error
 */
exports.getUserName = ({ email }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ columns: ['name'], tableName: 'user_info', conditions: { email } }), (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Get the user's information given the user's email
 * @param {String} email the user's email
 * @returns a promise that resolves with the user's information or rejects with an error
 */
exports.getUserByEmail = async (email) => {
    return new Promise((resolve, reject) => {
      connection.query(selectFromDB({ columns: ['*'], tableName: 'user_info', conditions: { email } }), (err, res) => {
        if (err) return reject(err);
        if (!res || res.length === 0) {
            return resolve(null);
        }
        return resolve(res[0]);
      });
    });
  };

/**
 * Set up a new user
 * @param {String} email the user's email
 * @param {String} name the user's name
 * @param {String} userType the user's user type
 * @returns a promise that resolves if the insertion is successful or rejects with an error
 */
exports.setNewUser = ({ email, name, type }) => {
    return new Promise((resolve, reject) => {
        if(type !== USER_TYPE.RESEARCHER && type !== USER_TYPE.PARTICIPANT) reject(STATUS.INVALID_TYPE);
        connection.query(insertIntoDB({ tableName: 'user_info', values: { email, name, type } }), (err) => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Generate an access token
 * @param {String} email user email
 * @param {String} name user name
 * @param {String} type user type
 * @returns the access token
 */
exports.generateAccessToken = ({ email, name, type }) => {
    return jwt.sign({ email, name, type }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '2h' });
}

/**
 * Generate a refresh token
 * @param {String} email user email
 * @param {String} name user name
 * @param {String} type user type
 * @returns the refresh token
 */
exports.generateRefreshToken = ({ email, name, type }) => {
    return jwt.sign({ email, name, type }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '3d' });
}

/**
 * Get user information from an access token
 * @param {Object} accessToken the access token 
 * @returns a promise that either resolves with user info or rejects with an error
 */
exports.getUserFromToken = ({ accessToken }) => {
    return new Promise((resolve, reject) => {
        jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET, (err, res) => {
            if(err) reject(err);
            const { email, name, type } = res;
            resolve({ email, name, type });
        });
    });
}

/**
 * Generate an access token based on a refresh token
 * @param {Object} refreshToken the refresh token 
 * @returns a promise that either resolves with the access token or rejects with an error
 */
exports.getAccessTokenFromRefreshToken = ({ refreshToken }) => {
    return new Promise((resolve, reject) => {
        jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, res) => {
            if(err) reject(err);
            resolve(this.generateAccessToken(res));
        });
    });
}

/**
 * Delete a user account
 * @param {String} email email of the user to be deleted
 * @returns a promise that either resolves if the deletion is successful or rejects with an error
 */
exports.deleteUser = ({ email }) => {
    return new Promise((resolve, reject) => {
        connection.query(deleteFromTable({ tableName: 'user_info', conditions: { email }}), err => {
            if(err) reject(err);
            resolve();
        })
    });
}

/**
 * The middleware that authenticates an access token
 * @param {Object} req request of an API call
 * @param {Object} res response of an API call
 * @param {Function} next middleware provided helper
 */
exports.authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if(!token) return res.send({ status: STATUS.INVALID_TOKEN });
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) =>{
        if (err) return res.send({ status: STATUS.INVALID_TOKEN });
        next();
    });
}

/**
 * Retrieves all participants in the system by their email and name
 * @returns a promise that resolves with an array of the participants' email and name, or rejects with an error
 */
exports.getAllParticipants = () => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ tableName: 'user_info', columns: ['email', 'name'], conditions: { type: USER_TYPE.PARTICIPANT } }), (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}