const connection = require('../models/model');
const { selectFromDB, insertIntoDB, deleteFromTable } = require('../lib/util');
const { v1: uuidv1 } = require('uuid'); 

/**
 * Get pixels of a session
 * @param {String} sessionId id of the session that contains the pixels
 * @returns a promise that resolves with the pixels or rejects with an error
 */
exports.getPixels = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ tableName: 'pixels', conditions: { session_id: sessionId }, columns: ['color', 'name', 'time', 'pixel_id', 'x', 'y'] }) + ` ORDER BY time ASC`, (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Add a new pixel to a session
 * @param {String} sessionId id of the session
 * @param {String} color color of the pixel
 * @param {String} name name of the participant who clicks on the pixel
 * @param {String} x x coordinate of the pixel in percentage
 * @param {String} y y coordinate of the pixel in percentage
 * @returns a promise that resolves if the addition is successful or rejects with an error
 */
exports.addPixel = ({ sessionId, color, name, x, y }) => {
    return new Promise((resolve, reject) => {
        connection.query(insertIntoDB({ tableName: 'pixels', values: { session_id: sessionId, pixel_id: uuidv1(), color, name, time: new Date().getTime(), x, y } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Delete a pixel
 * @param {String} pixelId id of the pixel 
 * @returns a promise that resolves if the deletion is successful or rejects with an error
 */
exports.deletePixel = ({ pixelId }) => {
    return new Promise((resolve, reject) => {
        connection.query(deleteFromTable({ tableName: 'pixels', conditions: { pixel_id: pixelId } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}