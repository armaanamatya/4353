// Mock user store for QueueSmart (A2 - front-end only, no backend).
// Registration pushes into this array in-memory; login checks against it.
export const mockUsers = [
  { email: "user@queuesmart.com", password: "password123", role: "user" },
  { email: "admin@queuesmart.com", password: "admin12345", role: "admin" },
];

// Returns the matching user or null.
export function findUser(email, password) {
  return (
    mockUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    ) || null
  );
}

// Returns true if an account with this email already exists.
export function emailTaken(email) {
  return mockUsers.some((u) => u.email.toLowerCase() === email.toLowerCase());
}