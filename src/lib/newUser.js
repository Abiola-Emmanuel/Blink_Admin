const required = [
  ["firstName", "a first name"],
  ["lastName", "a last name"],
  ["email", "an email"],
  ["phone", "a phone number"],
  ["password", "a password"],
];

// Checks the Add user form. Gives back { user } or { error }. It copies only
// these five fields, so nobody can slip in others such as `role`.
export function readNewUser(formData) {
  const user = {};

  for (const [name, label] of required) {
    const value = formData.get(name);
    if (typeof value !== "string" || !value.trim()) return { error: `Enter ${label}.` };
    user[name] = name === "password" ? value : value.trim(); // spaces can be part of a password
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) return { error: "Enter a valid email." };
  return { user };
}
