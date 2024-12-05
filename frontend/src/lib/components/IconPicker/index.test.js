import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IconPicker } from '.';
import { act } from 'react-dom/test-utils';
import { ICON_TYPE } from '../../constants';

const DEFAULT_PROPS = {
    actionId: 'action1'
};

const renderIconPicker = (props = {}) => render(<IconPicker { ...{ ...DEFAULT_PROPS, ...props } }/>);

test(`test rendering of the IconPicker component
    1) render IconPicker with DEFAULT_PROPS
    2) check that the wrapper is visible
    3) check that the search wrapper is visible
    4) check that the search icon is visible
    5) check that the search input is visible
    6) check that the type wrapper is visible
    7) check that the type select is visible
    8) check that the color wrapper is visible
    9) check that the icons wrapper is visible
    10) check that the icons wrapper has no children
`, async () => {
    const utils = renderIconPicker();
    await expect(utils.getByTestId('IconPicker-wrapper-action1')).toBeVisible();
    await expect(utils.getByTestId('IconPicker-search-wrapper')).toBeVisible();
    await expect(utils.getByTestId('IconPicker-search-icon')).toBeVisible();
    await expect(utils.getByTestId('IconPicker-search-input')).toBeVisible();
    await expect(utils.getByTestId('IconPicker-type-wrapper')).toBeVisible();
    await expect(utils.getByText(ICON_TYPE.FILLED)).toBeVisible();
    await expect(utils.getByTestId('IconPicker-color-wrapper')).toBeVisible();
    await expect(utils.getByTestId('IconPicker-icons-wrapper')).toBeVisible();
    await expect(utils.getByTestId('IconPicker-icons-wrapper').children).toHaveLength(0);
});

test(`test the className prop
    1) render IconPicker with a given className prop
    2) check that the wrapper has className as one of its classes
`, async () => {
    const utils = renderIconPicker({ className: 'class' });
    await expect(utils.getByTestId('IconPicker-wrapper-action1')).toHaveClass('class');
});

test(`test searching for icons
    1) render IconPicker with DEFAULT_PROPS
    2) change the text of search input
    3) check that icons wrapper has children
`, async () => {
    const utils = renderIconPicker();
    await act(() => fireEvent.change(utils.getByTestId('IconPicker-search-input'), { target: { value: 'book' }}));
    await act(async () => { await new Promise(r => setTimeout(r, 1500)); });
    await expect(utils.getByTestId('IconPicker-icons-wrapper').children).not.toHaveLength(0);
});

test(`test selecting icon type
    1) render IconPicker with DEFAULT_PROPS
    2) put key down on the type selector
    3) click on the option 'outlined'
    4) check that an element with text 'outlined' is visible
    5) check that no element with text 'filled' is in the document
`, async () => {
    const utils = renderIconPicker();
    await act(() => fireEvent.keyDown(utils.getByText(ICON_TYPE.FILLED), { keyCode: 40 }));
    await expect(utils.getByText(ICON_TYPE.OUTLINED));
    await act(() => fireEvent.click(utils.getByText(ICON_TYPE.OUTLINED)));
    await expect(utils.getByText(ICON_TYPE.OUTLINED)).toBeVisible();
    await expect(utils.queryByTestId(ICON_TYPE.FILLED)).not.toBeInTheDocument();
});

test(`test selecting an action
    1) render IconPicker with a mocked editAction prop and a mocked getActions prop
    2) change the text of search input to book
    3) put key down on the type select
    4) click on the option 'outlined'
    5) click on the first child of icons wrapper
    6) check that editAction is called once with { actionId: 'action1', color: '#000000', type: 'outlined', icon: 'book' }
    7) check that getActions is called once with no parameter
`, async () => {
    const editAction = jest.fn();
    const getActions = jest.fn();
    const utils = renderIconPicker({ editAction, getActions });
    await act(() => fireEvent.change(utils.getByTestId('IconPicker-search-input'), { target: { value: 'book' }}));
    await act(async () => { await new Promise(r => setTimeout(r, 1500)); });
    const icon = utils.getByTestId('IconPicker-icons-wrapper').children[0].textContent;
    await act(() => fireEvent.keyDown(utils.getByText(ICON_TYPE.FILLED), { keyCode: 40 }));
    await expect(utils.getByText(ICON_TYPE.OUTLINED));
    await act(() => fireEvent.click(utils.getByText(ICON_TYPE.OUTLINED)));
    await fireEvent.click(utils.getByTestId('IconPicker-icons-wrapper').children[0]);
    await expect(editAction).toHaveBeenCalledTimes(1);
    await expect(editAction).toHaveBeenCalledWith({ actionId: 'action1', color: '#000000', type: 'outlined', icon: 'book' });
    await expect(getActions).toHaveBeenCalledTimes(1);
    await expect(getActions).toHaveBeenCalledWith();
});