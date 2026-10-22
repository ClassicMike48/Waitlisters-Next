import RegisterForm from "@/components/Auth/RegisterForm";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { paths } from "@/lib/paths";

export default async function RegisterPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (session) redirect(paths.userDashboard(session.user.id));

  return <RegisterForm />;
}
