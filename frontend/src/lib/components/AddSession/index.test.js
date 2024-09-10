import { fireEvent, render } from "@testing-library/react";
import '@testing-library/jest-dom';
import { AddSession } from ".";
import { TEXT } from "../../constants";

const DEFAULT_PROPS = {
    onClick: () => undefined,
}

const renderAddSession = (props = {}) => {
    return render(<AddSession { ...{ ...DEFAULT_PROPS, ...props }}/>);
}

const onClick = jest.fn();

test(`check the correct rendering of all elements
    1) render the AddSession component
    2) check that the wrapper is visisble
    3) check that the icon wrapper is visible
    4) check that the icon is visible
    5) check that the text is visible`, async () => {
    const utils = await renderAddSession();
    await expect(utils.getByTestId('AddSession-wrapper')).toBeVisible();
    await expect(utils.getByTestId('AddSession-icon-wrapper')).toBeVisible();
    await expect(utils.getByTestId('AddSession-icon')).toBeVisible();
    await expect(utils.getByTestId('AddSession-text')).toBeVisible();
    await expect(utils.getByTestId('AddSession-text')).toHaveTextContent(TEXT.CREATE_SESSION);
});

test(`check the className prop
    1) render the AddSession component with a className prop
    2) check that the wrapper is visisble
    3) check that the wrapper has className as one of its classes`, async () => {
    const utils = await renderAddSession({ className: 'classTest' });
    await expect(utils.getByTestId('AddSession-wrapper')).toBeVisible();
    await expect(utils.getByTestId('AddSession-wrapper')).toHaveClass('classTest');
});

test(`check the onClick prop
    1) render the AddSession component with a onClick prop
    2) check that the icon wrapper is visisble
    3) click on the icon wrapper
    4) check that onClick is called`, async () => {
    const utils = await renderAddSession({ onClick });
    await expect(utils.getByTestId('AddSession-icon-wrapper')).toBeVisible();
    await fireEvent.click(utils.getByTestId('AddSession-icon-wrapper'));
    await expect(onClick).toHaveBeenCalledTimes(1);
});