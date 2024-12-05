import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MessageRecord } from '.';
import { getTimeToYYYYMMDDHHMM } from '../../util';
import { act } from 'react-dom/test-utils';

const time = new Date().getTime();
const editMessage = jest.fn();
const deleteMessage = jest.fn();

const DEFAULT_PROPS = {
    messageRecord: {
        message: 'message',
        name: 'user',
        time,
        message_id: 'message_id'
    },
    editMessage,
    deleteMessage
};

const renderMessageRecord = () => render(<MessageRecord {...DEFAULT_PROPS}/>);

test(`test the correct rendering of all elements
    1) render MessageRecord
    2) check that the wrapper is visible
    3) check that the meta wrapper is visisble
    4) check that the name is visible and has the correct text content
    5) check that the time is visible and has the correct text content
    6) check that TextareaAutosize is visible
    7) check that the edit icon is visible
    8) check that the delete icon is visible
`, async () => {
    const utils = await renderMessageRecord();
    await expect(utils.getByTestId('MessageRecord-wrapper')).toBeVisible();
    await expect(utils.getByTestId('MessageRecord-meta-wrapper')).toBeVisible();
    await expect(utils.getByTestId('MessageRecord-name')).toBeVisible();
    await expect(utils.getByTestId('MessageRecord-name')).toHaveTextContent('user');
    await expect(utils.getByTestId('MessageRecord-time')).toBeVisible();
    await expect(utils.getByTestId('MessageRecord-time')).toHaveTextContent(getTimeToYYYYMMDDHHMM(time));
    await expect(utils.getByText('message')).toBeVisible();
    await expect(utils.getByTestId('MessageRecord-edit')).toBeVisible();
    await expect(utils.getByTestId('MessageRecord-delete')).toBeVisible();
});

test(`test editting
    1) render MessageRecord
    2) click on the edit icon
    3) change the value of Textarea to 'new message'
    4) check that editMessage is not called
    5) wait for 1500ms
    6) check that editMessage is called once with { messageId: 'message_id', message: 'new message' }
`, async () => {
    const utils = await renderMessageRecord();
    await fireEvent.click(utils.getByTestId('MessageRecord-edit'));
    await fireEvent.change(utils.getByText('message'), { target: { value: 'new message' } });
    await expect(editMessage).toHaveBeenCalledTimes(0);
    await act(async () => { await new Promise(r => setTimeout(r, 1000)); });
    await expect(editMessage).toHaveBeenCalledTimes(1);
    await expect(editMessage).toHaveBeenCalledWith({ messageId: 'message_id', message: 'new message' });
});

test(`test deleting a MessageRecord component
    1) render MessageRecord
    2) click on the delete icon
    3) check that deleteMessage is called once with { messageId: 'message_id' }
`, async () => {
    const utils = await renderMessageRecord();
    await fireEvent.click(utils.getByTestId('MessageRecord-delete'));
    await expect(deleteMessage).toHaveBeenCalledTimes(1);
    await expect(deleteMessage).toHaveBeenCalledWith({ messageId: 'message_id' });
});