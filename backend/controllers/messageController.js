const connection = require('../models/model');
const { selectFromDB, insertIntoDB, updateTable, deleteFromTable } = require('../lib/util');
const { v1: uuidv1 } = require('uuid'); 

/**
 * Get messages of a session
 * @param {String} sessionId id of the session that contains the messages
 * @returns a promise that resolves with the messages or rejects with an error
 */
exports.getMessages = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ tableName: 'messages', conditions: { session_id: sessionId }, columns: ['message', 'name', 'time', 'message_id'] }) + ` ORDER BY time ASC`, (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Edit a message
 * @param {String} messageId id of the message to be altered
 * @param {String} message new message 
 * @returns a promise that resolves if the edition is successful or rejects with an error
 */
exports.editMessage = ({ messageId, message }) => {
    return new Promise((resolve, reject) => {
        connection.query(updateTable({ tableName: 'messages', conditions: { message_id: messageId }, values: { message } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
};

/**
 * Add a new message to a session
 * @param {String} message the new message
 * @param {String} name name of the person who sends the message
 * @param {String} sessionId id of the session
 * @returns Promise<void>
 */
exports.addMessage = ({ message, name, sessionId }) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO messages (session_id, message_id, message, name, time)
      VALUES (?, ?, ?, ?, ?)
    `;
    const params = [sessionId, uuidv1(), message, name, Date.now()];

    connection.query(sql, params, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
};


/**
 * Delete a message
 * @param {String} messageId id of the message 
 * @returns a promise that resolves if the deletion is successful or rejects with an error
 */
exports.deleteMessage = ({ messageId }) => {
    return new Promise((resolve, reject) => {
        connection.query(deleteFromTable({ tableName: 'messages', conditions: { message_id: messageId } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}