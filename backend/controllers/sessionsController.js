const fs = require('fs');
const connection = require('../models/model');
const { selectFromDB, insertIntoDB, updateTable, deleteFromTable } = require('../lib/util');
const { v1: uuidv1 } = require('uuid'); 
const { SESSION_TYPE } = require('../lib/constants');
const rootDir = require('app-root-path').path;
const { S3Client, CreateMultipartUploadCommand, UploadPartCommand, CompleteMultipartUploadCommand, GetObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3")
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner")
const s3 = new S3Client({ region: "us-east-2" })
const bucket = "pxqg-bucket"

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
 * Initiate a multipart upload to S3
 * @param {Object} req Express request object
 * @param {Object} res Express response object
 * @param {String} req.body.sessionId ID of the session the video belongs to
 * @param {String} req.body.fileName name of the file being uploaded
 * @param {String} req.body.contentType MIME type of the file
 * @returns {Object} response containing the S3 uploadId and key if successful
 */
exports.initiateMultipartUpload = async (req, res) => {
    const { sessionId, fileName, contentType } = req.body;

    if (!sessionId || !fileName || !contentType) {
        return res.send({ status: "ERROR", message: "Missing required fields" });
    }

    const key = `sessions/${sessionId}/${fileName}`;
    try {
        const command = new CreateMultipartUploadCommand({
            Bucket: bucket,
            Key: key,
            ContentType: contentType,
        });

        const response = await s3.send(command);

        return res.send({
            status: "SUCCESS",
            res: {
                uploadId: response.UploadId,
                key,
            },
        });
    } catch (err) {
        console.error("[Initiate Multipart Upload Error]", err);
        return res.send({ status: "ERROR", message: err.message });
    }
};

/**
 * Generate a presigned URL for uploading a single part of a multipart upload
 * @param {Object} req Express request object
 * @param {Object} res Express response object
 * @param {String} req.body.key S3 object key for the multipart upload
 * @param {String} req.body.uploadId unique ID of the ongoing multipart upload
 * @param {Number} req.body.partNumber the part number (1-based) being uploaded
 * @returns {Object} response containing a presigned URL valid for 1 hour
 */
exports.generatePresignedPartUrl = async (req, res) => {
    const { key, uploadId, partNumber } = req.body;

    if (!key || !uploadId || !partNumber) {
        return res.send({ status: "ERROR", message: "Missing required fields" });
    }

    try {
        const command = new UploadPartCommand({
            Bucket: bucket,
            Key: key,
            UploadId: uploadId,
            PartNumber: partNumber,
        });

        const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

        return res.send({
            status: "SUCCESS",
            res: { url: signedUrl },
        });
    } catch (err) {
        console.error("[Generate Presigned Part URL Error]", err);
        return res.send({ status: "ERROR", message: err.message });
    }
};

/**
 * Complete a multipart upload after all parts have been uploaded
 * @param {Object} req Express request object
 * @param {Object} res Express response object
 * @param {String} req.body.uploadId unique ID of the multipart upload
 * @param {String} req.body.key S3 object key for the upload
 * @param {Array} req.body.parts array of parts with { ETag, PartNumber }
 * @param {String} req.body.sessionId ID of the session to update in the database
 * @returns {Object} response containing the final S3 object location and key
 */
exports.completeMultipartUpload = async (req, res) => {
    const { uploadId, key, parts, sessionId } = req.body;

    if (!uploadId || !key || !parts || !Array.isArray(parts) || !sessionId) {
        return res.send({ status: "ERROR", message: "Missing or invalid fields" });
    }

    try {
        const command = new CompleteMultipartUploadCommand({
            Bucket: bucket,
            Key: key,
            UploadId: uploadId,
            MultipartUpload: {
                Parts: parts.map(p => ({
                    ETag: p.ETag,
                    PartNumber: p.PartNumber,
                })),
            },
        });

        const result = await s3.send(command);

        // store S3 key to database
        await new Promise((resolve, reject) => {
            connection.query(
                updateTable({
                    tableName: 'sessions',
                    values: { source: key },
                    conditions: { session_id: sessionId }
                }),
                err => err ? reject(err) : resolve()
            );
        });

        return res.send({
            status: "SUCCESS",
            res: {
                location: result.Location,
                key: result.Key,
            },
        });
    } catch (err) {
        console.error("[Complete Multipart Upload Error]", err);
        return res.send({ status: "ERROR", message: err.message });
    }
};

/**
 * Retrieve information about a video uploaded to S3 for a specific session.
 * @param {String} sessionId id of the session that contains the video
 * @returns an object with the video file name, a signed URL for access, and the S3 key
 */
exports.getVideoInfo = async ({ sessionId }) => {
    try {
        // read key from DB
        const row = await new Promise((resolve, reject) => {
            connection.query(
                selectFromDB({
                    tableName: 'sessions',
                    columns: ['source'],
                    conditions: { session_id: sessionId }
                }),
                (err, rows) => (err ? reject(err) : resolve(rows?.[0]))
            );
        });

        const key = row?.source || null;
        if (!key) {
            return { name: null, url: null, key: null };
        }

        const name = key.substring(key.lastIndexOf('/') + 1);

        // generate temp signed URL to allow download of the video
        const getCmd = new GetObjectCommand({ Bucket: bucket, Key: key });
        const url = await getSignedUrl(s3, getCmd, { expiresIn: 3600 });

        return { name, url, key };

    } catch (err) {
        console.error("[getVideoInfo Error]", err);
        return { name: null, url: null, key: null };
    }
};

/**
 * Delete the uploaded video of a session from S3 and clear DB reference
 * @param {String} sessionId id of the session
 * @param {String} key S3 object key of the video to delete
 * @returns a promise that resolves if deletion is successful or rejects with an error
 */
exports.deleteVideo = ({ sessionId }) => {
    return new Promise(async (resolve, reject) => {
        try {
            // look up key from the DB
            const row = await new Promise((resolve, reject) => {
                console.log("[deleteVideo] sessionId=", sessionId);
                connection.query(
                    selectFromDB({
                        tableName: 'sessions',
                        columns: ['source'],
                        conditions: { session_id: sessionId }
                    }),
                    (err, rows) => err ? reject(err) : resolve(rows?.[0])
                );
            });
            if (!row) {
                console.warn("[deleteVideo] No session found for", sessionId);
                return resolve(); // or reject with a 404 if you prefer
            }
            console.log("row", row)
            const key = row?.source;
            console.log("key", key)
            if (!key) return resolve();

            // delete video object from S3
            const command = new DeleteObjectCommand({
                Bucket: bucket,
                Key: key,
            });
            await s3.send(command);

            // clear video reference in DB
            await new Promise((resolve, reject) => {
                connection.query(
                    updateTable({
                        tableName: 'sessions',
                        values: { source: "" },
                        conditions: { session_id: sessionId }
                    }),
                    err => (err ? reject(err) : resolve())
                );
            });

            resolve();
        } catch (err) {
            reject(err);
        }
    });
};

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