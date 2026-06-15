"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import * as argon2 from "argon2";
import { redirect } from "next/navigation";
import { LoginFormState as EmailLoginFormState } from "@/components/Auth/LoginForm";
import { passwordRegexStrict } from "@/lib/auth/constants";
import * as z from "zod";
import { use } from "@node_modules/@types/react";
import RegisterPage from "@/app/register/page";
import { ValidationError } from "@node_modules/better-call/dist/error.mjs";
import { RegisterFormState } from "@/components/Auth/RegisterForm";
import { schema } from "@/lib/db/schema";
import { username } from "@node_modules/better-auth/dist/plugins/index.mjs";

// export async function loginUser(
//   formState: LoginFormState,
//   formData: FormData,
// ) {
//   //do authentication logic.

//   return {
//     message: "Not implemented yet",
//   };
// }

export async function emailLogin(
  prevState: EmailLoginFormState,
  formData: FormData,
) {
  const emailForm = z
    .object({
      email: z.email(),
      password: z.string().regex(new RegExp(passwordRegexStrict)),
    })
    .required();

  const rawEmail = formData.get("email") as string;
  const rawPassword = formData.get("password") as string;

  //Do validation with zod
  const validationResult = emailForm.safeParse({ rawEmail, rawPassword });
  if (!validationResult.success) {
    //return error stuff
    const errors = z.flattenError(validationResult.error);

    //return EmailFormState object that can be used to update the UI and explain how the info can be improved.
    return {
      message: `Login Failed: ${errors.formErrors?.at(0)}`,
      error: {
        email: errors.fieldErrors.email?.at(0),
        password: errors.fieldErrors.password?.at(0),
      },
    };
  }

  //Everything is good, attempt sign-in
  await auth.api.signInEmail({
    body: validationResult.data,
  });
  redirect("/login");
}



export async function emailSignUp(
  prevState: RegisterFormState,
  formData: FormData,
) {
  const baseSchema = z
    .object({
      username: z.string(),
      email: z.email(),
      password: z.string().regex(new RegExp(passwordRegexStrict)),
      confirmPassword: z.string().regex(new RegExp(passwordRegexStrict))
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
          .pick({password: true, confirmPassword: true })
          .safeParse(payload.value).success;
      },
    },
  );

  const username = formData.get("username") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirm") as string;

  const result = registerFormSchema.safeParse({username,email, password, confirmPassword});
  if(!result.success){
    const errors = z.flattenError(result.error);
    const errorResponse: RegisterFormState = {
      message: `Registration Failed: ${errors.formErrors?.at(0)}`,
      // TODO Consider returning more than just the first error, and how that'll effect the frontend form 
      error: {
        username: errors.fieldErrors.username?.at(0),
        email: errors.fieldErrors.email?.at(0),
        password: errors.fieldErrors.password?.at(0),
        confirmPassword: errors.fieldErrors.confirmPassword?.at(0),
      },
    };
    return errorResponse;
  }
  const safeData = result.data;
  const response = await auth.api.signUpEmail({
    body: {
      name: safeData.username,
      email: safeData.email,
      password: safeData.password,
    },
  });
  // TODO Check for successful response before redirect
  redirect("/login");
}

//export type OAuthProviders = "github";
export async function OAuthLogin() {
  await auth.api.signInSocial({
    body: {
      provider: "github",
    },
    asResponse: true,
  });
  redirect("/login");
}

export async function logOutUser() {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect("/login");
}

export async function loginUserFromDb(email: string, pwHash: string) {}

export async function hashPassword(
  password: string,
): Promise<string | undefined> {
  try {
    const hash = await argon2.hash(password);
    return hash;
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(
        "An error occurred while hashing the user's password\n" + err,
      );
    }
    throw new Error("An error occurred while hashing the user's password");
  }
}

export async function verifyPassword(
  passwordHash: string,
  formPassword: string,
) {
  try {
    if (await argon2.verify(passwordHash, formPassword)) {
      //Authentication successful
      return true;
    } else {
      // Incorrect password
      return false;
    }
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(
        "An error occurred while verifying the user's password\n" + err,
      );
    }
    throw new Error("An error occurred while verifying the user's password");
  }
}
