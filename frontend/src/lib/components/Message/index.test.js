import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Message } from '.';
import { getTimeToYYYYMMDDHHMM } from '../../util';

const time = new Date().getTime();

const renderMessage = () => render(<Message message={{ message: 'message', name: 'user', time }}/>);

test(`test the correct rendering of all elements
    1) render Message
    2) check that the wrapper is visible
    3) check that the meta wrapper is visisble
    4) check that the name is visible and has the correct text content
    5) check that the time is visible and has the correct text content
    6) check that TextareaAutosize is visible
`, async () => {
    const utils = await renderMessage();
    await expect(utils.getByTestId('Message-wrapper')).toBeVisible();
    await expect(utils.getByTestId('Message-meta-wrapper')).toBeVisible();
    await expect(utils.getByTestId('Message-name')).toBeVisible();
    await expect(utils.getByTestId('Message-name')).toHaveTextContent('user');
    await expect(utils.getByTestId('Message-time')).toBeVisible();
    await expect(utils.getByTestId('Message-time')).toHaveTextContent(getTimeToYYYYMMDDHHMM(time));
    await expect(utils.getByText('message')).toBeVisible();
});