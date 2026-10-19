import Image from "next/image";

interface UserAvatarProps {
  userInfo: {
    id: string;
    name: string;
    image?: string | null;
  };
}
export default async function UserAvatar({ userInfo }: UserAvatarProps) {
  //check that the users image exists
  if (!userInfo.image) return null;
  return (
    <div>
      <Image
        src={userInfo.image}
        alt={"Profile picture of the current logged in user"}
        width={50}
        height={50}
      />
      <h4>{userInfo.name}</h4>
    </div>
  );
}
