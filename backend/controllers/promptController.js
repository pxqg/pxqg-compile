const connection = require('../models/model');
const { selectFromDB, insertIntoDB, deleteFromTable, updateTable } = require('../lib/util');
const { v1: uuidv1 } = require('uuid'); 

/**
 * Get prompts of a session
 * @param {String} sessionId id of the session that contains the prompts
 * @returns a promise that resolves with the prompts or rejects with an error
 */
exports.getPrompts = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ tableName: 'prompts', conditions: { session_id: sessionId }, columns: ['prompt_id', 'prompt', 'time', 'duration'] }) + ` ORDER BY time ASC`, (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Add a new prompt to a session
 * @param {String} sessionId id of the session
 * @returns a promise that resolves if the addition is successful or rejects with an error
 */
exports.addPrompt = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(insertIntoDB({ tableName: 'prompts', values: { session_id: sessionId, prompt_id: uuidv1(), prompt: 'default prompt', time: '00:00:00', duration: '0' } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Delete a prompt
 * @param {String} promptId id of the prompt 
 * @returns a promise that resolves if the deletion is successful or rejects with an error
 */
exports.deletePrompt = ({ promptId }) => {
    return new Promise((resolve, reject) => {
        connection.query(deleteFromTable({ tableName: 'prompts', conditions: { prompt_id: promptId } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Edit a prompt
 * @param {String} promptId id of the prompt
 * @param {String} prompt content of the prompt
 * @param {String} time timestamp of the prompt 
 * @param {Number} duration duration in seconds before auto-resuming video
 * @returns a promise that resolves if the edition is successful or rejects with an error
 */
exports.editPrompt = ({ promptId, ...params }) => {
    return new Promise((resolve, reject) => {
        connection.query(updateTable({ tableName: 'prompts', values: params, conditions: { prompt_id: promptId } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}