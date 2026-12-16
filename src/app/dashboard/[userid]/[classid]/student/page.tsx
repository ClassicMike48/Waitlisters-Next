//TODO Class page for student according to userId/classid. Show stats, current waitlist, controls entering and leaving the waitlist, etc.
import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/auth/session";
import { parseClassId } from "@/lib/paths";
import { getClassForStudent } from "@/lib/db/query/classes";

interface StudentClassPageProps {
  params: Promise<{ userid: string; classid: string }>;
}
export default async function studentClassPage({
  params,
}: StudentClassPageProps) {
  // src/proxy.ts already guards this route and checks [userid]; this keeps the page safe on its own
  const userId = await requireUserId();

  const classId = parseClassId((await params).classid);
  if (classId === undefined) notFound();
  // Only students enrolled in the class may view it
  const studentClass = await getClassForStudent(userId, classId);
  if (!studentClass) notFound();

  return (
    <div>
      <h2>{studentClass.name}</h2>
      <p>Instructor: {studentClass.mainInstructorUsername}</p>
      {studentClass.description ? <p>{studentClass.description}</p> : null}
    </div>
  );
}
