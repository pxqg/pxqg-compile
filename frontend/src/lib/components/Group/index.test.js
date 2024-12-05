import { fireEvent, render } from "@testing-library/react";
import '@testing-library/jest-dom';
import { Group } from ".";
import { act } from "react-dom/test-utils";

const DEFAULT_PROPS = {
    groupId: 'group1',
    title: 'title',
    selected: false,
    onClick: () => undefined,
    onEdit: () => undefined,
    onDelete: () => undefined,
}

const renderGroup = (props = {}) => {
    return render(<Group { ...{ ...DEFAULT_PROPS, ...props }}/>);
}

const onClick = jest.fn();
const onEdit = jest.fn();
const onDelete = jest.fn();

afterEach(async () => {
    await jest.clearAllMocks();
});

test(`check the correct rendering of all elements
    1) render the Group component
    2) check that the wrapper is in the document
    3) check that the title is in the document and has the correct value
    4) check that the edit icon is in the document
    5) check that the delete icon is in the document`, async () => {
    const utils = await renderGroup();
    await expect(utils.getByTestId('group-wrapper-group1')).toBeVisible();
    await expect(utils.getByTestId('group-title-group1')).toBeVisible();
    await expect(utils.getByTestId('group-title-group1')).toHaveValue('title');
    await expect(utils.getByTestId('group-edit-group1')).toBeVisible();
    await expect(utils.getByTestId('group-delete-group1')).toBeVisible();
});

test(`test the className prop
    1) render the Group component with a provided className prop
    2) check that the wrapper is in the document
    3) check that the wrapper has the className prop as one of its classes`, async () => {
    const utils = await renderGroup({ className: 'classTest' });
    await expect(utils.getByTestId('group-wrapper-group1')).toBeVisible();
    await expect(utils.getByTestId('group-wrapper-group1')).toHaveClass('classTest');
});

test(`test the selected prop
    1) render the Group component with the selected prop being true
    2) check that the wrapper is in the document
    3) check that the wrapper has 'selected' as one of its classes
    2) check that the title is in the document
    3) check that the title has 'selected' as one of its classes`, async () => {
    const utils = await renderGroup({ selected: true });
    await expect(utils.getByTestId('group-wrapper-group1')).toBeVisible();
    await expect(utils.getByTestId('group-wrapper-group1')).toHaveClass('selected');
    await expect(utils.getByTestId('group-title-group1')).toBeVisible();
    await expect(utils.getByTestId('group-title-group1')).toHaveClass('selected');
});

test(`test the onClick prop
    1) render the Group component with a provided onClick prop
    2) check that all elements are in the document
    3) click on the wrapper, check that onClick is called
    4) click on the title, check that onClick is called
    5) click on the edit icon, check that onClick is not called
    6) click on the delete icon, check that onClick is not called`, async () => {
    const utils = await renderGroup({ onClick });
    await expect(utils.getByTestId('group-wrapper-group1')).toBeVisible();
    await expect(utils.getByTestId('group-title-group1')).toBeVisible();
    await expect(utils.getByTestId('group-edit-group1')).toBeVisible();
    await expect(utils.getByTestId('group-delete-group1')).toBeVisible();
    await fireEvent.click(utils.getByTestId('group-wrapper-group1'));
    await expect(onClick).toHaveBeenCalledTimes(1);
    await fireEvent.click(utils.getByTestId('group-title-group1'));
    await expect(onClick).toHaveBeenCalledTimes(2);
    await fireEvent.click(utils.getByTestId('group-edit-group1'));
    await expect(onClick).toHaveBeenCalledTimes(2);
    await fireEvent.click(utils.getByTestId('group-delete-group1'));
    await expect(onClick).toHaveBeenCalledTimes(2);
});

test(`test the onEdit prop
    1) render the Group component with a provided onEdit prop
    2) check that title and edit icon are in the document
    3) click on the edit icon
    4) change the value of title
    5) check that onEdit is not called
    6) wait for 1000ms and check that onEdit is called`, async () => {
    const utils = await renderGroup({ onEdit });
    await expect(utils.getByTestId('group-title-group1')).toBeVisible();
    await expect(utils.getByTestId('group-edit-group1')).toBeVisible();
    await fireEvent.click(utils.getByTestId('group-edit-group1'));
    await act(() => fireEvent.change(utils.getByTestId('group-title-group1'), { target: { value: 'new title' }}));
    await expect(utils.getByTestId('group-title-group1')).toHaveValue('new title');
    await expect(onEdit).toHaveBeenCalledTimes(0);
    await act(async () => { await new Promise(r => setTimeout(r, 1000)); });
    await expect(onEdit).toHaveBeenCalledTimes(1);
});

test(`test that click on the title doesn't invoke onClick when editting
    1) render the Group component with a provided onClick prop
    2) check that title and edit icon are in the document
    3) click on the edit icon
    4) click on the title
    5) check that onClick is not called
    6) wait for 1000ms
    7) click on the title
    8) check that onClick is called`, async () => {
    const utils = await renderGroup({ onClick });
    await expect(utils.getByTestId('group-title-group1')).toBeVisible();
    await expect(utils.getByTestId('group-edit-group1')).toBeVisible();
    await act(() => fireEvent.click(utils.getByTestId('group-edit-group1')));
    await fireEvent.click(utils.getByTestId('group-title-group1'));
    await expect(onClick).toHaveBeenCalledTimes(0);
    await act(() => fireEvent.change(utils.getByTestId('group-title-group1'), { target: { value: 'new title' }}));
    await act(async () => { await new Promise(r => setTimeout(r, 1500)); });
    await fireEvent.click(utils.getByTestId('group-title-group1'));
    await expect(onClick).toHaveBeenCalledTimes(1);
});

test(`test the onDelete prop
    1) render the Group component with a provided onDelete prop
    2) check that the delete icon is in the document
    3) click on the delete icon
    4) check that onDelete is called`, async () => {
    const utils = await renderGroup({ onDelete });
    await expect(utils.getByTestId('group-delete-group1')).toBeVisible();
    await fireEvent.click(utils.getByTestId('group-delete-group1'));
    await expect(onDelete).toHaveBeenCalledTimes(1);
});