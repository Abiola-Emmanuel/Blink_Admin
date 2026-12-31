// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { failureLine, toOutcome, UNCONFIRMED } from "./adminResult.js";
import { readNewUser } from "./newUser.js";
import { checkSettings, hasEdits, readEdits } from "./settings.js";
import { findChangeableUser, isSameEmail, USER_GONE } from "./userChecks.js";

const http = (status, message) => ({ error: "http", status, message });

test("success needs SUCCESS, or no status at all", () => {
  assert.deepEqual(toOutcome({ data: { status: "SUCCESS" } }), { success: true });
  assert.deepEqual(toOutcome({ data: null }), { success: true });
  assert.ok(toOutcome({ data: { status: "FAILED" } }).error);
});

test("an unclear answer is never called a failure", () => {
  const unclear = [{ error: "timeout" }, { error: "network" }, { error: "not-json", status: 200 }, http(500), http(408)];
  for (const result of unclear) assert.equal(toOutcome(result).error, UNCONFIRMED);
});

test("the backend's message shows only when it is short, safe and expected", () => {
  assert.equal(toOutcome(http(409, "Email already used")).error, "Email already used");
  assert.notEqual(toOutcome(http(403, "Internal detail")).error, "Internal detail");
  assert.doesNotMatch(toOutcome(http(400, "x".repeat(201))).error, /xxx/);
  assert.doesNotMatch(toOutcome(http(400, "hunter2 is too weak"), "hunter2").error, /hunter2/);
  assert.equal(typeof toOutcome(http(422, { a: 1 })).error, "string");
});

test("a new user is checked, tidied, and never has a role", () => {
  const form = (changes) => {
    const data = new FormData();
    const fields = { firstName: " Ada ", lastName: "Obi", email: "ada@example.com", phone: "080", password: " p ", role: "ADMIN", ...changes };
    for (const [name, value] of Object.entries(fields)) data.set(name, value);
    return data;
  };
  assert.deepEqual(readNewUser(form()).user, {
    firstName: "Ada", lastName: "Obi", email: "ada@example.com", phone: "080", password: " p ",
  });
  assert.ok(readNewUser(form({ phone: "  " })).error);
  assert.ok(readNewUser(form({ email: "ada@" })).error);
  assert.ok(readNewUser(new FormData()).error);
});

test("the terminal line says what failed, without secrets or ids", () => {
  const line = (result, devMessage, path = "/users") =>
    failureLine({ method: "POST", path, result, devMessage, seconds: 1.23, secrets: ["Hunter2 ", "TOKEN"] });

  assert.equal(line({ data: { status: "SUCCESS" }, status: 200 }), null);
  assert.equal(
    line(http(500), "Mail\nfailed"),
    '[admin change failed] POST /users | HTTP 500 | kind: http | 1.2s | message: "Mail\\nfailed"',
  );
  assert.match(line({ error: "timeout" }), /HTTP none \| kind: timeout/);
  assert.match(line({ status: 200, data: { status: "FAILED", message: "No" } }), /HTTP 200 .*not SUCCESS.*"No"/);
  assert.doesNotMatch(line(http(500), "bad hunter2!"), /hunter2/i);
  assert.doesNotMatch(line(http(500), "bad TOKEN"), /bad/);
  assert.doesNotMatch(line(http(500), "x".repeat(300)), /xxx/);
  assert.match(line(http(404), undefined, "/users/abc123/suspend"), /POST \/users\/:userId\/suspend \|/);
});

test("only a user who still exists and has the role USER can be changed", () => {
  const users = [{ _id: "1", role: "USER" }, { _id: "2", role: "ADMIN" }, { _id: "3" }, { _id: "4", role: "user" }, { role: "USER" }, null];
  const find = (id) => findChangeableUser({ data: { users } }, id);

  assert.equal(find("1").user, users[0]);
  for (const id of ["2", "3", "4"]) assert.match(find(id).error, /Only regular users/);
  for (const id of ["9", "", undefined, { _id: "1" }]) assert.equal(find(id).error, USER_GONE);
  assert.match(findChangeableUser({ error: "timeout" }, "1").error, /nothing was changed/);
});

test("only settings that changed are sent, and only good values", () => {
  const now = { commissionRate: 5, minimumPayout: 1000.5, maintenanceMode: false };
  const changes = (edits) => readEdits(edits, now).changes;

  assert.deepEqual(changes({ commissionRate: "7.5", minimumPayout: "1000.50" }), { commissionRate: 7.5 });
  assert.deepEqual(changes({ minimumPayout: "0", maintenanceMode: true }), { minimumPayout: 0, maintenanceMode: true });
  assert.match(readEdits({ commissionRate: "5" }, now).error, /Nothing has changed/);
  for (const bad of ["", " ", "abc", "-1", "101"]) assert.match(readEdits({ commissionRate: bad }, now).error, /0 to 100/);
  for (const bad of ["", "-1", "1.005"]) assert.match(readEdits({ minimumPayout: bad }, now).error, /minimum payout/);

  assert.deepEqual(checkSettings({ minimumPayout: 0.29, _id: "x" }).changes, { minimumPayout: 0.29 });
  for (const bad of [null, "text", {}, { commissionRate: "5" }, { maintenanceMode: "yes" }, { minimumPayout: null }]) {
    assert.ok(checkSettings(bad).error);
  }
});

test("Save turns on only when something is different", () => {
  const now = { commissionRate: 5, minimumPayout: 1000.5, maintenanceMode: false };

  for (const same of [{}, { commissionRate: "5" }, { minimumPayout: "1000.50" }, { maintenanceMode: false }]) {
    assert.equal(hasEdits(same, now), false);
  }
  for (const different of [{ commissionRate: "6" }, { commissionRate: "" }, { commissionRate: "101" }, { maintenanceMode: true }]) {
    assert.equal(hasEdits(different, now), true);
  }
});

test("deleting needs the user's own email", () => {
  assert.ok(isSameEmail(" ADA@x.com ", "Ada@x.com"));
  for (const typed of ["", "ada@x.co", undefined, null]) assert.ok(!isSameEmail(typed, "ada@x.com"));
  for (const email of ["", " ", undefined]) assert.ok(!isSameEmail(email, email));
});
