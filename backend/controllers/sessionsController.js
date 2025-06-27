const fs = require('fs');
const connection = require('../models/model');
const { selectFromDB, insertIntoDB, updateTable, deleteFromTable } = require('../lib/util');
const { v1: uuidv1 } = require('uuid'); 
const { SESSION_TYPE } = require('../lib/constants');
const rootDir = require('app-root-path').path;

/**
 * Get the groups created by a researcher
 * @param {String} email the researcher's email
 * @param {String} groupId id of a group
 * @returns a promise that resolves with the researcher's groups or rejects with an error
 */
exports.getGroups = ({ email, groupId }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ columns: ['group_id', 'title'], tableName: 'session_groups', conditions: { creator_email: email, group_id: groupId }}), (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Get all sessions within a group
 * @param {String} email email of the researcher who created the group
 * @param {String} groupId id of the group
 * @returns a promise that resolves with all sessions within the group or rejects with an error
 */
exports.getSessions = ({ email, groupId }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({
            columns: ['type', 'title', 'session_id'],
            tableName: 'sessions',
            conditions: { creator_email: email, group_id: groupId }
        }), (err, res) => {
            if(err) reject(err);
            resolve(res);
        })
    });
}

/**
 * Create a new group
 * @param {String} email email of the researcher who created the group
 * @param {String} title title of the new group to be created
 * @returns a promise that resolves if the new group is created or rejects with an error
 */
exports.createGroup = ({ email, title = 'Default' }) => {
    return new Promise((resolve, reject) => {
        const groupId = uuidv1();
        connection.query(insertIntoDB({ tableName: 'session_groups', values: { title, group_id: groupId, creator_email: email }}), err => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Edit the title of a group
 * @param {String} title new title of the group
 * @param {String} groupId id of the group to be modified
 * @returns a promise that resolves if the new group is modified or rejects with an error
 */
exports.editGroup = ({ title, groupId }) => {
    return new Promise((resolve, reject) => {
        connection.query(updateTable({ tableName: 'session_groups', values: { title }, conditions: { group_id: groupId } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Delete a group
 * @param {String} groupId id of the group to be deleted 
 * @param {String} email email of the researcher whose groups are to be deleted
 * @returns a promise that resolves if the deletion is successful or rejects with an error
 */
exports.deleteGroup = ({ groupId, email }) => {
    return new Promise((resolve, reject) => {
        connection.query(deleteFromTable({ tableName: 'session_groups', conditions: { group_id: groupId, creator_email: email }}), err => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Delete one single session
 * @param {String} sessionId id of the session to be deleted 
 * @returns a promise that resolves if the deletion is successful or rejects with an error
 */
exports.deleteSession = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        fs.existsSync(`${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`) && fs.rm(`${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`, { recursive: true }, err => err && reject(err));
        connection.query(deleteFromTable({ tableName: 'sessions', conditions: { session_id: sessionId }}), err => {
            if(err) reject(err);
            resolve();
        });
    })
}

/**
 * Create a new session
 * @param {String} email email of the researcher who creates the new session
 * @param {String} groupId id of the group to be deleted 
 * @returns a promise that resolves if the creation is successful or rejects with an error
 */
exports.createSession = ({ email, groupId }) => {
    return new Promise((resolve, reject) => {
        const sessionId = uuidv1();
        !fs.existsSync(`${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`) && fs.mkdirSync(`${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`);
        connection.query(insertIntoDB({
            tableName: 'sessions',
            values: {
                session_id: sessionId,
                creator_email: email,
                title: 'Default',
                scope: '',
                type: SESSION_TYPE.STREAM,
                source: '',
                group_id: groupId,
                track: 'no',
            }
        }), err => {
            if(err) {
                fs.rmSync(`${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`, { recursive: true, force: true });
                reject(err);
            }
            resolve();
        });
    });
}

/**
 * Get info of a session
 * @param {String} sessionId id of the session 
 * @returns a promise that resolves with the info of the session
 */
exports.getSessionInfo = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        connection.query(selectFromDB({ tableName: 'sessions', conditions: { session_id: sessionId }, columns: ['title', 'scope', 'source', 'track', 'type'] }), (err, res) => {
            if(err) reject(err);
            resolve(res);
        });
    });
}

/**
 * Edit a session
 * @param {String} sessionId id of the session to be edited
 * @param {String} title new title of the session
 * @param {String} scope new scope of the session 
 * @param {String} source new source of the session 
 * @param {Boolean} track new track of the session 
 * @param {String} type new type of the session 
 * @returns a promise that resolves if the edition is successful or rejects with an error
 */
exports.editSessionInfo = ({ sessionId, title, scope, source, track, type }) => {
    return new Promise((resolve, reject) => {
        connection.query(updateTable({ tableName: 'sessions', conditions: { session_id: sessionId }, values: { title, scope, source, track, type } }), err => {
            if(err) reject(err);
            resolve();
        });
    });
}

/**
 * Upload the video for a video type session
 * @param {String} sessionId id of the session
 * @param {Object} video the video file
 * @returns a promise that resolves if the upload is successful or rejects with an error 
 */
exports.uploadVideo = ({ sessionId, video }) => {
    return new Promise((resolve, reject) => {
        const dir = `${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`;
        fs.readdirSync(dir)?.forEach(f => fs.rmSync(`${dir}/${f}`));
 
        const destPath = `${dir}/${video.originalname}`
        const readStream = fs.createReadStream(video.path);
        const writeStream = fs.createWriteStream(destPath);

        readStream.pipe(writeStream);

        writeStream.on('finish', () => {
            fs.unlinkSync(video.path);
            resolve();
        });

        writeStream.on('error', (err) => {
            reject(err);
        });
    });
};

/**
 * Get info about an uploaded video
 * @param {String} sessionId id of the session that contains the video
 * @returns a promise that resolves with video info or rejects with an error 
 */
exports.getVideoInfo = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        const dir = `${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`;
        try {
            !fs.existsSync(dir) && fs.mkdirSync(dir);
            resolve(fs.readdirSync(dir)[0]);
        } catch(err) {
            reject(err);
        }
    });
}

/**
 * Delete the uploaded video of a session
 * @param {String} sessionId id of the session
 * @returns a promise that resolves if the deletion is successful or rejects with an error
 */
exports.deleteVideo = ({ sessionId }) => {
    return new Promise((resolve, reject) => {
        fs.existsSync(`${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`) && fs.rm(`${rootDir}/${process.env.SESSIONS_DIR}/${sessionId}`, { recursive: true }, err => err && reject(err));
        resolve();
    });
}

/**
 * Get all sessions accessible to a participant
 * @param {String} email email of the participant
 * @returns a promise that resolves with the session or rejects with an error 
 */
exports.getParticipantSessions = ({ email }) => {
    return new Promise((resolve, reject) => {
        connection.query(`SELECT type, title, session_id FROM sessions WHERE scope='' OR scope LIKE '%${email}%'`, (err, res) => {
            if(err) reject(err);
            resolve(res);
        })
    });
}