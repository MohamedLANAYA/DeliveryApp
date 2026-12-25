import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "secret-de-test";
process.env.STRIP_SECRET = "sk_test_factice";

const { default: userModel } = await import("../models/userModel.js");
const { default: orderModel } = await import("../models/orderModel.js");
const { default: foodModel } = await import("../models/foodModels.js");
const { default: foodRouter } = await import("../routes/foodRoutes.js");
const { default: orderRouter } = await import("../routes/orderRout.js");

const routesAdmin = [
  ["POST", "/api/food/add"],
  ["POST", "/api/food/remove"],
  ["GET", "/api/order/list"],
  ["POST", "/api/order/status"],
];
const token = (id) => jwt.sign({ id }, process.env.JWT_SECRET);
let server, base;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/food", foodRouter);
  app.use("/api/order", orderRouter);
  await new Promise((ok) => (server = app.listen(0, ok)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

// Pas de vraie base de données : on remplace les lectures
beforeEach(() => {
  userModel.findById = async (id) => ({ role: id === "chef" ? "admin" : "user" });
  orderModel.find = async () => [{ amount: 10 }];
  foodModel.find = async () => [];
});

const call = (method, path, t) =>
  fetch(base + path, { method, headers: t ? { token: t } : {} });

for (const [method, path] of routesAdmin) {
  test(`${method} ${path} : 401 sans token`, async () => {
    assert.equal((await call(method, path)).status, 401);
  });
  test(`${method} ${path} : 403 pour un client normal`, async () => {
    assert.equal((await call(method, path, token("client"))).status, 403);
  });
}

test("un admin peut lister les commandes", async () => {
  const res = await call("GET", "/api/order/list", token("chef"));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).data.length, 1);
});

test("le menu reste public", async () => {
  assert.equal((await call("GET", "/api/food/list")).status, 200);
});
