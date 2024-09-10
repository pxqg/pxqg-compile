import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Session } from '.';
import { SESSION_TYPE } from '../../constants';

const onSelect = jest.fn();
const onDelete = jest.fn();

const DEFAULT_PROPS = {
    sessionId: 'session1',
    onSelect,
    onDelete,
    title: 'test-title',
    type: SESSION_TYPE.CHAT,
    disableDelete: false
}
const renderSession = (props = {}) => {
    return render(<Session { ...{ ...DEFAULT_PROPS, ...props }}/>);
}

test(`check the correct rendering of all elements
    1) render the Session component
    2) check that the wrapper is visible
    3) check that the icon wrapper is visible
    4) check that the icon is visible
    5) check that the delete icon is visible
    6) check that the session title is visible
    7) check that the title has 'test'title' as its value`, async () => {
    const utils = await renderSession();
    await expect(utils.getByTestId('Session-wrapper-session1')).toBeVisible();
    await expect(utils.getByTestId('Session-icon-wrapper-session1')).toBeVisible();
    await expect(utils.getByTestId('Session-icon-session1')).toBeVisible();
    await expect(utils.getByTestId('Session-delete-session1')).toBeVisible();
    await expect(utils.getByTestId('Session-title-session1')).toBeVisible();
    await expect(utils.getByTestId('Session-title-session1')).toHaveTextContent('test-title');
});

test(`test the className prop
    1) render the Session component with a className prop
    2) check that the wrapper is visible
    3) check that the wrapper has className as one of its classes`, async () => {
    const utils = await renderSession({ className: 'test-class' });
    await expect(utils.getByTestId('Session-wrapper-session1')).toBeVisible();
    await expect(utils.getByTestId('Session-wrapper-session1')).toHaveClass('test-class');
    
});

test(`test the onSelect prop
    1) render the Session component
    2) click on the icon wrapper
    3) check that onSelect is called
    4) click on the delete icon
    5) check that onSelect is not called`, async () => {
    const utils = await renderSession();
    await fireEvent.click(utils.getByTestId('Session-icon-wrapper-session1'));
    await expect(onSelect).toHaveBeenCalledTimes(1);
    await fireEvent.click(utils.getByTestId('Session-delete-session1'));
    await expect(onSelect).toHaveBeenCalledTimes(1);
});

test(`test the onDelete prop
    1) render the Session component
    2) click on the delete icon
    3) check that onDelete is not called`, async () => {
    const utils = await renderSession();
    await fireEvent.click(utils.getByTestId('Session-delete-session1'));
    await expect(onDelete).toHaveBeenCalledTimes(1);
});


test(`test the disableDelete prop
    1) render the Session component with the disableDelete prop being true
    2) check that the delete icon is not in the document`, async () => {
    const utils = await renderSession({ disableDelete: true });
    await expect(utils.queryByTestId('Session-delete-session1')).not.toBeInTheDocument();
});