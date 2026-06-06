//TODO A simple form for logging in users.
import UserAvatar from "@/components/Auth/UserAvatar";
import LoginForm from "../../components/Auth/LoginForm";
import {
  OAuthLogin,
  emailLogin,
  emailSignUp,
  logOutUser,
} from "@/actions/index";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import TextInput from "@/components/Auth/TextInput";
import { pick } from "@/lib/db/util/util";
import RegisterForm from "@/components/Auth/RegisterForm";
import { Tab, TabGroup, TabList, TabPanels, TabPanel } from "@headlessui/react";

export default async function LoginPage() {
  const heads = await headers();
  console.log(heads);
  const session = await auth.api.getSession({
    headers: heads,
  });

  return (
    <>
      {/* <LoginForm login={OAuthLogin} /> */}
      {/* <LoginForm login={emailLogin} /> */}
      <TabGroup>
        <TabList>
          <Tab className="bg-lime-600">Login</Tab>
          <Tab className="bg-pink-600">Register</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>
            <LoginForm />
          </TabPanel>
          <TabPanel>
            <RegisterForm />
          </TabPanel>
        </TabPanels>
      </TabGroup>



      {/* {session?.user != null ? (
        <UserAvatar userInfo={pick(session.user, ["id", "name", "image"])} />
      ) : null} */}
      {session ? (
        <form action={logOutUser}>
          <button type="submit">Log out</button>
        </form>
      ) : null}
    </>
  );
}
