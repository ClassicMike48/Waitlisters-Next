import { auth } from "@/lib/auth/auth"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";

//create all the auth endpoints needed for better auth.
export const { POST, GET } = toNextJsHandler(auth);
