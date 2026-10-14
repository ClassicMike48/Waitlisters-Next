// import NextAuth from "next-auth"
// import GitHub from "next-auth/providers/github"
// import Credentials from "next-auth/providers/credentials"
// export const { handlers, signIn, signOut, auth } = NextAuth({
//   providers: [GitHub, Credentials({
//     credentials:{

//     }
//   })],

// })

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
import { authConfig } from "@env";
import { nextCookies } from "better-auth/next-js";
export const auth = betterAuth({
  secret: authConfig.authSecret,
  baseURL: authConfig.authUrl,
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: authConfig.GitHub.id,
      clientSecret: authConfig.GitHub.secret,
    },
  },
  plugins: [nextCookies()] //automatically sets cookies whenever a "Set-Cookie" header is present in the response
});
