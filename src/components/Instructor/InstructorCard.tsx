import Link from "next/link";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { Instructor, staffRole } from "@/lib/db/schema/users";
import { InstructorClass, InstructorRole } from "@/lib/db/query/classes";
import { paths } from "@/lib/paths";
import CreateClassForm from "./CreateClassForm";

const roleLabels: Record<InstructorRole, string> = {
  main: "Main instructor",
  "co-instructor": "Co-instructor",
  TA: "Teaching assistant",
};
const roles: InstructorRole[] = ["main", ...staffRole.enumValues];

interface InstructorCardProps {
  instructor: Pick<Instructor, "userId" | "username" | "bio">;
  classes: InstructorClass[];
}
export default function InstructorCard({
  instructor,
  classes,
}: InstructorCardProps) {
  return (
    <section className="rounded border p-4">
      <h3>Instructor</h3>
      <p>{instructor.username}</p>
      <p>{instructor.bio ?? "No bio yet"}</p>
      {roles.map((role) => {
        const roleClasses = classes.filter((c) => c.instructorRole === role);
        return (
          <Disclosure key={role} defaultOpen={role === "main"}>
            <DisclosureButton>
              {roleLabels[role]} ({roleClasses.length})
            </DisclosureButton>
            <DisclosurePanel>
              {roleClasses.length ? (
                <ul>
                  {roleClasses.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={paths.viewClassPageAsInstructor(
                          instructor.userId,
                          String(c.id),
                        )}
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No classes yet</p>
              )}
            </DisclosurePanel>
          </Disclosure>
        );
      })}
      <CreateClassForm />
    </section>
  );
}
