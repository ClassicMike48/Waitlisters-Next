// Pattern source: https://regex101.com/library/0bH043
export const passwordMinLength = 8;
export const passwordMaxLength = 64;
//Configure password strictness for auth forms. String.raw keeps the backslashes intact so the escapes reach the RegExp / pattern attribute.
export const passwordRegexStrict = String.raw`^(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z\d\s])([^\s]){${passwordMinLength},${passwordMaxLength}}$`;
export const passwordRuleDescription = `Password must be ${passwordMinLength}-${passwordMaxLength} characters with no spaces, and contain at least 1 number (0-9), 1 uppercase letter, 1 lowercase letter, and 1 special character`;
