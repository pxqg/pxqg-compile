import {fireEvent, render, screen} from '@testing-library/react';
import * as router from 'react-router'
import '@testing-library/jest-dom';
import { SignUp } from '.';
import { AuthenticationContext } from '../../lib/contexts';
import { RESPONSE_STATUS, TEXT, USER_TYPE } from '../../lib/constants';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { act } from 'react-dom/test-utils';

const mockNavigate = jest.fn()

beforeEach(() => {
    window.location = { pathname: '/signup' };
    jest.spyOn(router, 'useNavigate').mockImplementation(() => mockNavigate);
});

afterEach(() => {
    document.cookie = 'accessToken=aaa; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    document.cookie = 'refreshToken=bbb; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    delete window.location;
    jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockRestore();
});

const renderPage = () => {
    return render(<AuthenticationContext.Provider 
        value={{ 
            auth: {
                email: 'test@gmail.com',
                name: 'xxx'
            },
            setAuth: () => undefined
        }}
    >
        <ToastContainer />
        <BrowserRouter>
            <SignUp />
        </BrowserRouter>
    </AuthenticationContext.Provider>
    );
}

test(`check the correct rendering of all elements
        1) render the SignUp page
        2) check the existence of the wrapper div
        3) check the existence of the title div
        4) check the existence of the Tabs component
        5) check the existence of the sign up button div
`, async () => {
    const utils = await renderPage();
    await expect(utils.getByTestId('signup-wrapper')).toBeInTheDocument();
    await expect(utils.getByTestId('signup-title')).toBeInTheDocument();
    await expect(utils.getByTestId('signup-title')).toHaveTextContent(TEXT.USER_TYPE_SELECTION);
    await expect(utils.getByTestId('tabs-wrapper')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-0')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-1')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-0')).toHaveTextContent(USER_TYPE.RESEARCHER);
    await expect(utils.getByTestId('tabs-single-tab-1')).toHaveTextContent(USER_TYPE.PARTICIPANT);
    await expect(utils.getByTestId('signup-button')).toBeInTheDocument();
    await expect(utils.getByTestId('signup-button')).toHaveTextContent(TEXT.SIGN_UP);
});

test(`check user interaction with the tab component
        1) render the SignUp page
        2) check that the researcher tab is selected by default
        3) click on the participant tab, check that the participant tab is selected 
        4) click on the researcher tab, check that the researcher tab is selected 
`, async () => {
    const utils = await renderPage();
    await expect(utils.getByTestId('tabs-wrapper')).toBeInTheDocument();
    const tabResearcher = await utils.getByTestId('tabs-single-tab-0'), tabParticipant = await utils.getByTestId('tabs-single-tab-1');
    await expect(tabResearcher).toBeInTheDocument();
    await expect(tabParticipant).toBeInTheDocument();
    await expect(tabResearcher).toHaveTextContent(USER_TYPE.RESEARCHER);
    await expect(tabParticipant).toHaveTextContent(USER_TYPE.PARTICIPANT);
    await expect(tabResearcher).toHaveClass('selected');
    await expect(tabParticipant).not.toHaveClass('selected');
    await fireEvent.click(tabParticipant);
    await expect(tabResearcher).not.toHaveClass('selected');
    await expect(tabParticipant).toHaveClass('selected');
    await fireEvent.click(tabResearcher);
    await expect(tabResearcher).toHaveClass('selected');
    await expect(tabParticipant).not.toHaveClass('selected');
});

test(`test successful sign up as a researcher
        1) render the SignUp page
        2) check that the researcher tab is selected
        3) click on the sign up button
        4) check that access token and refresh token are stored as cookies
        5) check that navigate has been called with '/dashboard'
`, async () => {
    const mockFetch = jest.fn(() => Promise.resolve({ json: () => ({ 
        status: RESPONSE_STATUS.SUCCESS,
        res: {
            accessToken: 'aaa',
            refreshToken: 'bbb'
        } 
    })}));
    jest.spyOn(global, 'fetch').mockImplementationOnce(mockFetch);
    const utils = await renderPage();
    const button = await utils.getByTestId('signup-button');
    await act(() => fireEvent.click(button));
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(document.cookie).toContain('accessToken=aaa');
    await expect(document.cookie).toContain('refreshToken=bbb');
    await expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
});

test(`test unsuccessful sign up as a researcher
        1) render the SignUp page
        2) check that the researcher tab is selected
        3) click on the sign up button
        4) check that the ToastContainer is shown with the correct message
        5) check that access token and refresh token are not stored as cookies
        6) check that navigate is not called
`, async () => {
    const mockFetch = jest.fn(() => Promise.resolve({ json: () => ({ status: RESPONSE_STATUS.ERROR })}));
    jest.spyOn(global, 'fetch').mockImplementationOnce(mockFetch);
    const utils = await renderPage();
    const button = await utils.getByTestId('signup-button');
    await act(() => fireEvent.click(button));
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(await screen.findByText('Error signing up.')).toBeInTheDocument();
    await expect(document.cookie).not.toContain('accessToken=aaa');
    await expect(document.cookie).not.toContain('refreshToken=bbb');
    await expect(mockNavigate).toHaveBeenCalledTimes(0);
});

test(`test successful sign up as a participant
        1) render the SignUp page
        2) click on the participant tab
        3) click on the sign up button
        4) check that access token and refresh token are stored as cookies
        5) check that navigate has been called with '/sessions'
`, async () => {
    const mockFetch = jest.fn(() => Promise.resolve({ json: () => ({ 
        status: RESPONSE_STATUS.SUCCESS,
        res: {
            accessToken: 'aaa',
            refreshToken: 'bbb'
        } 
    })}));
    jest.spyOn(global, 'fetch').mockImplementationOnce(mockFetch);
    const utils = await renderPage();
    await fireEvent.click(utils.getByTestId('tabs-single-tab-1'));
    await act(() => fireEvent.click(utils.getByTestId('signup-button')));
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(document.cookie).toContain('accessToken=aaa');
    await expect(document.cookie).toContain('refreshToken=bbb');
    await expect(mockNavigate).toHaveBeenCalledWith('/sessions');
});

test(`test unsuccessful sign up as a participant
        1) render the SignUp page
        2) click on the participant tab
        3) click on the sign up button
        4) check that the ToastContainer is shown with the correct message
        5) check that access token and refresh token are not stored as cookies
        6) check that navigate is not called
`, async () => {
    const mockFetch = jest.fn(() => Promise.resolve({ json: () => ({ status: RESPONSE_STATUS.ERROR })}));
    jest.spyOn(global, 'fetch').mockImplementationOnce(mockFetch);
    const utils = await renderPage();
    await act(() => fireEvent.click(utils.getByTestId('tabs-single-tab-1')));
    await act(() => fireEvent.click(utils.getByTestId('signup-button')));
    await expect(mockFetch).toHaveBeenCalledTimes(1);
    await expect(await screen.findByText('Error signing up.')).toBeInTheDocument();
    await expect(document.cookie).not.toContain('accessToken=aaa');
    await expect(document.cookie).not.toContain('refreshToken=bbb');
    await expect(mockNavigate).toHaveBeenCalledTimes(0);
});