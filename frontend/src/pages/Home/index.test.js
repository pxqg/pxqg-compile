import { fireEvent, render } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Home } from ".";
import { TEXT, ENTER, ENTER_EMAIL } from "../../lib/constants";
import { ToastContainer } from "react-toastify";
import { act } from "react-dom/test-utils";

const mockPost = jest.fn();

jest.mock("../../lib/hooks", () => ({
  useFetch: () => ({
    post: mockPost,
  }),
}));

beforeEach(() => {
  mockPost.mockReset();
});

afterEach(() => {
  jest.clearAllMocks();
});

const renderPage = () => {
  return render(
    <>
      <ToastContainer />
      <Home />
    </>
  );
};

test(`check the correct rendering of all elements
        1) render the Home page
        2) check the existence of the wrapper div
        3) check the existence of the title div
        4) confirms the title matches the expected application title
        5) Check the existiance of the home image element
        6) check the existence of an input field with placeholder text matching ENTER_EMAIL
        7) confirms the existence of the enter
`, async () => {
  const utils = await renderPage();
  await expect(utils.getByTestId("home-wrapper")).toBeInTheDocument();
  await expect(utils.getByTestId("home-title")).toBeInTheDocument();
  await expect(utils.getByTestId("home-title")).toHaveTextContent(
    TEXT.APP_TITLE
  );
  await expect(utils.getByTestId("home-img")).toBeInTheDocument();
  await expect(utils.getByPlaceholderText(ENTER_EMAIL)).toBeInTheDocument();
  await expect(utils.getByText(ENTER)).toBeInTheDocument();
});

test(`test the toast error message appears when email is empty and Enter is clicked
  1) render the Home page
  2) simulate clicking the Enter buttion without filling in email
  3) check that the error toast message appears and is visible
`, async () => {
  const utils = await renderPage();

  await act(async () => {
    fireEvent.click(utils.getByText(ENTER));
  });

  expect(
    await utils.findByText("Please provide your email to enter.")
  ).toBeVisible();
});

test(`test sending magic link API request
  1) make a successful response from the API
  2) render the Home page and get reference to the email input
  3) simulate user typing email and clicking Enter button
  4) verify API was called with correct parameters
  5) verify success message is shown to user
`, async () => {
  mockPost.mockResolvedValue({ success: true });

  const utils = await renderPage();
  const emailInput = utils.getByPlaceholderText(ENTER_EMAIL);

  await act(async () => {
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.click(utils.getByText(ENTER));
  });

  expect(mockPost).toHaveBeenCalledWith({
    route: "/auth/magiclogin",
    params: { destination: "test@example.com" },
    credentials: "include"
  });

  await act(() => new Promise((resolve) => setTimeout(resolve, 2000)));
  expect(document.body).toHaveTextContent(
    "Magic link sent! Please check your email and click the link to proceed"
  );
});

test(`test the toast error message appears when maglic link fails to send
  1) render the Home page and get reference to the email input
  2) simulate user typing email and clicking Enter button
  3) verify error message is shown to user 
`, async () => {
  const utils = await renderPage();
  const emailInput = utils.getByPlaceholderText(ENTER_EMAIL);

  await act(async () => {
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.click(utils.getByText(ENTER));
  });

  await act(() => new Promise((resolve) => setTimeout(resolve, 2000)));
  expect(utils.queryByText(/Processing/)).not.toBeInTheDocument();
  expect(document.body).toHaveTextContent("Error sending magic link");
});

test(`test the enter button and inputs are disabeled; test progress percentages
      updates during API call
  1) mock slow API response
  2) render the Home page and get reference to the email input
  3) simulate user typing email and clicking Enter button
  4) verify inputs to be disabeled
  3) verify progress updates occur
`, async () => {
  mockPost.mockImplementation(
    () =>
      new Promise((resolve) =>
        setTimeout(() => resolve({ success: true }), 2000)
      )
  );

  const utils = await renderPage();
  const emailInput = utils.getByPlaceholderText(ENTER_EMAIL);
  const enterButton = utils.getByText(ENTER);

  await act(async () => {
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.click(utils.getByText(ENTER));
  });

  expect(utils.getByText(/Processing/)).toBeInTheDocument();
  expect(emailInput).toBeDisabled();
  expect(enterButton).toHaveClass("enterLoading");

  await act(() => new Promise((resolve) => setTimeout(resolve, 500)));
  expect(utils.getByText(/Processing 15%/)).toBeInTheDocument();

  await act(() => new Promise((resolve) => setTimeout(resolve, 500)));
  expect(utils.getByText(/Processing 30%/)).toBeInTheDocument();
});
