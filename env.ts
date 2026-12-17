type DatabaseConfig = {
  url: string;
  password: string;
};

type AuthConfig = {
  authSecret: string;
  authUrl: string;
  GitHub: {
    id: string;
    secret: string;
  };
};

process.loadEnvFile("./.env.local");

function envOrThrow(key: string) {
  //Check env object for secret value
  const value = process.env[key];
  //Crash if secret doesn't exist
  if (!value) {
    throw new Error(
      `Environment variable ${key} is not set or failed to load. Ensure secret exists to avoid errors`,
    );
  }
  return value;
}

export const dbConfig: DatabaseConfig = {
  url: envOrThrow("DATABASE_URL"),
  password: envOrThrow("DATABASE_PASSWORD"),
};

export const authConfig: AuthConfig = {
  authSecret: envOrThrow("BETTER_AUTH_SECRET"),
  authUrl: envOrThrow("BETTER_AUTH_URL"),
  GitHub: {
    id: envOrThrow("AUTH_GITHUB_ID"),
    secret: envOrThrow("AUTH_GITHUB_SECRET"),
  },
};
