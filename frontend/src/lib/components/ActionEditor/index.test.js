import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ActionEditor } from '.';

const DEFAULT_PROPS = {
    action: {
        color: '#000000',
        icon: 'book',
        name: 'read',
        action_id: 'action1',
        type: 'filled'
    },
}

const renderActionEditor = (props = {}) => render(<div id='root'><ActionEditor { ...{ ...DEFAULT_PROPS, ...props} }/></div>);

test(`test rendering of ActionEditor
    1) render ActionEditor with DEFAULT_PROPS
    2) check that the wrapper is visible
    3) check that the action wrapper is visible
    4) check that the action icon is visible
    5) check that the action name is visible
    6) check that the deletion icon is visible
    7) check that the IconPicker is not visible
`, async () => {
    const utils = renderActionEditor();
    await expect(utils.getByTestId('ActionEditor-wrapper')).toBeVisible();
    await expect(utils.getByTestId('ActionEditor-action-wrapper-action1')).toBeVisible();
    await expect(utils.getByTestId('ActionEditor-action-icon')).toBeVisible();
    await expect(utils.getByTestId('ActionEditor-action-name')).toBeVisible();
    await expect(utils.getByTestId('ActionEditor-delete')).toBeVisible();
    await expect(utils.queryByTestId('IconPicker-wrapper-action1')).not.toBeInTheDocument();
});

test(`test toggle IconPicker
    1) render ActionEditor with DEFAULT_PROPS
    2) check that the IconPicker is not visible
    3) click on the action icon
    4) check that the IconPicker is visible
    5) click on the action icon again
    6) check that the IconPicker is not visible
`, async () => {
    const utils = renderActionEditor();
    await expect(utils.queryByTestId('IconPicker-wrapper-action1')).not.toBeInTheDocument();
    await fireEvent.click(utils.getByTestId('ActionEditor-action-icon'));
    await expect(utils.queryByTestId('IconPicker-wrapper-action1')).toBeInTheDocument();
    await fireEvent.click(utils.getByTestId('ActionEditor-action-icon'));
    await expect(utils.queryByTestId('IconPicker-wrapper-action1')).not.toBeInTheDocument();
});

test(`test editting action name
    1) render ActionEditor with a mocked editAction
    2) change the text content of the action name input element to 'new-name'
    3) check that editAction has been called once with { actionId: 'action1', name: 'new-name' }
`, async () => {
    const editAction = jest.fn();
    const utils = renderActionEditor({ editAction });
    await fireEvent.change(utils.getByTestId('ActionEditor-action-name'), { target: { value: 'new-name' } });
    await new Promise(r => setTimeout(r, 1000));
    await expect(editAction).toHaveBeenCalledTimes(1);
    await expect(editAction).toHaveBeenCalledWith({ actionId: 'action1', name: 'new-name' });
});

test(`test deleting an action
    1) render ActionEditor with a mocked deleteAction
    2) click on the delete action icon
    3) check that deleteAction has been called once with { actionId: 'action1' }
`, async () => {
    const deleteAction = jest.fn();
    const utils = renderActionEditor({ deleteAction });
    await fireEvent.click(utils.getByTestId('ActionEditor-delete'));
    await expect(deleteAction).toHaveBeenCalledTimes(1);
    await expect(deleteAction).toHaveBeenCalledWith({ actionId: 'action1' });
});