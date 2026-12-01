import assert from "node:assert/strict";
import { test } from "node:test";
import { allowedEmails, isMember } from "./members.ts";

const LIST = " One@Example.com, two@example.com ,, ";

test("the list is trimmed, lowercased and has no blanks", () => {
  assert.deepEqual(allowedEmails(LIST), ["one@example.com", "two@example.com"]);
});

test("a listed address is a member whatever its case or padding", () => {
  assert.equal(isMember("ONE@example.com ", LIST), true);
  assert.equal(isMember("two@example.com", LIST), true);
});

test("anyone else is refused", () => {
  assert.equal(isMember("three@example.com", LIST), false);
  assert.equal(isMember("one@example.com.evil.test", LIST), false);
  assert.equal(isMember("", LIST), false);
  assert.equal(isMember(null, LIST), false);
  assert.equal(isMember(undefined, LIST), false);
});

test("an empty or missing list lets nobody in", () => {
  assert.equal(isMember("one@example.com", ""), false);
  assert.equal(isMember("one@example.com", " , "), false);
  assert.deepEqual(allowedEmails(""), []);
});
