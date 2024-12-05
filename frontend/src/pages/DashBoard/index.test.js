import { fireEvent, render } from '@testing-library/react';
import * as router from 'react-router'
import '@testing-library/jest-dom';
import { DashBoard } from '.';
import { AuthenticationContext } from '../../lib/contexts';
import { RESPONSE_STATUS, SESSION_TYPE, USER_TYPE } from '../../lib/constants';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { act } from 'react-dom/test-utils';
import { mockFetch } from '../../lib/util';

const mockNavigate = jest.fn();

beforeEach(() => {
    document.cookie = 'accessToken=aaa;';
    document.cookie = 'refreshToken=bbb;';
    jest.spyOn(router, 'useNavigate').mockImplementation(() => mockNavigate);
});

afterEach(() => {
    document.cookie = 'accessToken=aaa; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    document.cookie = 'refreshToken=bbb; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockRestore();
});

const renderDashboard = () => {
    return render(<AuthenticationContext.Provider 
        value={{ 
            auth: { email: 'test-email', name: 'test-name', type: USER_TYPE.RESEARCHER },
            setAuth: jest.fn()
        }}
    >
        <ToastContainer />
        <BrowserRouter>
            <DashBoard />
        </BrowserRouter>
    </AuthenticationContext.Provider>
    );
}

test(`check that all elements are correctly rendered
    1) render the DashBoard page
    2) check that the wrapper div is visible
    3) check that the TopBar component is visible
    4) check that the left sidebar is visible
    5) check that the create group button is visible
    6) check that the create group button has the correct text content
    7) check that all Group components are visible
    8) check that the sessions wrapper is visible
    9) check that all Session components are visible
    10) check that the add session button is visible
    11) verify that fetch has been called 3 times`, async () => {
    const mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                groups: [
                    { group_id: 'group1-id', title: 'group1-title' },
                    { group_id: 'group2-id', title: 'group2-title' },
                ]
            }
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                sessions: [
                    { type: SESSION_TYPE.CHAT, title: 'session1-title', session_id: 'session1-id' },
                    { type: SESSION_TYPE.STREAM, title: 'session2-title', session_id: 'session2-id' },
                    { type: SESSION_TYPE.VIDEO, title: 'session3-title', session_id: 'session3-id' },
                ]
            }
        },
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
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('DashBoard-wrapper')).toBeVisible();
    await expect(utils.getByTestId('topbar-wrapper')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-left-bar')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-create-group')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-create-group')).toHaveTextContent('+ Create');
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(utils.getByTestId('group-wrapper-group2-id')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-sessions')).toBeVisible();
    await expect(utils.getByTestId('Session-wrapper-session1-id')).toBeVisible();
    await expect(utils.getByTestId('Session-wrapper-session2-id')).toBeVisible();
    await expect(utils.getByTestId('Session-wrapper-session3-id')).toBeVisible();
    await expect(utils.getByTestId('AddSession-wrapper')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
});

test(`test 0 session
    1) render the DashBoard page with 0 session,
    2) check that all elements except for the Session components rendered correctly
    3) verify that fetch has been called 3 times`, async () => {
    const mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                groups: [
                    { group_id: 'group1-id', title: 'group1-title' },
                    { group_id: 'group2-id', title: 'group2-title' },
                ]
            }
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                sessions: [],
            }
        },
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
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('DashBoard-wrapper')).toBeVisible();
    await expect(utils.getByTestId('topbar-wrapper')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-left-bar')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-create-group')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-create-group')).toHaveTextContent('+ Create');
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(utils.getByTestId('group-wrapper-group2-id')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-sessions')).toBeVisible();
    await expect(utils.getByTestId('AddSession-wrapper')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
});

test(`test 0 group
    1) render the DashBoard page with 0 group,
    2) check that all elements except for the Session components and Group components rendered correctly
    3) check that fetch has been called 3 times`, async () => {
    const mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                groups: [
                    { group_id: 'group1-id', title: 'group1-title' },
                    { group_id: 'group2-id', title: 'group2-title' },
                ]
            }
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                sessions: [],
            }
        },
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
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('DashBoard-wrapper')).toBeVisible();
    await expect(utils.getByTestId('topbar-wrapper')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-left-bar')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-create-group')).toBeVisible();
    await expect(utils.getByTestId('DashBoard-create-group')).toHaveTextContent('+ Create');
    await expect(utils.getByTestId('DashBoard-sessions')).toBeVisible();
    await expect(utils.getByTestId('AddSession-wrapper')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
});

test(`test create group
    1) render the DashBoard page with 1 group
    2) verify that the create group button is visible
    3) verify that there is one group at this point
    4) vertify that fetch has been called 3 times
    5) click on the create group button
    6) verify that there are now two groups
    7) verify that fetch has been called 2 times`, async () => {
    let mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-title' },
            ]}
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [] }
        },
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        },
        '/createGroup': { status: RESPONSE_STATUS.SUCCESS }
    });
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('DashBoard-create-group')).toBeVisible();
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
    mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-title' },
                { group_id: 'group2-id', title: 'group2-title' }
            ]}
        },
        '/createGroup': { status: RESPONSE_STATUS.SUCCESS }
    })
    await act(() => fireEvent.click(utils.getByTestId('DashBoard-create-group')));
    await expect(utils.getByTestId('group-wrapper-group2-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(2);
});

test(`test edit group
    1) render the group with 1 group
    2) verify that the group is visible
    3) verify that fetch is called 3 times
    4) click on the edit icon
    5) change the text content of the group title
    6) verify that fetch is not called
    7) wait for 1000ms
    8) verify that fetch is called 2 times
    9) verify that the text content of the group title is correct`, async () => {
    let mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-title' },
            ]}
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [] }
        },
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        },
    });
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
    mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-new-title' },
            ]}
        },
        '/editGroup': { status: RESPONSE_STATUS.SUCCESS }
    });
    await act(() => fireEvent.click(utils.getByTestId('group-edit-group1-id')));
    await act(() => fireEvent.change(utils.getByTestId('group-title-group1-id'), { target: { value: 'group1-new-title' }}));
    await expect(mockedFetch).toHaveBeenCalledTimes(0);
    await act(async () => { await new Promise(r => setTimeout(r, 1000)); });
    await expect(mockedFetch).toHaveBeenCalledTimes(2);
    await expect(utils.getByTestId('group-title-group1-id')).toHaveValue('group1-new-title');
});

test(`test delet group
    1) render the DashBoard page with 2 groups
    2) verify that both groups are visible
    3) verify that fetch has been called 3 times
    4) click on the delete icon of the first group
    5) verify that only the second group is in the document
    6) verify that fetch has been called 3 times`, async () => {
    let mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-title' },
                { group_id: 'group2-id', title: 'group2-title' },
            ]}
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [] }
        },
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        },
    });
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(utils.getByTestId('group-wrapper-group2-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
    mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group2-id', title: 'group2-title' },
            ]}
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [] }
        },
        '/deleteGroup': { status: RESPONSE_STATUS.SUCCESS }
    });
    await act(() => fireEvent.click(utils.getByTestId('group-delete-group1-id')));
    await expect(utils.queryByTestId('group-wrapper-group1-id')).not.toBeInTheDocument();
    await expect(utils.queryByTestId('group-wrapper-group2-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
});

test(`test selecting group
    1) render the DashBoard page with 2 groups
    2) verify that both groups are visible
    3) verify that fetch is called 3 times
    4) verify that the first group has selected as one of its classes
    5) click on the second group
    6) verify that the second group has selected as one of its classes`, async () => {
    const mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-title' },
                { group_id: 'group2-id', title: 'group2-title' },
            ]}
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [] }
        },
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        },
    });
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(utils.getByTestId('group-wrapper-group2-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
    await expect(utils.getByTestId('group-wrapper-group1-id')).toHaveClass('selected');
    await expect(utils.getByTestId('group-wrapper-group2-id')).not.toHaveClass('selected');
    await act(() => fireEvent.click(utils.getByTestId('group-wrapper-group2-id')));
    await expect(utils.getByTestId('group-wrapper-group1-id')).not.toHaveClass('selected');
    await expect(utils.getByTestId('group-wrapper-group2-id')).toHaveClass('selected');
});

test(`test deleting a session
    1) render the DashBoard page with 1 group and 2 sessions
    2) verify that both sessions are visible
    3) verify that fetch is called 3 times
    4) click on the delete icon of the first session
    5) verify that only the second session is in the document
    6) verify that fetch is called 2 times`, async () => {
    let mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-title' },
            ]}
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [
                { type: SESSION_TYPE.CHAT, title: 'session1-title', session_id: 'session1-id' },
                { type: SESSION_TYPE.STREAM, title: 'session2-title', session_id: 'session2-id' },
            ]}
        },
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        },
    });
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(utils.getByTestId('Session-wrapper-session1-id')).toBeVisible();
    await expect(utils.getByTestId('Session-wrapper-session2-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
    mockedFetch = await mockFetch({
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [
                { type: SESSION_TYPE.STREAM, title: 'session2-title', session_id: 'session2-id' },
            ]}
        },
        '/deleteSession': {
            status: RESPONSE_STATUS.SUCCESS,
        }
    });
    await act(() => fireEvent.click(utils.getByTestId('Session-delete-session1-id')));
    await expect(utils.queryByTestId('Session-wrapper-session1-id')).not.toBeInTheDocument();
    await expect(utils.getByTestId('Session-wrapper-session2-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(2);
});

test(`test clicking on a session
    1) render the DashBoard page with 1 group and 1 session
    2) verify that the group and the session are visible
    3) verify that fetch is called 3 times
    4) click on the session
    5) verify that navigate is called with '/editSession/:sessionId'`, async () => {
    let mockedFetch = await mockFetch({
        '/getGroups': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { groups: [
                { group_id: 'group1-id', title: 'group1-title' },
            ]}
        },
        '/getSessions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { sessions: [
                { type: SESSION_TYPE.CHAT, title: 'session1-title', session_id: 'session1-id' },
            ]}
        },
        '/getUserFromToken': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test-email',
                    name: 'test-name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        },
    });
    const utils = await renderDashboard();
    await act(() => Promise.resolve());
    await expect(utils.getByTestId('group-wrapper-group1-id')).toBeVisible();
    await expect(utils.getByTestId('Session-wrapper-session1-id')).toBeVisible();
    await expect(mockedFetch).toHaveBeenCalledTimes(3);
    await act(() => fireEvent.click(utils.getByTestId('Session-icon-wrapper-session1-id')));
    await expect(mockNavigate).toHaveBeenCalledWith('/editSession/:session1-id');
});