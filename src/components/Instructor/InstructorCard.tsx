import { Instructor } from "@/lib/db/schema/users";

interface InstructorCardProps {
  instructor: Pick<Instructor, "username" | "bio">;
}
export default function InstructorCard({ instructor }: InstructorCardProps) {
  return (
    <section className="rounded border p-4">
      <h3>Instructor</h3>
      <p>{instructor.username}</p>
      <p>{instructor.bio ?? "No bio yet"}</p>
    </section>
  );
}
