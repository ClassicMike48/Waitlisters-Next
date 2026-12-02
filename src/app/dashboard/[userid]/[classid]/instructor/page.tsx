//TODO Class page for Instructor(s). Show stats, current waitlist, controls for managing waitlist, etc. Add forms for modifying class info.
import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/auth/session";
import { parseClassId } from "@/lib/paths";
import { getClassForInstructor } from "@/lib/db/query/classes";
import CopyButton from "@/components/CopyButton";
import RegenerateJoinCodeForm from "@/components/Instructor/RegenerateJoinCodeForm";

interface InstructorClassPageProps {
  params: Promise<{ userid: string; classid: string }>;
}
export default async function instructorClassPage({
  params,
}: InstructorClassPageProps) {
  // src/proxy.ts already guards this route and checks [userid]; this keeps the page safe on its own
  const userId = await requireUserId();

  const classId = parseClassId((await params).classid);
  if (classId === undefined) notFound();
  // Only instructors attached to the class may view it
  const instructorClass = await getClassForInstructor(userId, classId);
  if (!instructorClass) notFound();

  // TODO: let a class opt in to showing the join code to co-instructors and TAs
  const canSeeJoinCode = instructorClass.instructorRole === "main";

  return (
    <div>
      <h2>{instructorClass.name}</h2>
      {instructorClass.description ? (
        <p>{instructorClass.description}</p>
      ) : null}
      {canSeeJoinCode ? (
        <section className="rounded border p-4">
          <h3>Join code</h3>
          <p>Students enter this code to join the class.</p>
          <p className="font-mono text-2xl tracking-widest">
            {instructorClass.joinCode}
          </p>
          <CopyButton text={instructorClass.joinCode}>Copy code</CopyButton>
          <RegenerateJoinCodeForm classId={instructorClass.id} />
        </section>
      ) : null}
    </div>
  );
}
