import { Appointment, Business, ReminderJob, ReminderKind, Service } from "../../domain/types";

function buildReminderText(kind: ReminderKind, input: { business: Business; service: Service; startsAt: string }) {
  const startText = input.startsAt.slice(0, 16).replace("T", " ");

  if (kind === "confirmation") {
    return {
      title: `Booking Confirmed - ${input.business.name}`,
      body: `${input.service.name} at ${startText}.`,
    };
  }

  if (kind === "reminder_24h") {
    return {
      title: `Reminder: ${input.service.name} tomorrow`,
      body: `${input.business.name} at ${startText}.`,
    };
  }

  return {
    title: `Reminder: ${input.service.name} soon`,
    body: `${input.business.name} at ${startText}.`,
  };
}

function reminderKindFromOffsetHours(offsetHours: number): ReminderKind {
  if (offsetHours >= 24) {
    return "reminder_24h";
  }
  return "reminder_2h";
}

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now()}`;
}

export function buildReminderPlan(input: {
  appointment: Appointment;
  business: Business;
  service: Service;
  nowIso?: string;
}): ReminderJob[] {
  const nowMs = new Date(input.nowIso ?? new Date().toISOString()).getTime();
  const startsAtMs = new Date(input.appointment.startsAt).getTime();

  const jobs: ReminderJob[] = [];

  const confirmationCopy = buildReminderText("confirmation", {
    business: input.business,
    service: input.service,
    startsAt: input.appointment.startsAt,
  });
  jobs.push({
    appointmentId: input.appointment.id,
    body: confirmationCopy.body,
    deepLink: `bookflow://customer/bookings/${input.appointment.id}`,
    id: randomId("rem"),
    kind: "confirmation",
    scheduledFor: new Date(nowMs + 5_000).toISOString(),
    status: "pending",
    title: confirmationCopy.title,
  });

  for (const offsetHours of input.business.policies.reminderOffsetsHours) {
    const scheduledMs = startsAtMs - offsetHours * 60 * 60 * 1000;
    if (scheduledMs <= nowMs) {
      continue;
    }

    const kind = reminderKindFromOffsetHours(offsetHours);
    const copy = buildReminderText(kind, {
      business: input.business,
      service: input.service,
      startsAt: input.appointment.startsAt,
    });

    jobs.push({
      appointmentId: input.appointment.id,
      body: copy.body,
      deepLink: `bookflow://customer/bookings/${input.appointment.id}`,
      id: randomId("rem"),
      kind,
      scheduledFor: new Date(scheduledMs).toISOString(),
      status: "pending",
      title: copy.title,
    });
  }

  return jobs;
}
