import { fireEvent, render, screen } from "@testing-library/react";
import * as router from "react-router";
import "@testing-library/jest-dom";
import { SignUp } from ".";
import { AuthenticationContext } from "../../lib/contexts";
import { RESPONSE_STATUS, TEXT } from "../../lib/constants";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { act } from "react-dom/test-utils";

const mockNavigate = jest.fn();

const originalWindow = { ...window };
beforeEach(() => {
  delete window.location;
  window.location = { ...originalWindow, pathname: "/signup" };
  jest.spyOn(router, "useNavigate").mockImplementation(() => mockNavigate);
});

afterEach(() => {
  window.location = originalWindow.location;
  document.cookie = "accessToken=aaa; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
  document.cookie = "refreshToken=bbb; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
  jest.clearAllMocks();
  jest.spyOn(global, "fetch").mockRestore();
});

const renderPage = () => {
  return render(
    <AuthenticationContext.Provider
      value={{
        auth: {
          email: "test@gmail.com",
          name: "xxx",
        },
        setAuth: () => undefined,
      }}
    >
      <ToastContainer />
      <BrowserRouter>
        <SignUp />
      </BrowserRouter>
    </AuthenticationContext.Provider>
  );
};

test(`check the correct rendering of all elements
        1) render the SignUp page
        2) check the existence of the wrapper div
        3) check the existence of form inputs
        4) check the existence of the sign up button div
`, async () => {
  const utils = await renderPage();
  await expect(utils.getByTestId("signup-wrapper")).toBeInTheDocument();
  await expect(utils.getByPlaceholderText("Your email")).toBeInTheDocument();
  await expect(utils.getByPlaceholderText("Your name")).toBeInTheDocument();
  await expect(utils.getByTestId("signup-button")).toBeInTheDocument();
  await expect(utils.getByTestId("signup-button")).toHaveTextContent(
    TEXT.SIGN_UP
  );
});

test(`test successful sign up as a participant
        1) render the SignUp page
        2) click on the sign up button
        3) check that access token and refresh token are stored as cookies
        4) check that navigate has been called with '/dashboard'
`, async () => {
  const mockFetch = jest.fn(() =>
    Promise.resolve({
      json: () => ({
        status: RESPONSE_STATUS.SUCCESS,
        res: {
          accessToken: "aaa",
          refreshToken: "bbb",
        },
      }),
    })
  );
  jest.spyOn(global, "fetch").mockImplementationOnce(mockFetch);
  const utils = await renderPage();
  const emailInput = utils.getByPlaceholderText("Your email");
  const nameInput = utils.getByPlaceholderText("Your name");
  await act(async () => {
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(nameInput, { target: { value: "Test User" } });
    fireEvent.click(utils.getByTestId("signup-button"));
  });
  await expect(mockFetch).toHaveBeenCalledTimes(1);
  await expect(document.cookie).toContain("accessToken=aaa");
  await expect(document.cookie).toContain("refreshToken=bbb");
  await expect(mockNavigate).toHaveBeenCalledWith("/sessions");
});

test(`test unsuccessful sign up as a participant
        1) render the SignUp page
        2) click on the sign up button
        3) check that the ToastContainer is shown with the correct message
        4) check that access token and refresh token are not stored as cookies
        5) check that navigate is not called
`, async () => {
  const mockFetch = jest.fn(() =>
    Promise.resolve({ json: () => ({ status: RESPONSE_STATUS.ERROR }) })
  );
  jest.spyOn(global, "fetch").mockImplementationOnce(mockFetch);
  const utils = await renderPage();
  const emailInput = utils.getByPlaceholderText("Your email");
  const nameInput = utils.getByPlaceholderText("Your name");
  await act(async () => {
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(nameInput, { target: { value: "Test User" } });
    fireEvent.click(utils.getByTestId("signup-button"));
  });
  await expect(mockFetch).toHaveBeenCalledTimes(1);
  await expect(
    await screen.findByText("Error signing up.")
  ).toBeInTheDocument();
  await expect(document.cookie).not.toContain("accessToken=aaa");
  await expect(document.cookie).not.toContain("refreshToken=bbb");
  await expect(mockNavigate).toHaveBeenCalledTimes(0);
});
