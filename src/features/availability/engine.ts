export type TimeWindow = {
  start: string;
  end: string;
};

export type TimeRange = {
  start: string;
  end: string;
};

export type AvailabilityRequest = {
  date: string;
  businessWindows: TimeWindow[];
  serviceDurationMinutes: number;
  bufferMinutes: number;
  slotIntervalMinutes?: number;
  blockedRanges?: TimeRange[];
};

export type AvailabilitySlot = {
  start: string;
  end: string;
  occupiesUntil: string;
};

function assertPositiveInteger(name: string, value: number) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }
}

function parseDateAndTimeToUtc(date: string, time: string): Date {
  const dateParts = date.split("-").map(Number);
  const timeParts = time.split(":").map(Number);

  if (dateParts.length !== 3 || timeParts.length !== 2) {
    throw new Error(`Invalid date/time format: ${date} ${time}`);
  }

  const [year, month, day] = dateParts;
  const [hour, minute] = timeParts;

  return new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0));
}

function overlaps(
  rangeAStartMs: number,
  rangeAEndMs: number,
  rangeBStartMs: number,
  rangeBEndMs: number,
): boolean {
  return rangeAStartMs < rangeBEndMs && rangeBStartMs < rangeAEndMs;
}

function normalizeBlockedRanges(blockedRanges: TimeRange[]): Array<{ startMs: number; endMs: number }> {
  return blockedRanges
    .map((range) => ({
      startMs: new Date(range.start).getTime(),
      endMs: new Date(range.end).getTime(),
    }))
    .filter((range) => Number.isFinite(range.startMs) && Number.isFinite(range.endMs) && range.startMs < range.endMs);
}

export function generateAvailabilitySlots(request: AvailabilityRequest): AvailabilitySlot[] {
  assertPositiveInteger("serviceDurationMinutes", request.serviceDurationMinutes);
  assertPositiveInteger("slotIntervalMinutes", request.slotIntervalMinutes ?? 15);
  if (request.bufferMinutes < 0) {
    throw new Error("bufferMinutes cannot be negative.");
  }

  const slotIntervalMinutes = request.slotIntervalMinutes ?? 15;
  const serviceDurationMs = request.serviceDurationMinutes * 60_000;
  const bookingOccupationMs = (request.serviceDurationMinutes + request.bufferMinutes) * 60_000;
  const blockedRanges = normalizeBlockedRanges(request.blockedRanges ?? []);
  const slots: AvailabilitySlot[] = [];

  for (const window of request.businessWindows) {
    const windowStartMs = parseDateAndTimeToUtc(request.date, window.start).getTime();
    const windowEndMs = parseDateAndTimeToUtc(request.date, window.end).getTime();

    if (windowStartMs >= windowEndMs) {
      continue;
    }

    for (
      let candidateStartMs = windowStartMs;
      candidateStartMs + bookingOccupationMs <= windowEndMs;
      candidateStartMs += slotIntervalMinutes * 60_000
    ) {
      const candidateServiceEndMs = candidateStartMs + serviceDurationMs;
      const candidateOccupationEndMs = candidateStartMs + bookingOccupationMs;

      const hasConflict = blockedRanges.some((range) =>
        overlaps(candidateStartMs, candidateOccupationEndMs, range.startMs, range.endMs),
      );

      if (!hasConflict) {
        slots.push({
          start: new Date(candidateStartMs).toISOString(),
          end: new Date(candidateServiceEndMs).toISOString(),
          occupiesUntil: new Date(candidateOccupationEndMs).toISOString(),
        });
      }
    }
  }

  return slots;
}

export function isSlotStillAvailable(slot: AvailabilitySlot, blockedRanges: TimeRange[]): boolean {
  const slotStartMs = new Date(slot.start).getTime();
  const slotEndMs = new Date(slot.occupiesUntil).getTime();

  return !normalizeBlockedRanges(blockedRanges).some((range) =>
    overlaps(slotStartMs, slotEndMs, range.startMs, range.endMs),
  );
}
