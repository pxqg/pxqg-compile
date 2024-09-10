const connection = require('../models/model');
const { selectFromDB, insertIntoDB, updateTable, deleteFromTable } = require('../lib/util');
const { v1: uuidv1 } = require('uuid'); 
const { ACTION_TYPE } = require('../lib/constants');

/**
 * Add a a new default action
 * @param {String} sessionId id of the session that contains the action
 * @returns a promise that resolves if the addition is successful and rejects if an error occurs 
 */
exports.addAction = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(insertIntoDB({ tableName: 'actions', values: { 
            session_id: sessionId,
            action_id: uuidv1(),
            name: 'default action',
            type: ACTION_TYPE.FILLED,
            icon: 'book',
            color: '#000000'
        }}), err => {
            if(err) reject(err);
            else resolve();
        });
    });
}

/**
 * Get actions within a session
 * @param {String} sessionId id of the session that contains the actions
 * @returns a promise that resolves with the actions or rejects with an error
 */
exports.getActions = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ tableName: 'actions', conditions: { session_id: sessionId }, columns: ['action_id', 'name', 'type', 'color', 'icon'] }), (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Edit an action
 * @param {String} actionId id of the action 
 * @param {String} name new name
 * @param {String} color new color
 * @param {String} type new type
 * @param {String} icon new icon
 * @returns a promise tha resolves if the edition is successful or rejects with an error
 */
exports.editAction = ({ actionId, name, color, type, icon }) => {
    return new Promise((resolve, reject) => {
        connection.query(updateTable({ tableName: 'actions', conditions: { action_id: actionId }, values: { name, color, type, icon } }), err => {
            if(err) reject(err);
            resolve();
        })
    });
}

/**
 * Delete an action
 * @param {String} actionId id of the action
 * @returns a promise that resolves if the action is deleted or rejects with an error
 */
exports.deleteAction = ({ actionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(deleteFromTable({ tableName: 'actions', conditions: { action_id: actionId } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}
