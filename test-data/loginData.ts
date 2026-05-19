export const VALID_USER = {
  email: "assignment@assignment.com",
  password: "Password123*",
};

export const UNREGISTERED_EMAIL = "unknown@test.com";
export const INVALID_PASSWORD = "WrongPass999!";
export const INVALID_EMAIL = "notanemail";

// TC-LG-018
export const EMAIL_WITH_SPACES = "  assignment@assignment.com  ";
// TC-LG-019
export const WRONG_CASE_PASSWORD = "password123*";
// TC-LG-020
export const UPPERCASE_EMAIL = "ASSIGNMENT@ASSIGNMENT.COM";
// TC-LG-021
export const LONG_EMAIL =
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa@testtesttesttesttesttesttesttesttesttesttesttest.com";
// TC-LG-022
export const LONG_PASSWORD =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
// TC-LG-023
export const SQL_INJECTION_EMAIL = "' OR 1=1 --";

// TC-LG-014: parameterized invalid-format emails.
export const INVALID_EMAIL_FORMATS = [
  "assignment@assignment",
  "assignmentassignment.com",
  "assignmentassignment",
  "assignment@.com",
];

export const ERROR_MESSAGE = "The access data entered is incorrect.";
export const FORGOT_PASSWORD_PROMPT =
  "Please enter your email to receive your password.";
export const DASHBOARD_URL_FRAGMENT = /ebookings\/search-and-book/;
