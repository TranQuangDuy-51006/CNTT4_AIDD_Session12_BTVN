import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { startTestServer } from "./support/app-server.js";
import { hasStarted } from "../src/cancellation.js";

let app;
before(async () => {
  app = await startTestServer();
});
after(async () => {
  await app.stop();
});

test("ranh giới bắt đầu: trước được hủy, đúng giờ hoặc sau bị từ chối", () => {
  const start = new Date(2030, 0, 1, 9, 0);
  assert.equal(hasStarted("2030-01-01", "09:00", new Date(start.getTime() - 1)), false);
  assert.equal(hasStarted("2030-01-01", "09:00", start), true);
  assert.equal(hasStarted("2030-01-01", "09:00", new Date(start.getTime() + 1)), true);
});

test("không hủy lịch đã bắt đầu", async () => {
  const created = await app.book({ date: "2000-01-01", title: "Lịch quá khứ" });
  assert.equal(created.status, 201);
  const target = (await app.listBookings()).find((item) => item.title === "Lịch quá khứ");
  const result = await app.api(`/api/bookings/${target.id}/cancel`, "PATCH", { scope: "single" });
  assert.equal(result.status, 409);
  assert.ok(result.body.error);
  assert.equal((await app.listBookings()).find((item) => item.id === target.id).status, "booked");
});

test("không hủy các buổi sau từ một buổi đã bắt đầu", async () => {
  const created = await app.book({ date: "2000-03-01", title: "Chuỗi quá khứ", repeatWeekly: true, weeks: 3 });
  assert.equal(created.status, 201);
  const series = (await app.listBookings())
    .filter((item) => item.title === "Chuỗi quá khứ")
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(series.length, 3);
  const result = await app.api(`/api/bookings/${series[0].id}/cancel`, "PATCH", { scope: "following" });
  assert.equal(result.status, 409);
  assert.ok(result.body.error);
  const afterRequest = (await app.listBookings())
    .filter((item) => item.title === "Chuỗi quá khứ")
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.deepEqual(
    afterRequest.map((item) => item.status),
    ["booked", "booked", "booked"],
  );
});
