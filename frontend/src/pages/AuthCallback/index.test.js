import { render, screen, waitFor } from "@testing-library/react";
import { AuthCallback } from ".";
import { AuthenticationContext } from "../../lib/contexts";
import { RESPONSE_STATUS } from "../../lib/constants";
import * as router from "react-router";
import "@testing-library/jest-dom";
import { ToastContainer } from "react-toastify";
import { act } from "react-dom/test-utils";

const mockNavigate = jest.fn();
const mockGet = jest.fn();
const mockSetCookie = jest.fn();

jest.mock("../../lib/hooks", () => ({
  useFetch: () => ({
    get: mockGet,
  }),
  useAuth: ({ checkCookie }) => ({
    auth: checkCookie ? { type: "researcher", email: "test@example.com" } : {},
    setCookie: mockSetCookie,
  }),
}));

const renderAuthCallback = (searchParams = "") => {
  jest.spyOn(router, "useLocation").mockImplementation(() => ({
    search: searchParams,
  }));

  return render(
    <AuthenticationContext.Provider
      value={{
        auth: {},
        setAuth: () => undefined,
      }}
    >
      <ToastContainer />
      <AuthCallback />
    </AuthenticationContext.Provider>
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(router, "useNavigate").mockImplementation(() => mockNavigate);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.spyOn(global, "fetch").mockRestore();
  jest.spyOn(router, "useLocation").mockRestore();
  jest.spyOn(router, "useNavigate").mockRestore();
});

test(`check that all elements are correctly rendered
    1) render the AuthCallback page
    2) check that the loading message is displayed`, async () => {
  const utils = renderAuthCallback();
  await expect(utils.getByText("Verifying your login...")).toBeInTheDocument();
});

test(`test successful magic link authenticaion flow for researcher
    1) render with valid email parameter
    2) mock successful API response
    3) verify loading message is shown
    4) verify API call is made with correct parameters
    5) verify cookies are set and navigation is successful to dashboard`, async () => {
  const searchParams = new URLSearchParams();
  searchParams.set("email", "test@example.com");
  mockGet.mockImplementation(() =>
    Promise.resolve({
      status: RESPONSE_STATUS.SUCCESS,
      res: {
        accessToken: "test-access-token",
        refreshToken: "test-refresh-token",
      },
    })
  );
  await act(async () => renderAuthCallback(searchParams.toString()));

  await waitFor(() => {
    expect(mockGet).toHaveBeenCalledWith({
      route: "/getUserTokens",
      params: { email: "test@example.com" },
    });

    expect(mockSetCookie).toHaveBeenCalledWith([
      {
        key: "accessToken",
        value: "test-access-token",
        attributes: { expires: expect.any(Date) },
      },
      {
        key: "refreshToken",
        value: "test-refresh-token",
        attributes: { expires: 3 },
      },
    ]);

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });
});

test(`test successful magic link authenticaion flow for participant
    1) render with valid email parameter
    2) mock successful API response
    3) verify loading message is shown
    4) verify API call is made with correct parameters
    5) verify cookies are set and navigation is successful to dashboard`, async () => {
  const searchParams = new URLSearchParams();
  searchParams.set("email", "test@example.com");
  mockGet.mockImplementation(() =>
    Promise.resolve({
      status: RESPONSE_STATUS.SUCCESS,
      res: {
        accessToken: "test-access-token",
        refreshToken: "test-refresh-token",
      },
    })
  );
  jest.mock("../../lib/hooks", () => ({
    useFetch: () => ({
      get: mockGet,
    }),
    useAuth: ({ checkCookie }) => ({
      auth: checkCookie
        ? { type: "participant", email: "test@example.com" }
        : {},
      setCookie: mockSetCookie,
    }),
  }));
  await act(async () => renderAuthCallback(searchParams.toString()));

  expect(screen.getByText("Verifying your login...")).toBeInTheDocument();

  await waitFor(() => {
    expect(mockGet).toHaveBeenCalledWith({
      route: "/getUserTokens",
      params: { email: "test@example.com" },
    });

    expect(mockSetCookie).toHaveBeenCalledWith([
      {
        key: "accessToken",
        value: "test-access-token",
        attributes: { expires: expect.any(Date) },
      },
      {
        key: "refreshToken",
        value: "test-refresh-token",
        attributes: { expires: 3 },
      },
    ]);

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });
});

test(`test the toast error message appears with missing email parameter
    1) render the AuthCallback page without email parameter
    2) verify error toast is shown
    3) verify navigation to home page`, async () => {
  await act(async () => {
    renderAuthCallback("");
  });

  await waitFor(() => {
    expect(
      screen.getByText("Authentication failed. Please try again.")
    ).toBeInTheDocument();
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });
});

test(`test API error response
    1) render the AuthCallback page without email parameter
    2) mock API error response
    3) verify error toast is shown
    4) verify navigation to home page`, async () => {
  const searchParams = new URLSearchParams();
  searchParams.set("email", "test@example.com");
  mockGet.mockImplementation(() =>
    Promise.resolve({
      status: RESPONSE_STATUS.ERROR,
    })
  );

  await act(async () => {
    renderAuthCallback(searchParams.toString());
  });

  await waitFor(() => {
    expect(
      screen.getByText("Authentication failed. Please try again.")
    ).toBeInTheDocument();
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });
});
