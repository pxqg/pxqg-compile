import { fireEvent, render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Action } from '.';
import { act } from 'react-dom/test-utils';

const DEFAULT_PROPS = {
    action: {
        color: '#000000',
        icon: 'book',
        name: 'read',
        action_id: 'waijio2aiowejfi',
        type: 'filled'
    },
    onClick: () => undefined,
}

const renderAction = (props = {}) => render(<Action { ...{ ...DEFAULT_PROPS, ...props } }/>);

test(`test rendering of the Action component
    1) render the Action component with DEFAULT_PROPS
    2) check that the wrapper is visible
    3) check that the icon is visible
`, async () => {
    const utils = await renderAction();
    await expect(utils.getByTestId('action-wrapper')).toBeVisible();
    await expect(utils.getByTestId('action-icon')).toBeVisible();
    await expect(utils.getByTestId('action-icon')).toHaveTextContent('book');
});

test(`test tooltip
    1) render the Action component with DEFAULT_PROPS
    2) mouse enter the icon
    3) check that the text 'read' is visible
`, async () => {
    const utils = await renderAction();
    await act(() => fireEvent.mouseEnter(utils.getByTestId('action-icon')));
    await waitFor(() => expect(utils.getByText('read')).toBeVisible());
});

test(`test the onClick prop
    1) render the Action component with the onClick prop
    2) click on the icon
    3) check that onClick has been called once
`, async () => {
    const onClick = jest.fn();
    const utils = await renderAction({ onClick });
    await fireEvent.click(utils.getByTestId('action-icon'));
    await expect(onClick).toHaveBeenCalledTimes(1);
});