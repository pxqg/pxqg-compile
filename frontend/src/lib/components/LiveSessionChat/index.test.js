import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { LiveSessionChat } from '.';
import { AuthenticationContext } from '../../contexts';
import { RESPONSE_STATUS, USER_TYPE } from '../../constants';
import { BrowserRouter } from 'react-router-dom';
import { mockFetch } from '../../util';

const mockedSocket = {
    on: jest.fn(),
    emit: jest.fn(),
};

beforeEach(() => {
    document.cookie = 'accessToken=aaa;';
    document.cookie = 'refreshToken=bbb;';
    Object.defineProperty(global.navigator, 'mediaDevices', {
        configurable: true,
        value: {
            getUserMedia: jest.fn(() => new Promise(resolve => resolve()))
        }
    })
});

afterEach(() => {
    document.cookie = 'accessToken=aaa; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    document.cookie = 'refreshToken=bbb; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    delete global.navigator.mediaDevices;
    jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockRestore();
});

const renderLiveSessionChat = (type) => {
    return render(<AuthenticationContext.Provider 
        value={{ 
            auth: { email: 'test-email', name: 'test-name', type },
            setAuth: jest.fn()
        }}
    >
        <BrowserRouter>
            <LiveSessionChat socket={mockedSocket}/>
        </BrowserRouter>
    </AuthenticationContext.Provider>
    );
}

test(`check that all elements are correctly rendered for a researcher
    1) render LiveSessionChat as a researcher
    2) check that the video element is visible
    3) check that the img element is not in the document
    4) check that mockedFetch has been called once
`, async () => {
    const mockedFetch = await mockFetch({
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        }
    });
    const utils = await renderLiveSessionChat(USER_TYPE.RESEARCHER);
    await expect(utils.getByTestId('LiveSessionChat-video')).toBeVisible();
    await expect(utils.queryByTestId('LiveSessionChat-mute')).not.toBeInTheDocument();
    await expect(mockedFetch).toHaveBeenCalledTimes(1);
});

test(`check that all elements are correctly rendered for a participant
    1) render LiveSessionChat as a participant
    2) check that the video element is visible
    3) check that the img element is visible
    4) check that mockedFetch has been called once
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
        }
    });
    const utils = await renderLiveSessionChat(USER_TYPE.PARTICIPANT);
    await new Promise(r => setTimeout(r, 1000));
    await expect(utils.getByTestId('LiveSessionChat-video')).toBeVisible();
    await expect(utils.getByTestId('LiveSessionChat-mute')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(1);
});


test(`check that the socket io instance is used correctly for a researcher
    1) render LiveSessionChat as a researcher
    2) check that the socket instance's on method is called once
    3) check that the socket instance's emit method is called twice
`, async () => {
    await mockFetch({
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        }
    });
    await renderLiveSessionChat(USER_TYPE.RESEARCHER);
    await expect(mockedSocket.on).toHaveBeenCalledTimes(1);
    await expect(mockedSocket.emit).toHaveBeenCalledTimes(2);
});

test(`check that the socket io instance is used correctly for a participant
    1) render LiveSessionChat as a participant
    2) check that the socket instance's on method is called once
    3) check that the socket instance's emit method is called twice
`, async () => {
    await mockFetch({
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.PARTICIPANT
                }
            }
        }
    });
    await renderLiveSessionChat(USER_TYPE.PARTICIPANT);
    await expect(mockedSocket.on).toHaveBeenCalledTimes(1);
    await expect(mockedSocket.emit).toHaveBeenCalledTimes(1);
});