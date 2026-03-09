import * as argon2 from "argon2";
/**
 * A simple helper function for hashing sensitive password data for database authentication
 * @param password - password to be hashed
 * @returns a hashed password that can safely be added to a database
 */
async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}

/**
 * A simple helper function for verifying that a plain-text password matches an encrypted string, likely retrieved from a database
 * @param hashedPassword - hashed password to check, likely from database
 * @param password - plain-text password to match against the hashed value 
 * @returns True if the password matches the hash, false otherwise
 */
async function verifyHash(
  hashedPassword: string,
  password: string,
): Promise<boolean> {
  return argon2.verify(hashedPassword, password)
}
