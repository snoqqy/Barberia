import { describe, expect, it } from "vitest";
import { appointmentSchema, BARBER_NAME, CUT_DURATION_MINUTES, dailySlots, localDate } from "@/lib/booking";

describe("daily beta appointments", () => {
  it("offers only Marcos", () => {
    expect(BARBER_NAME).toBe("Marcos");
    expect(appointmentSchema.safeParse({ customerName: "João", barberId: "outro", date: "2026-12-09", hour: 10 }).success).toBe(false);
  });
  it("spaces cuts by one hour", () => {
    expect(CUT_DURATION_MINUTES).toBe(60);
    expect(dailySlots({ date: "2026-12-09", barber: "Marcos", startHour: 9, endHour: 12, booked: [] }, new Date("2026-12-09T10:00:00Z")).map(s => s.hour)).toEqual([9, 10, 11]);
  });
  it("changes day at midnight in Foz without retaining yesterday's slots", () => {
    expect(localDate(new Date("2026-12-10T03:00:00Z"))).toBe("2026-12-10");
    expect(dailySlots({ date: "2026-12-09", barber: "Marcos", startHour: 9, endHour: 12, booked: [9] }, new Date("2026-12-10T03:00:00Z"))).toEqual([]);
  });
  it("keeps occupied and elapsed times unavailable", () => {
    expect(dailySlots({ date: "2026-12-09", barber: "Marcos", startHour: 9, endHour: 12, booked: [10] }, new Date("2026-12-09T12:30:00Z")).map(s => s.available)).toEqual([false, false, true]);
  });
  it("does not invent opening hours", () => {
    expect(dailySlots({ date: "2026-12-09", barber: "Marcos", startHour: null, endHour: null, booked: [] }, new Date("2026-12-09T12:30:00Z"))).toEqual([]);
  });
  it("opens at 9, ends at 18, and blocks lunch from 12 to 13", () => {
    const slots = dailySlots({ date: "2026-12-09", barber: "Marcos", startHour: 9, endHour: 18, lunchStart: 12, lunchEnd: 13, booked: [] }, new Date("2026-12-09T03:00:00Z"));
    expect(slots.filter(s => s.available).map(s => s.hour)).toEqual([9, 10, 11, 13, 14, 15, 16, 17]);
    expect(slots.find(s => s.hour === 12)?.lunch).toBe(true);
  });
});