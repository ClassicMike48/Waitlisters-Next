import Link from "next/link";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { Student } from "@/lib/db/schema/users";
import { StudentClass } from "@/lib/db/query/classes";
import { paths } from "@/lib/paths";
import JoinClassForm from "./JoinClassForm";

interface StudentCardProps {
  student: Pick<Student, "userId" | "username" | "bio">;
  classes: StudentClass[];
}
export default function StudentCard({ student, classes }: StudentCardProps) {
  return (
    <section className="rounded border p-4">
      <h3>Student</h3>
      <p>{student.username}</p>
      <p>{student.bio ?? "No bio yet"}</p>
      <Disclosure defaultOpen>
        <DisclosureButton>Enrolled classes ({classes.length})</DisclosureButton>
        <DisclosurePanel>
          {classes.length ? (
            <ul>
              {classes.map((c) => (
                <li key={c.id}>
                  <Link
                    href={paths.viewClassPageAsStudent(
                      student.userId,
                      String(c.id),
                    )}
                  >
                    {c.name}
                  </Link>{" "}
                  <span>({c.mainInstructorUsername})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No classes yet</p>
          )}
        </DisclosurePanel>
      </Disclosure>
      <JoinClassForm />
    </section>
  );
}
