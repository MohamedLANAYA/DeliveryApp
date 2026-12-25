import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "secret-de-test";
const { default: authMiddleware } = await import("../middleware/auth.js");

// Exécute le middleware avec un token et renvoie ce qui s'est passé
function run(token) {
  const req = { headers: token ? { token } : {}, body: {} };
  const result = { status: null, nextCalled: false, req };
  const res = {
    status(code) {
      result.status = code;
      return this;
    },
    json() {
      return this;
    },
  };
  authMiddleware(req, res, () => {
    result.nextCalled = true;
  });
  return result;
}

test("refuse une requête sans token (401)", () => {
  const r = run();
  assert.equal(r.status, 401);
  assert.equal(r.nextCalled, false);
});

test("refuse un token invalide (403)", () => {
  const r = run("pas-un-vrai-token");
  assert.equal(r.status, 403);
  assert.equal(r.nextCalled, false);
});

test("refuse un token signé avec un autre secret (403)", () => {
  const r = run(jwt.sign({ id: "42" }, "mauvais-secret"));
  assert.equal(r.status, 403);
  assert.equal(r.nextCalled, false);
});

test("accepte un token valide et transmet l'id utilisateur", () => {
  const r = run(jwt.sign({ id: "42" }, process.env.JWT_SECRET));
  assert.equal(r.nextCalled, true);
  assert.equal(r.req.body.userId, "42");
});
