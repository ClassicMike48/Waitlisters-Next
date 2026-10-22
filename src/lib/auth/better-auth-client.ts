//Setup for accessing authentication from a client component. Ex: Conditional render content in client side component
import { createAuthClient } from "better-auth/react";
export const { signIn, signOut, useSession } = createAuthClient();
