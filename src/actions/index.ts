"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { LoginFormState as EmailLoginFormState } from "@/components/Auth/LoginForm";
import {
  passwordRegexStrict,
  passwordRuleDescription,
} from "@/lib/auth/constants";
import * as z from "zod";
import { RegisterFormState } from "@/components/Auth/RegisterForm";
import { paths } from "@/lib/paths";
import { InstructorFormState } from "@/components/Instructor/InstructorRegisterForm";
import { createInstructor } from "@/lib/db/query/instructors";
import {
  instructorBioMaxLength,
  instructorUsernameMaxLength,
} from "@/lib/db/schema/constants";

const genericErrorMessage = "Something went wrong, please try again.";

export async function emailLogin(
  prevState: EmailLoginFormState,
  formData: FormData,
): Promise<EmailLoginFormState> {
  // Complexity rules are only enforced at registration; better-auth verifies the password itself.
  const emailForm = z
    .object({
      email: z.email("Enter a valid email address"),
      password: z.string().min(1, "Password is required"),
    })
    .required();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  //Do validation with zod
  const validationResult = emailForm.safeParse({ email, password });
  if (!validationResult.success) {
    const errors = z.flattenError(validationResult.error);

    //return EmailFormState object that can be used to update the UI and explain how the info can be improved.
    return {
      message: errors.formErrors.at(0),
      error: {
        email: errors.fieldErrors.email?.at(0),
        password: errors.fieldErrors.password?.at(0),
      },
      values: { email },
    };
  }

  //Everything is good, attempt sign-in
  let userId: string;
  try {
    const response = await auth.api.signInEmail({
      body: validationResult.data,
      headers: await headers(),
    });
    userId = response.user.id;
  } catch (err) {
    const invalidCredentials =
      err instanceof APIError && err.body?.code === "INVALID_EMAIL_OR_PASSWORD";
    if (!invalidCredentials) console.error("emailLogin failed:", err);
    return {
      message: invalidCredentials
        ? "Invalid email or password"
        : genericErrorMessage,
      error: {},
      values: { email },
    };
  }
  // redirect() throws NEXT_REDIRECT, so it must stay outside the try/catch
  redirect(paths.userDashboard(userId));
}

export async function emailSignUp(
  prevState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> {
  const baseSchema = z
    .object({
      username: z.string().trim().min(1, "Username is required"),
      email: z.email("Enter a valid email address"),
      password: z
        .string()
        .regex(new RegExp(passwordRegexStrict), passwordRuleDescription),
      confirmPassword: z
        .string()
        .regex(new RegExp(passwordRegexStrict), passwordRuleDescription),
    })
    .required();

  const registerFormSchema = baseSchema.refine(
    (data) => data.password === data.confirmPassword,
    {
      error: "Passwords do not match!",
      path: ["confirmPassword"],

      // run when password & confirmPassword are valid
      when(payload) {
        return baseSchema
          .pick({ password: true, confirmPassword: true })
          .safeParse(payload.value).success;
      },
    },
  );

  const username = formData.get("username") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirm") as string;
  const values = { username, email };

  const result = registerFormSchema.safeParse({
    username,
    email,
    password,
    confirmPassword,
  });
  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      message: errors.formErrors.at(0),
      // TODO Consider returning more than just the first error, and how that'll effect the frontend form
      error: {
        username: errors.fieldErrors.username?.at(0),
        email: errors.fieldErrors.email?.at(0),
        password: errors.fieldErrors.password?.at(0),
        confirmPassword: errors.fieldErrors.confirmPassword?.at(0),
      },
      values,
    };
  }

  const safeData = result.data;
  let userId: string;
  try {
    // autoSignIn is on by default, so nextCookies() sets the session cookie here
    const response = await auth.api.signUpEmail({
      body: {
        name: safeData.username,
        email: safeData.email,
        password: safeData.password,
      },
      headers: await headers(),
    });
    userId = response.user.id;
  } catch (err) {
    const code = err instanceof APIError ? err.body?.code : undefined;
    if (code?.startsWith("USER_ALREADY_EXISTS")) {
      return {
        error: { email: "An account with this email already exists" },
        values,
      };
    }
    if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") {
      return { error: { password: passwordRuleDescription }, values };
    }
    console.error("emailSignUp failed:", err);
    return { message: genericErrorMessage, error: {}, values };
  }
  // redirect() throws NEXT_REDIRECT, so it must stay outside the try/catch
  redirect(paths.userDashboard(userId));
}

//export type OAuthProviders = "github";
export async function OAuthLogin() {
  // signInSocial returns the provider's authorize URL; nextCookies() forwards the OAuth state cookie it sets.
  // The user id isn't known until the OAuth callback completes, so land on /login, which redirects signed-in users to their dashboard.
  const { url } = await auth.api.signInSocial({
    body: {
      provider: "github",
      callbackURL: paths.login(),
    },
  });
  if (url) redirect(url);
}

// Postgres unique_violation; drizzle wraps the driver error, so it's found on err.cause
function getUniqueViolation(err: unknown) {
  const cause = err instanceof Error ? err.cause : undefined;
  if (
    cause &&
    typeof cause === "object" &&
    "code" in cause &&
    cause.code === "23505"
  ) {
    return {
      constraint: (cause as { constraint_name?: string }).constraint_name,
    };
  }
  return undefined;
}

export async function registerInstructor(
  prevState: InstructorFormState,
  formData: FormData,
): Promise<InstructorFormState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(paths.login());
  // The instructor is always keyed to the signed-in user, never to anything in the form
  const userId = session.user.id;

  const instructorForm = z.object({
    username: z
      .string()
      .trim()
      .min(1, "Username is required")
      .max(
        instructorUsernameMaxLength,
        `Username must be at most ${instructorUsernameMaxLength} characters`,
      ),
    bio: z
      .string()
      .trim()
      .max(
        instructorBioMaxLength,
        `Bio must be at most ${instructorBioMaxLength} characters`,
      ),
  });

  const username = (formData.get("username") as string) ?? "";
  const bio = (formData.get("bio") as string) ?? "";
  const values = { username, bio };

  const result = instructorForm.safeParse(values);
  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      message: errors.formErrors.at(0),
      error: {
        username: errors.fieldErrors.username?.at(0),
        bio: errors.fieldErrors.bio?.at(0),
      },
      values,
    };
  }

  try {
    await createInstructor({
      userId,
      username: result.data.username,
      bio: result.data.bio || null,
    });
  } catch (err) {
    const violation = getUniqueViolation(err);
    if (violation?.constraint === "instructors_username_unique") {
      return { error: { username: "That username is already taken" }, values };
    }
    if (violation) {
      return {
        message: "You are already registered as an instructor",
        error: {},
        values,
      };
    }
    console.error("registerInstructor failed:", err);
    return { message: genericErrorMessage, error: {}, values };
  }
  // redirect() throws NEXT_REDIRECT, so it must stay outside the try/catch
  redirect(paths.userDashboard(userId));
}

export async function logOutUser() {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect(paths.login());
}
