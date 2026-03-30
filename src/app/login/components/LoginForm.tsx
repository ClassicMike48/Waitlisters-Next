
function LoginForm() {
async function loginUser(formData: FormData) {
    'use server'
    //do authentication logic.
}

  return (
    <>
      <form action={loginUser}>
        <h2> Waitlisters - Login </h2>
        <label htmlFor="email-input">Email:</label>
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
        />
        <p>
          <button type="submit"> Login </button>
        </p>
      </form>
    </>
  );
}

export default LoginForm;
