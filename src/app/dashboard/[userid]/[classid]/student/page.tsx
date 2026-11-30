//TODO Class page for student according to userId/classid. Show stats, current waitlist, controls entering and leaving the waitlist, etc.
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { parseClassId, paths } from "@/lib/paths";
import { getClassForStudent } from "@/lib/db/query/classes";

interface StudentClassPageProps {
  params: Promise<{ userid: string; classid: string }>;
}
export default async function studentClassPage({
  params,
}: StudentClassPageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  // src/proxy.ts already guards this route and checks [userid]; this keeps the page safe on its own
  if (!session) redirect(paths.login());

  const classId = parseClassId((await params).classid);
  if (classId === undefined) notFound();
  // Only students enrolled in the class may view it
  const studentClass = await getClassForStudent(session.user.id, classId);
  if (!studentClass) notFound();

  return (
    <div>
      <h2>{studentClass.name}</h2>
      {studentClass.description ? <p>{studentClass.description}</p> : null}
    </div>
  );
}
