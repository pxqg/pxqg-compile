import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { LiveSessionYoutube } from '.';
import { AuthenticationContext } from '../../contexts';
import { RESPONSE_STATUS, SESSION_TYPE, USER_TYPE } from '../../constants';
import { BrowserRouter } from 'react-router-dom';
import * as router from 'react-router'
import { mockFetch } from '../../util';
import { act } from 'react-dom/test-utils';

const mockedSocket = {
    on: jest.fn(),
    emit: jest.fn(),
};

beforeEach(async () => {
    await jest.spyOn(router, 'useParams').mockImplementation(() => ({ sessionId: 'session1' }));
    document.cookie = 'accessToken=aaa;';
    document.cookie = 'refreshToken=bbb;';
});

afterEach(() => {
    document.cookie = 'accessToken=aaa; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    document.cookie = 'refreshToken=bbb; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    jest.clearAllMocks();
    jest.spyOn(router, 'useParams').mockRestore();
    jest.spyOn(global, 'fetch').mockRestore();
});

const renderLiveSessionYoutube = (type) => {
    return render(<AuthenticationContext.Provider 
        value={{ 
            auth: { email: 'test-email', name: 'test-name', type },
            setAuth: jest.fn()
        }}
    >
        <BrowserRouter>
            <LiveSessionYoutube socket={mockedSocket} ref={{ videoRef: { current: null }, videoWrapperRef: { current: null } }}/>
        </BrowserRouter>
    </AuthenticationContext.Provider>
    );
};

test(`test the correct rendering of all elements
    1) render LiveSessionYoutube
    2) check that the youtube iframe is visible
    3) check that mocked fetch has been called 3 times
`, async () => {
    const mockedFetch = await mockFetch({
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.PARTICIPANT
                }
            }
        },
        '/getAllParticipants': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                participants: [
                    { email: 'user1-email', name: 'user1-name' },
                    { email: 'user2-email', name: 'user2-name' },
                ]
            }
        },
        '/getSessionInfo': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                sessionInfo: {
                    title: 'sesion-title',
                    scope: ['user1-email', 'user2-email'],
                    type: SESSION_TYPE.STREAM,
                    track: 'yes',
                    source: 'https://www.youtube.com/watch?v=T3dB8vd42DE'
                }
            }
        },
        '/getPrompts': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                prompts: []
            }
        }
    });
    let utils;
    await act(async () => utils = await renderLiveSessionYoutube(USER_TYPE.RESEARCHER));
    await expect(utils.container.querySelector('.youtube')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(4);
});