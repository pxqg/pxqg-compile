import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as router from 'react-router'
import { ToastContainer } from 'react-toastify';
import '@testing-library/jest-dom';
import { TopBar } from '.';
import { AuthenticationContext } from '../../../lib/contexts';
import { RESPONSE_STATUS, TEXT, USER_TYPE } from '../../constants';
import { act } from 'react-dom/test-utils';

const mockNavigate = jest.fn();
beforeEach(() => {
    document.cookie = 'refreshToken=xxx';
    document.cookie = 'accessToken=yyy';
    jest.spyOn(router, 'useNavigate').mockImplementation(() => mockNavigate);
    jest.spyOn(console, "error").mockImplementation(() => {});
});

const renderTopBar = () => {
    render(<AuthenticationContext.Provider 
        value={{ auth: { email: 'harry.bois@gmail.com', name: 'Harry Bois', type: 'researcher' }, setAuth: () => undefined }}
    >
        <ToastContainer />
        <TopBar />
    </AuthenticationContext.Provider>
    );
}

afterEach(async () => {
    document.cookie = 'refreshToken=;expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = 'accessToken=;expires=Thu, 01 Jan 1970 00:00:00 GMT';
    await jest.clearAllMocks();
    console.error.mockRestore();
});

test(`check the correct rendering of all elements
        1) check the existence of the wrapper div
        2) check the existence of the caption
        3) check the existence of the 'delete user' icon
        4) check the existence of the 'log out' icon
`, async () => {
    await renderTopBar();
    await expect(screen.getByTestId('topbar-wrapper')).toBeInTheDocument();
    await expect(screen.getByTestId('topbar-caption')).toBeInTheDocument();
    await expect(screen.getByTestId('topbar-caption')).toHaveTextContent('Hello, Harry Bois');
    await expect(screen.getByTestId('topbar-delete-user')).toBeInTheDocument();
    await expect(screen.getByTestId('topbar-log-out')).toBeInTheDocument();
});

test(`check tooltip messages of the icons
        1) hover the mouse over the 'delete user' icon
        2) check that tooltip message for the 'delete user' icon is visible
        3) hover the mouse over the 'log out' icon
        4) check that tooltip message for the 'log out' icon is visible
`, async () => {
    await renderTopBar();
    await fireEvent.mouseOver(screen.getByTestId('topbar-delete-user'));
    await expect(screen.getByText(TEXT.DELETE_ACCOUNT)).toBeInTheDocument();
    await fireEvent.mouseOver(screen.getByTestId('topbar-log-out'));
    await expect(screen.getByText(TEXT.LOG_OUT)).toBeInTheDocument();
});

test(`check successful user deletion
        1) mock the fetch request to /deleteUser with a response of SUCCESS
        2) check the existence of the 'delete user' icon
        3) click on the icon
        4) verify that mockFetch has been called once
        5) verify that cookies have been removed
`, async () => {
    const mockFetch = jest.fn(url => {
        const urlObj = new URL(url);
        if(urlObj.pathname === '/getUserFromToken') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'harry.bois@gmail.com',
                    name: 'Harry Bois',
                    type: USER_TYPE.RESEARCHER
                }
            } 
        })});
        else if(urlObj.pathname === '/deleteUser') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
        })});
    });
    await jest.spyOn(global, 'fetch').mockImplementation(mockFetch);
    await renderTopBar();
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(screen.getByTestId('topbar-delete-user')).toBeInTheDocument();
    await act(() => fireEvent.click(screen.getByTestId('topbar-delete-user')));
    await expect(mockFetch).toHaveBeenCalledTimes(2);
    await expect(document.cookie).not.toContain('refreshToken=xxx');
});

test(`check unsuccessful user deletion
        1) mock the fetch request to /deleteUser with a response of ERROR
        2) check the existence of the 'delete user' icon
        3) click on the icon
        4) verify that mockFetch has been called once
        5) verify that cookie is not removed
        6) verify that the ToastContainer with the corresponding error message is in the document
`, async () => {
    const mockFetch = jest.fn(url => {
        const urlObj = new URL(url);
        if(urlObj.pathname === '/getUserFromToken') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'harry.bois@gmail.com',
                    name: 'Harry Bois',
                    type: USER_TYPE.RESEARCHER
                }
            } 
        })});
        else if(urlObj.pathname === '/deleteUser') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.ERROR,
        })});
    });
    await jest.spyOn(global, 'fetch').mockImplementation(mockFetch);
    await renderTopBar();
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(screen.getByTestId('topbar-delete-user')).toBeInTheDocument();
    await act(() => fireEvent.click(screen.getByTestId('topbar-delete-user')));
    await expect(mockFetch).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(screen.getByText('Error deleting user')).toBeVisible());
});

test(`check log out
        1) check the existence of the 'log out' icon
        2) click on the icon
        3) verify that cookie is removed
`, async () => {
    const mockFetch = jest.fn(url => {
        const urlObj = new URL(url);
        if(urlObj.pathname === '/getUserFromToken') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'harry.bois@gmail.com',
                    name: 'Harry Bois',
                    type: USER_TYPE.RESEARCHER
                }
            } 
        })});
    });
    await jest.spyOn(global, 'fetch').mockImplementation(mockFetch);
    await renderTopBar();
    await expect(screen.getByTestId('topbar-log-out')).toBeInTheDocument();
    await act(() => fireEvent.click(screen.getByTestId('topbar-log-out')));
    await expect(document.cookie).not.toContain('refreshToken=xxx');
});