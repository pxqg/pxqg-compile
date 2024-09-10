import {fireEvent, render} from '@testing-library/react';
import '@testing-library/jest-dom';
import { Tabs } from '.';

test(`Rendering of Tabs component
    1) render the Tabs component
    2) check the existence of all elements
`, async () => {
    const utils = await render(<Tabs tabs={['tab1', 'tab2']}/>);
    await expect(utils.getByTestId('tabs-wrapper')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-0')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-1')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-0')).toHaveTextContent('tab1');
    await expect(utils.getByTestId('tabs-single-tab-1')).toHaveTextContent('tab2');
});

test(`customContainerClass prop
    1) render the Tabs component with a provided customContainerClass prop
    2) check the existence of the wrapper element
    3) check if the wrapper element has the value of customContainerClass in its classname
`, async () => {
    const utils = await render(<Tabs tabs={['tab1', 'tab2']} customContainerClass='class'/>);
    await expect(utils.getByTestId('tabs-wrapper')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-wrapper')).toHaveClass('class');
});

test(`customTabClass prop
    1) render the Tabs component with a provided customTabClass prop
    2) check the existence of each tab element
    3) check if each tab element has the value of customTabClass in its classname
`, async () => {
    const utils = await render(<Tabs tabs={['tab1', 'tab2']} customTabClass='class'/>);
    await expect(utils.getByTestId('tabs-single-tab-0')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-0')).toHaveClass('class');
    await expect(utils.getByTestId('tabs-single-tab-1')).toBeInTheDocument();
    await expect(utils.getByTestId('tabs-single-tab-1')).toHaveClass('class');
});

test(`onChange prop
    1) render the Tabs component with a provided onChange prop and two tabs tab1 and tab2
    2) check the existence of each tab element
    3) click on tab2, check if the onChange callback is invoked once
    4) click on tab1, check if the onChange callback is invoked twice
    5) click on tab1, check if the onChange callback is still invoked twice
`, async () => {
    const onChange = jest.fn();
    const utils = await render(<Tabs tabs={['tab1', 'tab2']} onChange={onChange}/>);
    const tab1 = await utils.getByTestId('tabs-single-tab-0'), tab2 = await utils.getByTestId('tabs-single-tab-1');
    await expect(tab1).toBeInTheDocument();
    await expect(tab2).toBeInTheDocument();
    await expect(onChange).toHaveBeenCalledTimes(0);
    await fireEvent.click(tab2);
    await expect(onChange).toHaveBeenCalledTimes(1);
    await fireEvent.click(tab1);
    await expect(onChange).toHaveBeenCalledTimes(2);
    await fireEvent.click(tab1);
    await expect(onChange).toHaveBeenCalledTimes(2);
});

test(`select prop
    1) render the Tabs component with a provided select prop with a value of tab2
    2) check the existence of each tab element
    3) check that tab2 is selected
`, async () => {
    const utils = await render(<Tabs tabs={['tab1', 'tab2']} select='tab2'/>);
    const tab1 = await utils.getByTestId('tabs-single-tab-0'), tab2 = await utils.getByTestId('tabs-single-tab-1');
    await expect(tab1).toBeInTheDocument();
    await expect(tab2).toBeInTheDocument();
    await expect(tab1).not.toHaveClass('selected');
    await expect(tab2).toHaveClass('selected');
});

test(`disable prop
    1) render the Tabs component with the diable prop set to true and the onChange prop
    2) check the existence of each tab element
    3) click on tab2
    4) check that tab1 is still selected
    5) check that onChange is not invoked
`, async () => {
    const onChange = jest.fn();
    const utils = render(<Tabs tabs={['tab1', 'tab2']} disable onChange={onChange}/>);
    const tab1 = await utils.getByTestId('tabs-single-tab-0'), tab2 = await utils.getByTestId('tabs-single-tab-1');
    await expect(tab1).toBeInTheDocument();
    await expect(tab2).toBeInTheDocument();
    await expect(tab1).toHaveClass('selected');
    await expect(tab2).not.toHaveClass('selected');
    await fireEvent.click(tab2);
    await expect(tab1).toHaveClass('selected');
    await expect(tab2).not.toHaveClass('selected');
    await expect(onChange).toHaveBeenCalledTimes(0);
});