import {fireEvent, render} from '@testing-library/react';
import * as router from 'react-router'
import jwtDecode from 'jwt-decode';
import '@testing-library/jest-dom';
import { Home } from '.';
import { AuthenticationContext } from '../../lib/contexts';
import { RESPONSE_STATUS, TEXT, USER_TYPE } from '../../lib/constants';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { act } from 'react-dom/test-utils';

const mockNavigate = jest.fn();
let googleCallback = null;
let googleButton = null;
let mockGoogleInitialize = null;
let mockGoogleRenderButton = null;
let codeCallback = null;
jest.mock('jwt-decode', () => jest.fn());

beforeEach(() => {
    mockGoogleInitialize = jest.fn(({ callback }) => codeCallback = callback);
    googleCallback = () => codeCallback({ credential: process.env.REACT_APP_GOOGLE_ID });
    mockGoogleRenderButton = jest.fn((container) => {
        googleButton = document.createElement('div');
        googleButton.setAttribute('data-testid', 'home-google-button');
        googleButton.setAttribute('id', 'home-google-button');
        googleButton.addEventListener('click', googleCallback);
        container.appendChild(googleButton);
    });
    window.location = { pathname: '/' };
    jest.spyOn(router, 'useNavigate').mockImplementation(() => mockNavigate);
    window.google = { accounts: { id: { 
        initialize: mockGoogleInitialize,
        renderButton: mockGoogleRenderButton,
    }}};
    jwtDecode.mockImplementation(() => ({ email: 'test_email', name: 'test_name' }));
});

afterEach(() => {
    document.cookie = 'accessToken=aaa; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    document.cookie = 'refreshToken=bbb; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    delete window.location;
    delete window.google;
    googleButton.removeEventListener('click', googleCallback);
    jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockRestore();
});

const renderPage = () => {
    return render(<AuthenticationContext.Provider 
        value={{ 
            auth: {},
            setAuth: () => undefined
        }}
    >
        <ToastContainer />
        <BrowserRouter>
            <Home />
        </BrowserRouter>
    </AuthenticationContext.Provider>
    );
}

test(`check the correct rendering of all elements
        1) render the Home page
        2) check the existence of the wrapper div
        3) check the existence of the title div
        4) check the existence of the Tabs component
        5) check the existence of the sign up button div
        5) check the existence of the google button
`, async () => {
    const utils = await renderPage();
    await expect(utils.getByTestId('home-wrapper')).toBeInTheDocument();
    await expect(utils.getByTestId('home-title')).toBeInTheDocument();
    await expect(utils.getByTestId('home-title')).toHaveTextContent(TEXT.APP_TITLE);
    await expect(utils.getByTestId('home-img')).toBeInTheDocument();
    await expect(utils.getByTestId('home-google')).toBeInTheDocument();
    await expect(utils.getByTestId('home-google-button')).toBeInTheDocument();
});

test(`test successful google login as a researcher
        1) render the Home page
        2) check the existence of the google button
        3) click on the google button
        4) check that the callback has been called with the corresponding params
        5) check that access token and refresh token are stored as cookies
        6) check that navigate has been called with '/dashboard'
`, async () => {
    const mockFetch = jest.fn(url => {
        const urlObj = new URL(url);
        if(urlObj.pathname === '/getUserTokens') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                accessToken: 'aaa',
                refreshToken: 'bbb'
            } 
        })});
        else if(urlObj.pathname === '/getUserFromToken') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test_email',
                    name: 'test_name',
                    type: USER_TYPE.RESEARCHER
                }
            }
        })});
    })
    jest.spyOn(global, 'fetch').mockImplementation(mockFetch);
    const utils = await renderPage();
    await expect(utils.getByTestId('home-google-button')).toBeInTheDocument();
    await act(() => fireEvent.click(utils.getByTestId('home-google-button')));
    await expect(mockGoogleInitialize).toHaveBeenCalledWith({
        client_id: process.env.REACT_APP_GOOGLE_ID,
        callback: codeCallback
    });
    await expect(mockGoogleRenderButton).toHaveBeenCalledWith(
        document.getElementById('google-button'),
        { theme: 'filled_blue', size: 'large', text: 'signin_with' }
    );
    await expect(mockFetch).toHaveBeenCalledTimes(2);
    await expect(document.cookie).toContain('accessToken=aaa');
    await expect(document.cookie).toContain('refreshToken=bbb');
    await expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
});

test(`test successful google login as a participant
        1) render the Home page
        2) check the existence of the google button
        3) click on the google button
        4) check that the callback has been called with the corresponding params
        5) check that access token and refresh token are stored as cookies
        6) check that navigate has been called with '/sessions'
`, async () => {
    const mockFetch = jest.fn(url => {
        const urlObj = new URL(url);
        if(urlObj.pathname === '/getUserTokens') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                accessToken: 'aaa',
                refreshToken: 'bbb'
            } 
        })});
        else if(urlObj.pathname === '/getUserFromToken') return Promise.resolve({ json: () => ({
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                user: {
                    email: 'test_email',
                    name: 'test_name',
                    type: USER_TYPE.PARTICIPANT
                }
            } 
        })});
    })
    jest.spyOn(global, 'fetch').mockImplementation(mockFetch);
    const utils = await renderPage();
    await expect(utils.getByTestId('home-google-button')).toBeInTheDocument();
    await act(() => fireEvent.click(utils.getByTestId('home-google-button')));
    await expect(mockGoogleInitialize).toHaveBeenCalledWith({
        client_id: process.env.REACT_APP_GOOGLE_ID,
        callback: codeCallback
    });
    await expect(mockGoogleRenderButton).toHaveBeenCalledWith(
        document.getElementById('google-button'),
        { theme: 'filled_blue', size: 'large', text: 'signin_with' }
    );
    await expect(mockFetch).toHaveBeenCalledTimes(2);
    await expect(document.cookie).toContain('accessToken=aaa');
    await expect(document.cookie).toContain('refreshToken=bbb');
    await expect(mockNavigate).toHaveBeenCalledWith('/sessions');
});

test(`test unregistered users redirection to /signup
        1) render the Home page
        2) check the existence of the google button
        3) click on the google button
        4) check that the callback has been called with the corresponding params
        5) check that navigate has been called with '/signup'
`, async () => {
    const mockFetch = jest.fn(() => Promise.resolve({ json: () => ({ status: RESPONSE_STATUS.NO_USER_EMAIL })}));
    jest.spyOn(global, 'fetch').mockImplementation(mockFetch);
    const utils = await renderPage();
    await expect(utils.getByTestId('home-google-button')).toBeInTheDocument();
    await act(() => fireEvent.click(utils.getByTestId('home-google-button')));
    await expect(mockGoogleInitialize).toHaveBeenCalledWith({
        client_id: process.env.REACT_APP_GOOGLE_ID,
        callback: codeCallback
    });
    await expect(mockGoogleRenderButton).toHaveBeenCalledWith(
        document.getElementById('google-button'),
        { theme: 'filled_blue', size: 'large', text: 'signin_with' }
    );
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(mockNavigate).toHaveBeenCalledWith('/signup');
});

test(`test handling erroneous google response
        1) render the Home page
        2) check the existence of the google button
        3) click on the google button
        4) check that the callback has been called with the corresponding params
        5) check that the toast notifier pops up
`, async () => {
    const mockFetch = jest.fn(() => Promise.resolve({ json: () => ({ status: RESPONSE_STATUS.ERROR })}));
    jest.spyOn(global, 'fetch').mockImplementation(mockFetch);
    const utils = await renderPage();
    await expect(utils.getByTestId('home-google-button')).toBeInTheDocument();
    await act(() => fireEvent.click(utils.getByTestId('home-google-button')));
    await expect(mockGoogleInitialize).toHaveBeenCalledWith({
        client_id: process.env.REACT_APP_GOOGLE_ID,
        callback: codeCallback
    });
    await expect(mockGoogleRenderButton).toHaveBeenCalledWith(
        document.getElementById('google-button'),
        { theme: 'filled_blue', size: 'large', text: 'signin_with' }
    );
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(await utils.findByText('Error logging into your Google account')).toBeVisible();
});