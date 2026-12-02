// State returned by each server action to its form (via useActionState).
// Kept out of the "use server" action files, which may only export async functions,
// and out of the client components so the server layer doesn't depend on UI modules.

// Each form state has:
// - message: a form-level error shown in an alert
// - error: per-field errors
// - values: submitted values echoed back so the form can repopulate after a failed submit (never secrets)

export interface LoginFormState {
  message?: string;
  error: {
    email?: string;
    password?: string;
  };
  values?: {
    email?: string;
  };
}

export interface RegisterFormState {
  message?: string;
  error: {
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  };
  values?: {
    username?: string;
    email?: string;
  };
}

export interface ClassFormState {
  message?: string;
  error: {
    name?: string;
    description?: string;
  };
  values?: {
    name?: string;
    description?: string;
  };
}

export interface RegenerateJoinCodeState {
  message?: string;
  success?: boolean;
}

export interface JoinClassFormState {
  message?: string;
  error: {
    joinCode?: string;
  };
  values?: {
    joinCode?: string;
  };
}

export interface InstructorFormState {
  message?: string;
  error: {
    username?: string;
    bio?: string;
  };
  values?: {
    username?: string;
    bio?: string;
  };
}

export interface StudentFormState {
  message?: string;
  error: {
    username?: string;
    bio?: string;
  };
  values?: {
    username?: string;
    bio?: string;
  };
}
