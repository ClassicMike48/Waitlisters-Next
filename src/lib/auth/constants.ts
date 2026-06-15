{/* Pattern source: https://regex101.com/library/0bH043 */}
//Configure password strictness for auth forms
export const passwordRegexStrict = "^(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[^\w\d\s:])([^\s]){8,16}$";