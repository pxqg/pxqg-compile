import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EditSessionActionRow } from '.';
import { mockFetch } from '../../util';
import { ICON_TYPE, RESPONSE_STATUS, TEXT } from '../../constants';
import * as router from 'react-router'
import { act } from 'react-dom/test-utils';

const renderEditSessionActionRow = (props = {}) => {
    let utils = null;
    act(() => utils = render(<div id='root'><EditSessionActionRow {...props}/></div>));
    return utils;
};

let mockedFetch = null;

beforeEach(async () => {
    await jest.spyOn(router, 'useParams').mockImplementation(() => ({ sessionId: 'session1' }));
    mockedFetch = await mockFetch({
        '/getActions': {
            status: RESPONSE_STATUS.SUCCESS,
            res: {
                actions: [
                    { name: 'action1-name', color: '#192839', icon: 'action1-icon', type: ICON_TYPE.FILLED, action_id: 'action1' },
                    { name: 'action2-name', color: '#9ji3nj', icon: 'action2-icon', type: ICON_TYPE.OUTLINED, action_id: 'action2' },
                ]
            }
        },
    });
});

afterEach(async () => {
    await jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockRestore();
    jest.spyOn(router, 'useParams').mockRestore();
});

test(`test rendering of elements
    1) render EditSessionActionRow
    2) check that the wrapper is visible
    3) check that the label is visible and has the correct text content
    4) check that the actions wrapper is visible
    5) check that two ActionEditor components are visible
    6) check that the add action icon is visible and has the correct text content
    7) check that mockedFetch has been called once
`, async () => {
    let utils = null;
    await act(() => utils = renderEditSessionActionRow());
    await expect(utils.getByTestId('EditSessionActionRow-wrapper')).toBeVisible();
    await expect(utils.getByTestId('EditSessionActionRow-label')).toBeVisible();
    await expect(utils.getByTestId('EditSessionActionRow-label')).toHaveTextContent(TEXT.ACTIONS);
    await expect(utils.getByTestId('EditSessionActionRow-actions-wrapper')).toBeVisible();
    await expect(utils.getByTestId('ActionEditor-action-wrapper-action1')).toBeVisible();
    await expect(utils.getByTestId('EditSessionActionRow-add-action')).toBeVisible();
    await expect(utils.getByTestId('EditSessionActionRow-add-action')).toHaveTextContent(TEXT.ADD);
    await expect(mockedFetch).toHaveBeenCalledTimes(1);
});

test(`test the label prop
    1) render EditSessionActionRow with a given label prop
    2) check that the label has the given value
`, async () => {
    let utils = null;
    await act(() => utils = renderEditSessionActionRow({ label: 'label' }));
    await expect(utils.getByTestId('EditSessionActionRow-label')).toHaveTextContent('label');
});

test(`test the className prop
    1) render EditSessionActionRow with a given className prop
    2) check that the wrapper has className as one of its classes
`, async () => {
    let utils = null;
    await act(() => utils = renderEditSessionActionRow({ className: 'myClass' }));
    await expect(utils.getByTestId('EditSessionActionRow-wrapper')).toHaveClass('myClass');
});