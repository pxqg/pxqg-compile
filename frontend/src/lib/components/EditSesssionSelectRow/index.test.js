import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EditSessionSelectRow } from '.';
import { act } from 'react-dom/test-utils';

const DEFAULT_PROPS = {
    label: 'label',
    placeholder: 'placeholder',
}

const renderEditSessionSelectRow = (props = {}) => render(<EditSessionSelectRow {...{ ...DEFAULT_PROPS, ...props }}/>);

test(`test rendering of elements
    1) render EditSessionSelectRow
    2) check that the wrapper is visible
    3) check that the label is visible and has the correct text value
    4) check that the dropdown wrapper is visible
    5) check that the dropdown is visible through its placeholder
`, async () => {
    const utils = await renderEditSessionSelectRow();
    await expect(utils.getByTestId('EditSessionSelectRow-wrapper')).toBeVisible();
    await expect(utils.getByTestId('EditSessionSelectRow-label')).toBeVisible();
    await expect(utils.getByTestId('EditSessionSelectRow-label')).toHaveTextContent('label');
    await expect(utils.getByTestId('EditSessionSelectRow-select')).toBeVisible();
    await expect(utils.getByText('placeholder')).toBeVisible();
});


test(`test the className prop
    1) render EditSessionSelectRow with a given className prop
    2) check that the wrapper has className as one of its classes
`, async () => {
    const utils = await renderEditSessionSelectRow({ className: 'className' });
    await expect(utils.getByTestId('EditSessionSelectRow-wrapper')).toHaveClass('className');
});


test(`test the defaultValue prop
    1) render EditSessionSelectRow with a given defaultValue prop
    2) check that that input has the defaultValue as its value
`, async () => {
    const utils = await renderEditSessionSelectRow({ defaultValue: { label: 'option1', value: 'option1' }, options: [
        { label: 'option1', value: 'option1' },
        { label: 'option2', value: 'option2' },
    ] });
    await expect(utils.getByText('option1')).toBeVisible();
});

test(`test the value prop
    1) render EditSessionSelectRow with a given value prop
    2) check that that input has the value as its value
`, async () => {
    const utils = await renderEditSessionSelectRow({ value: { label: 'option1', value: 'option1' }, options: [
        { label: 'option1', value: 'option1' },
        { label: 'option2', value: 'option2' },
    ] });
    await expect(utils.getByText('option1')).toBeVisible();
});


test(`test the options prop
    1) render EditSessionInputRow with a given options prop
    2) expand the dropdown
    3) check that all option labels are visible
`, async () => {
    const utils = await renderEditSessionSelectRow({ options: [
        { label: 'option1', value: 'option1' },
        { label: 'option2', value: 'option2' },
    ] });
    await act(() => fireEvent.keyDown(utils.getByText('placeholder'), { keyCode: 40 }));
    await expect(utils.getByText('option1')).toBeVisible();
    await expect(utils.getByText('option2')).toBeVisible();
});

test(`test the onChange prop
    1) render EditSessionInputRow with a given onChange prop
    2) expand the dropdown
    3) click on the first option
    4) check that the text 'option1' is visible but not 'option2'
    5) check that onChange has been called once with { label: 'option1', value: 'option1 }
`, async () => {
    const onChange = jest.fn();
    const utils = await renderEditSessionSelectRow({ onChange, options: [
        { label: 'option1', value: 'option1' },
        { label: 'option2', value: 'option2' },
    ] });
    await act(() => fireEvent.keyDown(utils.getByText('placeholder'), { keyCode: 40 }));
    await act(() => fireEvent.click(utils.getByText('option1')));
    await expect(utils.getByText('option1')).toBeVisible();
    await expect(utils.queryByText('option2')).not.toBeInTheDocument();
    await expect(onChange).toHaveBeenCalledTimes(1);
    await expect(onChange).toHaveBeenCalledWith([{ label: 'option1', value: 'option1' }], {"action": "select-option", "name": undefined, "option": {"label": "option1", "value": "option1"}});
});