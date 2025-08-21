import { fireEvent, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EditSessionFileRow } from '.';
import { mockFetch } from '../../util';
import { RESPONSE_STATUS, TEXT } from '../../constants';
import * as router from 'react-router'
import { act } from 'react-dom/test-utils';

const renderEditSessionActionRow = (props = {}) => render(<EditSessionFileRow {...props}/>);

beforeEach(async () => {
    await jest.spyOn(router, 'useParams').mockImplementation(() => ({ sessionId: 'session1' }));
});

afterEach(async () => {
    await jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockRestore();
    jest.spyOn(router, 'useParams').mockRestore();
});

test(`test rendering of elements
    1) render EditSessionFileRow
    2) check that the wrapper is visible
    3) check that the label is visible and has the correct text content
    4) check that the file wrapper is visible
    5) check that the video name is visible and has the correct text content
    6) check that the placeholder is not in the document
    7) check that the upload icon is visible
    8) check that the input file element is in the document
    9) check that mockedFetch has been called once
`, async () => {
    const mockedFetch = await mockFetch({
        '/getVideoInfo': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { name: 'myVideo' }
        },
    });
    let utils = null;
    await act(() => utils = renderEditSessionActionRow());
    await expect(utils.getByTestId('EditSessionFileRow-wrapper')).toBeVisible();
    await expect(utils.getByTestId('EditSessionFileRow-label')).toBeVisible();
    await expect(utils.getByTestId('EditSessionFileRow-label')).toHaveTextContent(TEXT.SOURCE);
    await expect(utils.getByTestId('EditSessionFileRow-file-wrapper')).toBeVisible();
    await expect(utils.getByTestId('EditSessionFileRow-name')).toBeVisible();
    await expect(utils.getByTestId('EditSessionFileRow-name')).toHaveTextContent('myVideo');
    await expect(utils.queryByTestId('EditSessionFileRow-placeholder')).not.toBeInTheDocument();
    await expect(utils.getByTestId('EditSessionFileRow-upload')).toBeVisible();
    await expect(utils.getByTestId('EditSessionFileRow-file')).toBeInTheDocument();
    await expect(mockedFetch).toHaveBeenCalledTimes(1);
});

test(`test the label prop
    1) render EditSessionFileRow with a given label
    2) check that the label has the given value
`, async () => {
    await mockFetch({
        '/getVideoInfo': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { name: 'myVideo' }
        },
    });
    let utils = null;
    await act(() => utils = renderEditSessionActionRow({ label: 'myLabel' }));
    await expect(utils.getByTestId('EditSessionFileRow-label')).toHaveTextContent('myLabel');
});

test(`test the className prop
    1) render EditSessionFileRow with a given className
    2) check that the wrapper has className as one of its classes
`, async () => {
    await mockFetch({
        '/getVideoInfo': {
            status: RESPONSE_STATUS.SUCCESS,
            res: { name: 'myVideo' }
        },
    });
    let utils = null;
    await act(() => utils = renderEditSessionActionRow({ className: 'myClass' }));
    await expect(utils.getByTestId('EditSessionFileRow-wrapper')).toHaveClass('myClass');
});

// Needs to be configured with S3
// test(`test uploading a file
//     1) render EditSessionFileRow
//     2) check that mockedFetch has been called once
//     3) change the file input element to upload a file
//     4) check that mockedFetch has been called 2 times
// `, async () => {
//     const mockedFetch = await mockFetch({
//         '/getVideoInfo': {
//             status: RESPONSE_STATUS.SUCCESS,
//             res: { name: 'myVideo' }
//         },
//         '/uploadVideo': {
//             status: RESPONSE_STATUS.SUCCESS,
//         }
//     });
//     let utils = null;
//     await act(() => utils = renderEditSessionActionRow());
//     await expect(mockedFetch).toHaveBeenCalledTimes(1);
//     await fireEvent.change(utils.getByTestId('EditSessionFileRow-file'), { target: { file: [new File(["xxx"], "test.mp4", { type: "video/mp4" })] } });
//     await act(async () => { await new Promise(r => setTimeout(r, 1000)); });
//     await expect(mockedFetch).toHaveBeenCalledTimes(3);
// });