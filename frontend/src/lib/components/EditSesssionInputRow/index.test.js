import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EditSessionInputRow } from '.';

const DEFAULT_PROPS = {
    label: 'label',
    placeholder: 'placeholder',
}

const renderEditSessionInputRow = (props = {}) => render(<EditSessionInputRow {...{ ...DEFAULT_PROPS, ...props }}/>);

test(`test rendering of elements
    1) render EditSessionInputRow
    2) check that the wrapper is visible
    3) check that the label is visible and has the correct text value
    4) check that the input box is visible
`, async () => {
    const utils = await renderEditSessionInputRow();
    await expect(utils.getByTestId('EditSessionInputRow-wrapper')).toBeVisible();
    await expect(utils.getByTestId('EditSessionInputRow-label')).toBeVisible();
    await expect(utils.getByTestId('EditSessionInputRow-label')).toHaveTextContent('label');
    await expect(utils.getByTestId('EditSessionInputRow-input')).toBeVisible();
});

test(`test the className prop
    1) render EditSessionInputRow with a given className prop
    2) check that the wrapper has className as one of its classes
`, async () => {
    const utils = await renderEditSessionInputRow({ className: 'className' });
    await expect(utils.getByTestId('EditSessionInputRow-wrapper')).toHaveClass('className');
});

test(`test the placeholder prop
    1) render EditSessionInputRow with a given placeholder prop and no defaultValue
    2) check that that input has the placeholder value as its text content
`, async () => {
    const utils = await renderEditSessionInputRow();
    await expect(utils.getByPlaceholderText('placeholder')).toBeVisible();
});

test(`test the defaultValue prop
    1) render EditSessionInputRow with a given defaultValue prop
    2) check that that input has the defaultValue as its value
`, async () => {
    const utils = await renderEditSessionInputRow({ defaultValue: 'defaultValue' });
    await expect(utils.getByTestId('EditSessionInputRow-input')).toHaveValue('defaultValue');
});

test(`test the onChange prop
    1) render EditSessionInputRow with a given onChange prop
    2) alter the value of the input box
    2) check that the mocked onChange function has been called once
`, async () => {
    const onChange = jest.fn();
    const utils = await renderEditSessionInputRow({ onChange });
    await fireEvent.change(utils.getByTestId('EditSessionInputRow-input'), { target: { value: 'new value' } })
    await expect(onChange).toHaveBeenCalledTimes(1);
});