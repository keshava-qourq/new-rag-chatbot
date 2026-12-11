import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "@/App";
import { clearSessionToken, setSessionToken } from "@/lib/api";
import SignInScreen from "@/screens/SignIn";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn() },
}));

import { api } from "@/api/client";

const mockedGet = api.GET as unknown as ReturnType<typeof vi.fn>;

function renderSignIn(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/sign-in" element={<SignInScreen />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedGet.mockReset();
  clearSessionToken();
  vi.stubGlobal("location", { ...window.location, assign: vi.fn() });
});

afterEach(() => {
  clearSessionToken();
  vi.unstubAllGlobals();
});

describe("Sign In", () => {
  it("[AC-016] starts the organisation's SSO flow when asked to continue", async () => {
    const user = userEvent.setup();
    renderSignIn("/sign-in");

    await user.click(screen.getByRole("button", { name: "Continue with single sign-on" }));

    expect(window.location.assign).toHaveBeenCalledTimes(1);
    expect(String(window.location.assign)).not.toBe("");
    const calledWith = (window.location.assign as ReturnType<typeof vi.fn>).mock
      .calls[0][0] as string;
    expect(calledWith).toMatch(/\/auth\/login$/);
  });

  it("[AC-016] exchanges the SSO callback and opens the chat once authenticated", async () => {
    mockedGet.mockResolvedValueOnce({
      data: { token: "a-session-token", user: { id: "u1", displayName: "Ada", roles: ["staff"] } },
      error: undefined,
    });

    render(
      <MemoryRouter initialEntries={["/sign-in?code=abc123&state=xyz"]}>
        <Routes>
          <Route path="/sign-in" element={<SignInScreen />} />
          <Route path="/chat" element={<p>Chat screen</p>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Finishing sign-in with your organisation...",
    );
    await waitFor(() => expect(mockedGet).toHaveBeenCalledWith("/auth/callback"));
    await waitFor(() => expect(screen.getByText("Chat screen")).toBeInTheDocument());
  });

  it("[AC-016] shows an error and lets the visitor retry when the callback is rejected", async () => {
    mockedGet.mockResolvedValueOnce({ data: undefined, error: { detail: "invalid code" } });

    renderSignIn("/sign-in?code=bad&state=xyz");

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "We could not complete sign-in. Try again.",
      ),
    );
    expect(
      screen.getByRole("button", { name: "Continue with single sign-on" }),
    ).toBeInTheDocument();
  });
});

describe("Route guard", () => {
  it("[AC-017] sends an unauthenticated visitor to sign in instead of the chat page", () => {
    render(
      <MemoryRouter initialEntries={["/chat"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Sign in with SSO" })).toBeInTheDocument();
    expect(screen.queryByText("Chat screen")).not.toBeInTheDocument();
  });

  it("[AC-017] sends an unauthenticated visitor to sign in instead of a document page", () => {
    render(
      <MemoryRouter initialEntries={["/document-view"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Sign in with SSO" })).toBeInTheDocument();
  });

  it("[AC-017] lets a signed-in visitor reach the chat page", () => {
    setSessionToken("a-session-token");

    render(
      <MemoryRouter initialEntries={["/chat"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.queryByRole("heading", { name: "Sign in with SSO" })).not.toBeInTheDocument();
  });
});
