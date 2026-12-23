import { test } from "node:test";
import assert from "node:assert/strict";
import type { ShoppingListItem } from "../../lib/types.ts";
import { ListStore } from "./list-store.ts";

const row = (id: string, more: Partial<ShoppingListItem> = {}): ShoppingListItem => ({
  id,
  shopping_list_id: "list",
  name: id,
  quantity: 1,
  unit: null,
  source: "manual",
  added_by: "me",
  is_completed: false,
  completed_by: null,
  created_at: "2026-01-01T00:00:00Z",
  ...more,
});
const ON = { is_completed: true, completed_by: "me" };
const OFF = { is_completed: false, completed_by: null };
const ids = (s: ListStore) => s.getView().items.map((i) => i.id);
const ticked = (s: ListStore, id: string) =>
  s.getView().items.find((i) => i.id === id)?.is_completed;

test("a read started before a toggle cannot undo it, saved or not", () => {
  const s = new ListStore([row("a")], "me");
  const first = s.beginRead();
  const second = s.beginRead();
  s.change("a", ON);
  s.applyRead(first, [row("a")]);
  assert.equal(ticked(s, "a"), true);
  s.saved("a");
  s.applyRead(second, [row("a")]);
  assert.equal(ticked(s, "a"), true);
});

test("reads that land out of order keep the newest", () => {
  const s = new ListStore([], "me");
  const older = s.beginRead();
  const newer = s.beginRead();
  s.applyRead(newer, [row("a"), row("b")]);
  s.applyRead(older, [row("a")]);
  assert.deepEqual(ids(s), ["a", "b"]);
});

test("a deleted row never reappears", () => {
  const s = new ListStore([row("a")], "me");
  const read = s.beginRead();
  s.change("a", "deleted");
  s.applyRead(read, [row("a")]);
  assert.deepEqual(ids(s), []);
  s.remove("a");
  s.put(row("a", ON)); // an UPDATE event that was still on its way
  assert.deepEqual(ids(s), []);
});

test("a refused change goes back to what the server last said", () => {
  const s = new ListStore([row("a"), row("b")], "me");
  s.change("a", ON);
  s.change("b", "deleted");
  s.revert("a");
  s.revert("b");
  assert.deepEqual(ids(s), ["a", "b"]);
  assert.equal(ticked(s, "a"), false);
});

test("the late echo of a first tap does not flicker over the second", () => {
  const s = new ListStore([row("a")], "me");
  s.change("a", ON);
  s.change("a", OFF);
  s.saved("a");
  s.put(row("a", ON));
  assert.equal(ticked(s, "a"), false);
  s.put(row("a", OFF));
  s.put(row("a", { ...ON, completed_by: "kirin" })); // now it is Kirin
  assert.equal(ticked(s, "a"), true);
});

test("if the echo is lost, the next read decides", () => {
  const s = new ListStore([row("a")], "me");
  s.change("a", ON);
  assert.equal(s.saved("a"), true);
  s.applyRead(s.beginRead(), [row("a")]);
  assert.equal(ticked(s, "a"), false);
});

test("rows from others are fresh, own rows are not", () => {
  const s = new ListStore([row("a")], "me");
  const read = s.beginRead();
  s.put(row("b", { added_by: "kirin" }), row("c"));
  assert.deepEqual([...s.getView().fresh], ["b"]);
  s.applyRead(read, [row("a")]); // older than both
  assert.deepEqual(ids(s), ["a", "b", "c"]);
  s.applyRead(s.beginRead(), [row("a")]); // deleted while we were away
  assert.deepEqual(ids(s), ["a"]);
});
