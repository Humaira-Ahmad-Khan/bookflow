import { generateAvailabilitySlots, isSlotStillAvailable } from "./engine";

describe("generateAvailabilitySlots", () => {
  it("uses service duration plus buffer to compute eligible starts", () => {
    const slots = generateAvailabilitySlots({
      date: "2026-02-10",
      businessWindows: [{ start: "09:00", end: "10:00" }],
      serviceDurationMinutes: 30,
      bufferMinutes: 10,
      slotIntervalMinutes: 10,
      blockedRanges: [],
    });

    expect(slots.map((slot) => slot.start)).toEqual([
      "2026-02-10T09:00:00.000Z",
      "2026-02-10T09:10:00.000Z",
      "2026-02-10T09:20:00.000Z",
    ]);
    expect(slots[0]?.end).toBe("2026-02-10T09:30:00.000Z");
    expect(slots[0]?.occupiesUntil).toBe("2026-02-10T09:40:00.000Z");
  });

  it("blocks conflicting slots while allowing exact edge alignment", () => {
    const slots = generateAvailabilitySlots({
      date: "2026-02-10",
      businessWindows: [{ start: "09:00", end: "10:00" }],
      serviceDurationMinutes: 30,
      bufferMinutes: 10,
      slotIntervalMinutes: 10,
      blockedRanges: [{ start: "2026-02-10T09:40:00.000Z", end: "2026-02-10T10:00:00.000Z" }],
    });

    expect(slots.map((slot) => slot.start)).toEqual(["2026-02-10T09:00:00.000Z"]);
  });

  it("handles split shifts as independent windows", () => {
    const slots = generateAvailabilitySlots({
      date: "2026-02-10",
      businessWindows: [
        { start: "09:00", end: "10:00" },
        { start: "13:00", end: "14:00" },
      ],
      serviceDurationMinutes: 30,
      bufferMinutes: 0,
      slotIntervalMinutes: 30,
      blockedRanges: [],
    });

    expect(slots.map((slot) => slot.start)).toEqual([
      "2026-02-10T09:00:00.000Z",
      "2026-02-10T09:30:00.000Z",
      "2026-02-10T13:00:00.000Z",
      "2026-02-10T13:30:00.000Z",
    ]);
  });
});

describe("isSlotStillAvailable", () => {
  it("returns false when slot occupation overlaps with a blocked range", () => {
    const available = isSlotStillAvailable(
      {
        start: "2026-02-10T09:00:00.000Z",
        end: "2026-02-10T09:30:00.000Z",
        occupiesUntil: "2026-02-10T09:40:00.000Z",
      },
      [{ start: "2026-02-10T09:39:00.000Z", end: "2026-02-10T09:45:00.000Z" }],
    );

    expect(available).toBe(false);
  });
});
