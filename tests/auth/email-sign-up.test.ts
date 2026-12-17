import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { emailSignUp } from "@/actions/auth";
import {
  passwordMaxLength,
  passwordMinLength,
  passwordRuleDescription,
} from "@/lib/auth/constants";

// Factory mocks: the real auth module (and env.ts / the db client) is never loaded, so no DB is needed
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { signUpEmail: vi.fn() } },
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

const signUpEmail = vi.mocked(auth.api.signUpEmail);
const USER_ID = "user-123";

function signUp(password: string) {
  const formData = new FormData();
  formData.set("username", "tester");
  formData.set("email", "tester@example.com");
  formData.set("password", password);
  formData.set("confirm", password);
  return emailSignUp({ error: {} }, formData);
}

beforeEach(() => {
  vi.clearAllMocks();
  signUpEmail.mockResolvedValue({ user: { id: USER_ID } } as Awaited<
    ReturnType<typeof auth.api.signUpEmail>
  >);
});

describe("emailSignUp password policy", () => {
  it.each([
    ["too short", "Pa1!".padEnd(passwordMinLength - 1, "a")],
    ["too long", "Pa1!".padEnd(passwordMaxLength + 1, "a")],
    ["no special char", "Passw0rdX"],
    ["has a space", "Pass w0rd!"],
  ])("rejects a password that is %s", async (_, password) => {
    const result = await signUp(password);

    expect(result.error.password).toBe(passwordRuleDescription);
    expect(signUpEmail).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("signs up with a valid password using _ as its special char", async () => {
    await signUp("Passw0rd_");

    expect(signUpEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        body: expect.objectContaining({ password: "Passw0rd_" }),
      }),
    );
    expect(redirect).toHaveBeenCalled();
  });
});
