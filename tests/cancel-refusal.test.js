import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { startTestServer } from "./support/app-server.js";

let app;
before(async () => {
  app = await startTestServer();
});
after(async () => {
  await app.stop();
});

test("không huỷ lại lịch đã huỷ", async () => {
  const created = await app.book({ date: "2099-07-01", title: "Huỷ lại" });
  assert.equal(created.status, 201);
  const target = (await app.listBookings()).find((item) => item.title === "Huỷ lại");
  const path = `/api/bookings/${target.id}/cancel`;
  assert.equal((await app.api(path, "PATCH", { scope: "single" })).status, 200);
  const retry = await app.api(path, "PATCH", { scope: "single" });
  assert.equal(retry.status, 409);
  assert.ok(retry.body.error);
  assert.equal((await app.listBookings()).find((item) => item.id === target.id).status, "cancelled");
});

test("huỷ lại từ buổi đã huỷ không tác động các buổi sau", async () => {
  const created = await app.book({ date: "2099-08-01", title: "Chuỗi huỷ lại", repeatWeekly: true, weeks: 3 });
  assert.equal(created.status, 201);
  const series = (await app.listBookings())
    .filter((item) => item.title === "Chuỗi huỷ lại")
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(series.length, 3);
  const path = `/api/bookings/${series[0].id}/cancel`;
  assert.equal((await app.api(path, "PATCH", { scope: "single" })).status, 200);
  const retry = await app.api(path, "PATCH", { scope: "following" });
  assert.equal(retry.status, 409);
  assert.ok(retry.body.error);
  const afterRetry = (await app.listBookings())
    .filter((item) => item.title === "Chuỗi huỷ lại")
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.deepEqual(
    afterRetry.map((item) => item.status),
    ["cancelled", "booked", "booked"],
  );
});
