import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import Image from "next/image";
export default async function UserAvatar() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  //check for user object
  if (!session?.user) return null;
  //check that the users image exists
  if (!session.user.image) return null;
  return (
    <div>
      <Image
        src={session.user.image}
        alt={"Profile picture of the current logged in user"}
        width={50}
        height={50}
      />
      <h4>{session.user.name}</h4>
    </div>
  );
}
