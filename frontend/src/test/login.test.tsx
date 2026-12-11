import { beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { LoginPage } from "../pages/LoginPage";
import { DEMO_CREDENTIALS } from "../lib/demoCredentials";
import { getSessionUser } from "../lib/sessionStore";
import { renderWithProviders } from "./helpers";

function renderLogin(route = "/login?role=student") {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/portal/student" element={<div>student dashboard reached</div>} />
      <Route path="/portal/author" element={<div>author dashboard reached</div>} />
      <Route path="/portal/scientist" element={<div>scientist dashboard reached</div>} />
      <Route path="/portal/admin" element={<div>admin dashboard reached</div>} />
    </Routes>,
    route,
  );
}

const okResponse = (user: object) =>
  ({ ok: true, json: async () => user }) as unknown as Response;
const errorResponse = (detail: string, status = 401) =>
  ({ ok: false, status, json: async () => ({ detail }) }) as unknown as Response;

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/auth/login") {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          email: string;
          password: string;
          role?: string;
        };
        const valid =
          body.email === DEMO_CREDENTIALS.student.email &&
          body.password === DEMO_CREDENTIALS.student.password &&
          (!body.role || body.role === "student");
        return valid
          ? okResponse({ id: "u1", email: body.email, name: "Student", role: "student" })
          : errorResponse("Incorrect email or password.");
      }
      if (url === "/api/auth/me") return errorResponse("Not signed in");
      return errorResponse("Not found", 404);
    }),
  );
});

describe("login flow", () => {
  it("starts at role selection with no credential fields on a plain /login", () => {
    renderLogin("/login");
    expect(screen.getByText("Select your workspace")).not.toBeNull();
    expect(document.querySelector("#login-email")).toBeNull();
    expect(document.querySelector("#login-password")).toBeNull();
  });

  it("opens the four role options from the dropdown", async () => {
    const user = userEvent.setup();
    renderLogin("/login");
    await user.click(screen.getByRole("button", { name: "Choose a role" }));
    const options = screen.getAllByRole("option").map((option) => option.textContent?.trim());
    expect(options).toEqual(["Student", "Author", "Scientist", "Administration"]);
  });

  it("reveals empty credential fields when a role is preselected", () => {
    renderLogin();
    const email = document.querySelector<HTMLInputElement>("#login-email");
    const password = document.querySelector<HTMLInputElement>("#login-password");
    expect(email?.value).toBe("");
    expect(password?.value).toBe("");
  });

  it("rejects a wrong password and stays on the login page", async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText("Email address"), DEMO_CREDENTIALS.student.email);
    await user.type(screen.getByLabelText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: /Sign in as student/i }));
    expect(screen.getByText("Incorrect email or password.")).not.toBeNull();
    expect(screen.queryByText("student dashboard reached")).toBeNull();
  });

  it("signs in through the server and reaches the focused dashboard", async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText("Email address"), DEMO_CREDENTIALS.student.email);
    await user.type(screen.getByLabelText("Password"), DEMO_CREDENTIALS.student.password);
    await user.click(screen.getByRole("button", { name: /Sign in as student/i }));

    await waitFor(() => {
      expect(screen.getByText("student dashboard reached")).not.toBeNull();
    });
    expect(getSessionUser()?.role).toBe("student");
    expect(getSessionUser()?.email).toBe(DEMO_CREDENTIALS.student.email);
  });
});
