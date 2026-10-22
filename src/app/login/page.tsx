import LoginForm from "@/components/Auth/LoginForm";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { paths } from "@/lib/paths";

export default async function LoginPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  // Already signed in (including returning from the GitHub OAuth callback)
  if (session) redirect(paths.userDashboard(session.user.id));

  return <LoginForm />;
}
