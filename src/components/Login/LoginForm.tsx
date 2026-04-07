import TextInput from "./TextInput";

function LoginForm() {
  async function loginUser(formData: FormData) {
    "use server";
    //do authentication logic.
  }

  return (
    <>
      <form action={loginUser}>
        <h2> Waitlisters - Login </h2>
        {/* <label htmlFor="email-input">Email:</label>
        <input
          type="email"
          id="email-input"
          name="email"
          required={true}
        />
        <label htmlFor="password-input">Password:</label>
        <input
          type="password"
          id="password-input"
          name="password"
          required={true}
        /> */}
        <TextInput
          id="email-input"
          label="Email"
          type="email"
          inputName="email"
          autoComplete="email"
          required
        />
        <TextInput
          id="password-input"
          label="Password"
          type="password"
          inputName="password"
          autoComplete="password"
          required
        />
        <p>
          <button type="submit"> Login </button>
        </p>
      </form>
    </>
  );
}

export default LoginForm;
