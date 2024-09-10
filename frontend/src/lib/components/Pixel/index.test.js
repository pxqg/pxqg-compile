import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Pixel } from '.';
import { getTimeToYYYYMMDDHHMM } from '../../util';

const time = new Date().getTime();
const deletePixel = jest.fn();

const DEFAULT_PROPS = {
    pixel: {
        name: 'user',
        time,
        color: '#000000',
        x: '12%',
        y: '33%',
        pixel_id: 'pixel_id'
    },
    deletePixel,
};

const renderPixel = () => render(<Pixel {...DEFAULT_PROPS}/>);

test(`test the correct rendering of all elements
    1) render Pixel
    2) check that the wrapper is visible
    3) check that the meta wrapper is visisble
    4) check that the name is visible and has the correct text content
    5) check that the time is visible and has the correct text content
    6) check that the info wrapper is visible
    7) check that the x value is visible and has the correct text content
    8) check that the y value is visible and has the correct text content
    9) check that the color span is visible and has the correct text content
    10) check that the color div is visible
    11) check that the delete icon is visible
`, async () => {
    const utils = await renderPixel();
    await expect(utils.getByTestId('Pixel-wrapper')).toBeVisible();
    await expect(utils.getByTestId('Pixel-meta-wrapper')).toBeVisible();
    await expect(utils.getByTestId('Pixel-name')).toBeVisible();
    await expect(utils.getByTestId('Pixel-name')).toHaveTextContent('user');
    await expect(utils.getByTestId('Pixel-time')).toBeVisible();
    await expect(utils.getByTestId('Pixel-time')).toHaveTextContent(getTimeToYYYYMMDDHHMM(time));
    await expect(utils.getByTestId('Pixel-x')).toBeVisible();
    await expect(utils.getByTestId('Pixel-x')).toHaveTextContent('12%');
    await expect(utils.getByTestId('Pixel-y')).toBeVisible();
    await expect(utils.getByTestId('Pixel-y')).toHaveTextContent('33%');
    await expect(utils.getByTestId('Pixel-color-span')).toBeVisible();
    await expect(utils.getByTestId('Pixel-color-span')).toHaveTextContent('#000000');
    await expect(utils.getByTestId('Pixel-color-div')).toBeVisible();
    await expect(utils.getByTestId('Pixel-delete')).toBeVisible();
});

test(`test deleting a Pixel component
    1) render Pixel
    2) click on the delete icon
    3) check that deletePixel is called once with { pixelId: 'pixel_id' }
`, async () => {
    const utils = await renderPixel();
    await fireEvent.click(utils.getByTestId('Pixel-delete'));
    await expect(deletePixel).toHaveBeenCalledTimes(1);
    await expect(deletePixel).toHaveBeenCalledWith({ pixelId: 'pixel_id' });
});