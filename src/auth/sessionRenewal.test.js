import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { renewStoredSession } from "./sessionRenewal.js";

const DAY = 24 * 60 * 60 * 1000;
let stored;
let calls;
const load = () => stored;
const renew = async (token) => {
  calls.push(token);
  return { token: "novo", email: "maria@teste.com", name: "Maria" };
};

beforeEach(() => {
  stored = { token: "jwt", email: "maria@teste.com", name: "Maria" };
  calls = [];
});

test("renova a sessão que nunca foi renovada", async () => {
  const session = await renewStoredSession("jwt", load, renew);
  assert.deepEqual(calls, ["jwt"]);
  assert.equal(session.token, "novo");
  assert.ok(Date.now() - session.renewedAt < 1000);
});

test("renova no máximo uma vez por dia", async () => {
  stored.renewedAt = Date.now() - DAY + 60000;
  assert.equal(await renewStoredSession("jwt", load, renew), null);
  assert.equal(calls.length, 0);
  stored.renewedAt = Date.now() - DAY;
  assert.equal((await renewStoredSession("jwt", load, renew)).token, "novo");
});

test("mantém a sessão atual quando a renovação falha", async () => {
  assert.equal(await renewStoredSession("jwt", load, async () => { throw new Error("offline"); }), null);
});

test("não recria a sessão quando o usuário sai durante a renovação", async () => {
  const session = await renewStoredSession("jwt", load, async (token) => {
    stored = null;
    return renew(token);
  });
  assert.equal(session, null);
});
