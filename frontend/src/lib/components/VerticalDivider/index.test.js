import { render } from "@testing-library/react";
import { VerticalDivider } from ".";
import '@testing-library/jest-dom';


const renderVerticalDivider = (props = {}) => {
    return render(<VerticalDivider {...props}/>);
}

test(`test the correct rendering of all elements
    1) render the VerticalDivider component
    2) check that the div is visible`, async () => {
    const utils = await renderVerticalDivider();
    await expect(utils.getByTestId('VerticalDivider')).toBeVisible();
});

test(`test the className prop
    1) render the VerticalDivider component with a className
    2) check that the div is visible
    3) check that the div has className as one of its classes`, async () => {
    const utils = await renderVerticalDivider({ className: 'test-class' });
    await expect(utils.getByTestId('VerticalDivider')).toBeVisible();
    await expect(utils.getByTestId('VerticalDivider')).toHaveClass('test-class');
});

