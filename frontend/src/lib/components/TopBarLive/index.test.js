import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TopBarLive } from '.';
import * as router from 'react-router'
import { BrowserRouter } from 'react-router-dom';

const mockNavigate = jest.fn();
const renderTopBarLive = () => render(<BrowserRouter><TopBarLive caption='caption' /></BrowserRouter>);

beforeEach(() => {
    jest.spyOn(router, 'useNavigate').mockImplementation(() => mockNavigate);
});

afterEach(() => {
    jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockRestore();
});

test(`test the correct rendering of all elements
    1) render TopBarLive
    2) check that the wrapper is visible
    3) check that the caption is visible and contains the correct text content
    4) check that the exit is visible and contains the correct text content
`, async () => {
    const utils = await renderTopBarLive();
    await expect(utils.getByTestId('TopBarLive-wrapper')).toBeVisible();
    await expect(utils.getByTestId('TopBarLive-caption')).toBeVisible();
    await expect(utils.getByTestId('TopBarLive-caption')).toHaveTextContent('caption');
    await expect(utils.getByTestId('TopBarLive-exit')).toBeVisible();
    await expect(utils.getByTestId('TopBarLive-exit')).toHaveTextContent('Exit');
});

test(`test clicking on Exit
    1) render TopBarLive
    2) click on Exit
    3) check that mockNavigate has been called once with -1
`, async () => {
    const utils = await renderTopBarLive();
    await fireEvent.click(utils.getByTestId('TopBarLive-exit'));
    await expect(utils.getByTestId('TopBarLive-exit')).toHaveTextContent('Exit');
    await expect(mockNavigate).toHaveBeenCalledTimes(1);
    await expect(mockNavigate).toHaveBeenCalledWith(-1);
});