import { describe, expect, it } from "vitest";
import { getNextMondayAtSix } from "@/lib/mold-request";

describe("mold request cooldown window", () => {
  it("calculates the upcoming Monday at 6am in Sao Paulo time", () => {
    expect(getNextMondayAtSix(new Date("2026-12-30T23:05:00.000Z")).toISOString()).toBe(
      "2027-01-04T09:00:00.000Z",
    );
  });

  it("uses the same Monday when a request is made before 6am", () => {
    expect(getNextMondayAtSix(new Date("2027-01-04T08:59:00.000Z")).toISOString()).toBe(
      "2027-01-04T09:00:00.000Z",
    );
  });

  it("moves to the following Monday after the 6am release time", () => {
    expect(getNextMondayAtSix(new Date("2027-01-04T09:00:00.000Z")).toISOString()).toBe(
      "2027-01-11T09:00:00.000Z",
    );
  });
});
