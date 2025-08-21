const { server } = require('../../app');
const { SQL_QUERY, SESSION_TYPE } = require('../../lib/constants');
const { insertIntoDB } = require('../../lib/util');
const connection = require('../../models/model');
const sessionsController = require('../sessionsController');
const fs = require('fs');
const rootDir = require('app-root-path').path;
const path = require('path');

const session1 = {
    tableName: 'sessions',
    values: {
        session_id: 'session1-email1',
        creator_email: 'email1',
        title: 'session1-email1-title',
        scope: JSON.stringify(['user1', 'user2']),
        type: SESSION_TYPE.STREAM,
        source: '',
        group_id: 'group1',
        track: 'no',
    }
};

const session2 = {
    tableName: 'sessions',
    values: {
        session_id: 'session2-email1',
        creator_email: 'email1',
        title: 'session2-email1-title',
        scope: '',
        type: SESSION_TYPE.CHAT,
        source: '',
        group_id: 'group1',
        track: 'no',
    }
};

const session3 = {
    tableName: 'sessions',
    values: {
        session_id: 'session1-email2',
        creator_email: 'email2',
        title: 'session1-email2-title',
        scope: '',
        type: SESSION_TYPE.STREAM,
        source: '',
        group_id: 'group2',
        track: 'no',
    }
};

beforeAll(async () => {
    await fs.mkdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`);
    await connection.promise().query(SQL_QUERY.CREATE_SESSION_GROUPS);
    await connection.promise().query(SQL_QUERY.CREATE_SESSIONS);
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group1-email1', title: 'group1-title', creator_email: 'test-email1' }}));
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group2-email1', title: 'group2-title', creator_email: 'test-email1' }}));
    await connection.promise().query(insertIntoDB({ tableName: 'session_groups', values: { group_id: 'group1-email2', title: 'group1-title', creator_email: 'test-email2' }}));
    await connection.promise().query(insertIntoDB(session1));
    await connection.promise().query(insertIntoDB(session2));
    await connection.promise().query(insertIntoDB(session3));
});

afterAll(async () => {
    await server.close();
    await connection.promise().query(SQL_QUERY.DROP_SESSION_GROUPS);
    await connection.promise().query(SQL_QUERY.DROP_SESSIONS);
    await connection.promise().end();
    await fs.rmdirSync(`${rootDir}/${process.env.SESSIONS_DIR}`, { recursive: true }, err => {});
});

describe('test getGroups', () => {
    test(`getGroups successfully retrives groups given a valid group_id`, async () => {
        const res = await sessionsController.getGroups({ groupId: 'group1-email1' });
        await expect(res).toEqual([{ group_id: 'group1-email1', title: 'group1-title' }]);
    });
    
    test(`getGroups returns an empty array given an invalid group_id`, async () => {
        const res = await sessionsController.getGroups({ groupId: 'invalid-groupId' });
        await expect(res).toEqual([]);
    });

    test(`getGroups returns an array of groups given a valid creator email`, async () => {
        const res = await sessionsController.getGroups({ email: 'test-email1' });
        await expect(res).toEqual([
            { group_id: 'group1-email1', title: 'group1-title' },
            { group_id: 'group2-email1', title: 'group2-title' }
        ]);
    });

    test(`getGroups returns an empty array given an invalid email`, async () => {
        const res = await sessionsController.getGroups({ email: 'invalid-email' });
        await expect(res).toEqual([]);
    });

    test(`getGroups returns an array of groups given both a valid group_id and a valid creator_email`, async () => {
        const res = await sessionsController.getGroups({ groupId: 'group1-email1', email: 'test-email1' });
        await expect(res).toEqual([{ group_id: 'group1-email1', title: 'group1-title' }]);
    });

    test(`getGroups returns an empty array given a valid group_id and an invalid creator_email`, async () => {
        const res = await sessionsController.getGroups({ groupId: 'group1-email1', email: 'invalid-email' });
        await expect(res).toEqual([]);
    });

    test(`getGroups returns an empty array given an invalid group_id and a valid creator_email`, async () => {
        const res = await sessionsController.getGroups({ groupId: 'invalid-groupid', email: 'test-email1' });
        await expect(res).toEqual([]);
    });

    test(`getGroups returns an empty array given an invalid group_id and an invalid creator_email`, async () => {
        const res = await sessionsController.getGroups({ groupId: 'invalid-groupid', email: 'invalid-email' });
        await expect(res).toEqual([]);
    });
});

describe('test getSessions', () => {
    test(`getSessions returns an array of sessions given a valid groupId`, async () => {
        const res = await sessionsController.getSessions({ groupId: 'group1' });
        await expect(res).toEqual([
            { type: SESSION_TYPE.STREAM, title: 'session1-email1-title', session_id: 'session1-email1' },
            { type: SESSION_TYPE.CHAT, title: 'session2-email1-title', session_id: 'session2-email1' },
        ]);
    });

    test(`getSessions returns an empty array given an invalid groupId`, async () => {
        const res = await sessionsController.getSessions({ groupId: 'invalid-groupId' });
        await expect(res).toEqual([]);
    });

    test(`getSessions returns an array of sessions given a valid email`, async () => {
        const res = await sessionsController.getSessions({ email: 'email1' });
        await expect(res).toEqual([
            { type: SESSION_TYPE.STREAM, title: 'session1-email1-title', session_id: 'session1-email1' },
            { type: SESSION_TYPE.CHAT, title: 'session2-email1-title', session_id: 'session2-email1' },
        ]);
    });

    test(`getSessions returns an empty array given an invalid email`, async () => {
        const res = await sessionsController.getSessions({ email: 'invalid-email' });
        await expect(res).toEqual([]);
    });

    test(`getSession returns an array of sessions given a valid groupId and a valid email`, async () => {
        const res = await sessionsController.getSessions({ groupdId: 'group1', email: 'email1' });
        await expect(res).toEqual([
            { type: SESSION_TYPE.STREAM, title: 'session1-email1-title', session_id: 'session1-email1' },
            { type: SESSION_TYPE.CHAT, title: 'session2-email1-title', session_id: 'session2-email1' },
        ])
    });

    test(`getSession returns an empty array given an invalid groupId and a valid email`, async () => {
        const res = await sessionsController.getSessions({ groupId: 'invalid-groupId', email: 'email1' });
        await expect(res).toEqual([]);
    });

    test(`getSession returns an empty array given a valid groupId and an invalid email`, async () => {
        const res = await sessionsController.getSessions({ groupdId: 'group1', email: 'invalid email' });
        await expect(res).toEqual([]);
    });

    test(`getSession returns an empty array given an invalid groupId and an invalid email`, async () => {
        const res = await sessionsController.getSessions({ groupdId: 'invalid-group', email: 'invalid email' });
        await expect(res).toEqual([]);
    });
});

describe('test createGroup', () => {
    test('createGroup creates a new group given an email', async () => {
        let res = await sessionsController.getGroups({ email: 'createGroup-email1' });
        await expect(res).toEqual([]);
        await sessionsController.createGroup({ email: 'createGroup-email1' });
        res = await sessionsController.getGroups({ email: 'createGroup-email1' });
        await expect(res.length).toEqual(1);
        await expect(res[0]['title']).toEqual('Default');
    });

    test('createGroup creates a new group given an email and a custom title', async () => {
        let res = await sessionsController.getGroups({ email: 'createGroup-email2' });
        await expect(res).toEqual([]);
        await sessionsController.createGroup({ email: 'createGroup-email2', title: 'createGroup-title1' });
        res = await sessionsController.getGroups({ email: 'createGroup-email2' });
        await expect(res.length).toEqual(1);
        await expect(res[0]['title']).toEqual('createGroup-title1');
    });
});

describe('test editGroup', () => {
    test('editGroup edits the title of a group given a valid group_id and a new title', async () => {
        const res = await sessionsController.editGroup({ title: 'group1-email1-new-title', groupId: 'group1-email1' });
        await expect(res).toEqual();
        await expect(await sessionsController.getGroups({ groupId: 'group1-email1' })).toEqual([{ group_id: 'group1-email1', title: 'group1-email1-new-title' }]);
    });

    test('editGroup resolves if the group_id is invalid', async () => {
        const res = await sessionsController.editGroup({ title: 'group-new-title', groupId: 'invalid-groupId' });
        await expect(res).toEqual();
    });
});

describe('test deleteGroup', () => {
    test('deleteGroup deletes a group given a valid group_id', async () => {
        let res = await sessionsController.deleteGroup({ groupId: 'group1-email2' });
        await expect(res).toEqual();
        res = await sessionsController.getGroups({ groupId: 'group1-email2' });
        await expect(res).toEqual([]);
    });

    test('deleteGroup deletes groups given a valid email', async () => {
        let res = await sessionsController.deleteGroup({ email: 'test-email1' });
        await expect(res).toEqual();
        res = await sessionsController.getGroups({ email: 'test-email1' });
        await expect(res).toEqual([]);
    });

    test('deleteGroup deletes groups given an valid email', async () => {
        let res = await sessionsController.deleteGroup({ email: 'invalid-email' });
        await expect(res).toEqual();
    });

    test('deleteGroup deletes groups given an valid group_id', async () => {
        let res = await sessionsController.deleteGroup({ groupId: 'invalid-groupId' });
        await expect(res).toEqual();
    });
});

describe('test createSession', () => {
    test('createSession creates a new session given a valid email and a valid groupId', async () => {
        let res = await sessionsController.getSessions({ groupId: 'new-session-group' });
        await expect(res).toEqual([]);
        res = await sessionsController.createSession({ email: 'new-session-email', groupId: 'new-session-group' });
        await expect(res).toEqual();
        res = await sessionsController.getSessions({ groupId: 'new-session-group' });
        await expect(res.length).toEqual(1);
        await fs.readdir(`${rootDir}/${process.env.SESSIONS_DIR}`, async (err, files) => await expect(files.length).toEqual(1));
    });
});

describe(`test getSessionInfo`, () => {
    test('getSessionInfo resolves with session info given a valid session id', async () => {
        const res = await sessionsController.getSessionInfo({ sessionId: 'session1-email1' });
        await expect(res).toEqual([{ 
            title: 'session1-email1-title',
            scope: JSON.stringify(['user1', 'user2']),
            type: SESSION_TYPE.STREAM,
            source: '',
            track: 'no',
        }]);
    });

    test('getSessionInfo resolves with an empty array given an invalid session id', async () => {
        const res = await sessionsController.getSessionInfo({ sessionId: 'invalid-session' });
        await expect(res).toEqual([]);
    });
});

describe(`test editSessionInfo`, () => {
    test(`editSessionInfo resolves given a valid session id`, async () => {
        let res = await sessionsController.getSessionInfo({ sessionId: 'session1-email2' });
        await expect(res).toEqual([{
            title: 'session1-email2-title',
            scope: '',
            type: SESSION_TYPE.STREAM,
            source: '',
            track: 'no',
        }]);
        res = await sessionsController.editSessionInfo({
            sessionId: 'session1-email2',
            title: 'new-title',
            scope: JSON.stringify(['user1', 'user2']),
            source: '123jiewaf',
            track: 'yes',
            type: SESSION_TYPE.STREAM,
        });
        await expect(res).toEqual();
        res = await sessionsController.getSessionInfo({ sessionId: 'session1-email2' });
        await expect(res).toEqual([{
            title: 'new-title',
            scope: JSON.stringify(['user1', 'user2']),
            source: '123jiewaf',
            track: 'yes',
            type: SESSION_TYPE.STREAM,
        }]);
    });

    test(`editSessionInfo resolves but does nothing given an invalid session id`, async () => {
        await expect(sessionsController.editSessionInfo({ 
            sessionId: 'invalid-session',
            title: 'new-title',
            scope: JSON.stringify(['user1', 'user2']),
            source: '123jiewaf',
            track: 'yes',
            type: SESSION_TYPE.STREAM
        })).resolves.toEqual();
    });
});

// describe('test uploadVideo', () => {
//     test('uploadVideo rejects with an error if the directory doesn not exist', async () => {
//         const tmpFilePath = path.join(__dirname, 'sample.mp4');
//         fs.writeFileSync(tmpFilePath, 'fake-video-content');
//         const video = { originalname: 'sample.mp4', path: tmpFilePath };
//         await expect(sessionsController.uploadVideo({ sessionId: 'invalid-session', video }))
//             .rejects.toThrow("ENOENT: no such file or directory");
//         fs.unlinkSync(tmpFilePath); 
//     });

//     test('uploadVideo resolves and adds the video to the assets directory if the directory exists', async () => {
//         await sessionsController.createSession({ email: 'new-session', groupId: 'new-session-group' });
//         const res = await sessionsController.getSessions({ groupId: 'new-session-group' });
//         const sessionId = res[0].session_id;
//         const tmpFilePath = path.join(__dirname, 'sample.mp4');
//         fs.writeFileSync(tmpFilePath, 'fake-video-content');
//         const video = { originalname: 'sample.mp4', path: tmpFilePath };
//         await expect(sessionsController.uploadVideo({ sessionId, video })).resolves.toEqual();   
//     });
// });

// describe('test getVideoInfo', () => {
//     test('getVideoInfo resolves with video info given a valid session id', async () => {
//         await sessionsController.createSession({ email: 'new-session', groupId: 'new-session-group' });
//         const res = await sessionsController.getSessions({ groupId: 'new-session-group' });
//         const sessionId = res[0].session_id;
//         const tmpFilePath = path.join(__dirname, 'sample.mp4');
//         fs.writeFileSync(tmpFilePath, 'fake-video-content');
//         const video = { originalname: 'sample.mp4', path: tmpFilePath };
//         await sessionsController.uploadVideo({ sessionId, video });
//         await expect(sessionsController.getVideoInfo({ sessionId })).resolves.toEqual('sample.mp4');
//     });

//     test('getVideoInfo resolves with undefined given an invalid session id', async () => {
//         await expect(sessionsController.getVideoInfo({ sessionId: 'invalid-session' })).resolves.toEqual(undefined);
//     });
// });

// describe('test getVideoInfo', () => {
//     test('getVideoInfo resolves with video info given a valid session id', async () => {
//         await sessionsController.createSession({ email: 'new-session', groupId: 'new-session-group' });
//         const res = await sessionsController.getSessions({ groupId: 'new-session-group' });
//         const sessionId = res[0].session_id;
//         const tmpFilePath = path.join(__dirname, 'sample.mp4');
//         fs.writeFileSync(tmpFilePath, 'fake-video-content');
//         const video = { originalname: 'sample.mp4', path: tmpFilePath };
//         await sessionsController.uploadVideo({ sessionId, video });
//         await expect(sessionsController.getVideoInfo({ sessionId })).resolves.toEqual('sample.mp4');
//     });

//     test('getVideoInfo resolves with undefined given an invalid session id', async () => {
//         await expect(sessionsController.getVideoInfo({ sessionId: 'invalid-session' })).resolves.toEqual(undefined);
//     });
// });

// describe('test getParticipantSessions', () => {
//     test('getParticipantSessions resolves with the sessions given a valid user email', async () => {
//         const res = await sessionsController.getParticipantSessions({ email: 'user1' });
//         await expect(res.length).toEqual(7);
//     });
// });