import { create } from "zustand";

import {
  Appointment,
  Business,
  BusinessPolicies,
  CustomerProfile,
  DaySchedule,
  Payment,
  PaymentOption,
  PaymentStatus,
  ReminderJob,
  Service,
  StaffMember,
  TimeOffBlock,
} from "../domain/types";
import { generateAvailabilitySlots } from "../features/availability/engine";
import { buildReminderPlan } from "../services/notifications/reminder-plan";
import { dateKeyFromIso, dateKeyOffsetFromNow, dayOfWeekFromDateKey, isoFromDateKeyAndTime, isoNow } from "../lib/time";

type CreateBookingInput = {
  businessId: string;
  customer: CustomerProfile;
  serviceId: string;
  staffId: string;
  date: string;
  slotStart: string;
  notes?: string;
  paymentOption: PaymentOption;
};

type CancelBookingInput = {
  appointmentId: string;
  customerId: string;
  reason: string;
};

type RescheduleBookingInput = {
  appointmentId: string;
  customerId: string;
  date: string;
  slotStart: string;
};

type CreateServiceInput = {
  businessId: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
  currency: string;
  depositRuleType: "none" | "fixed" | "percentage";
  depositValue?: number;
  bufferMinutes: number;
  staffAssignment: "any_available" | "specific_staff";
  staffIds: string[];
};

type UpdateServiceInput = Partial<Omit<CreateServiceInput, "businessId">>;

type CreateStaffInput = {
  businessId: string;
  name: string;
  role: string;
  phone?: string;
};

type UpdateStaffInput = Partial<Omit<CreateStaffInput, "businessId">> & {
  active?: boolean;
};

type BusinessProfilePatch = Omit<Partial<Business>, "policies"> & {
  id: string;
  policies?: Partial<BusinessPolicies>;
};

type BookFlowState = {
  ownerBusinessId: string;
  businesses: Business[];
  services: Service[];
  staff: StaffMember[];
  customers: CustomerProfile[];
  appointments: Appointment[];
  payments: Payment[];
  reminders: ReminderJob[];
  findBusinessByAccessCode: (code: string) => Business | null;
  getBusinessById: (businessId: string) => Business | null;
  listServicesForBusiness: (businessId: string) => Service[];
  listStaffForBusiness: (businessId: string) => StaffMember[];
  listAppointmentsForCustomer: (customerId: string) => Appointment[];
  listAppointmentsForBusinessOnDate: (businessId: string, date: string) => Appointment[];
  listPaymentsForAppointment: (appointmentId: string) => Payment[];
  listRemindersForAppointment: (appointmentId: string) => ReminderJob[];
  listPendingReminderJobs: () => ReminderJob[];
  getAvailabilityForBooking: (params: {
    businessId: string;
    serviceId: string;
    staffId: string;
    date: string;
    excludeAppointmentId?: string;
  }) => Array<{ start: string; end: string; occupiesUntil: string }>;
  createBooking: (input: CreateBookingInput) => Appointment;
  cancelBookingByCustomer: (input: CancelBookingInput) => Appointment;
  rescheduleBookingByCustomer: (input: RescheduleBookingInput) => Appointment;
  canCustomerManageAppointment: (appointmentId: string, customerId: string) => { allowed: boolean; reason?: string };
  markReminderScheduled: (reminderId: string, providerId?: string) => void;
  upsertBusinessProfile: (input: BusinessProfilePatch) => void;
  createService: (input: CreateServiceInput) => void;
  updateService: (serviceId: string, input: UpdateServiceInput) => void;
  toggleService: (serviceId: string) => void;
  createStaff: (input: CreateStaffInput) => void;
  updateStaff: (staffId: string, input: UpdateStaffInput) => void;
  addStaffShift: (staffId: string, dayOfWeek: number, window: { start: string; end: string }) => void;
  clearStaffDay: (staffId: string, dayOfWeek: number) => void;
  addStaffTimeOff: (staffId: string, input: Omit<TimeOffBlock, "id">) => void;
};

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now()}`;
}

function buildDefaultSchedule(): DaySchedule[] {
  return [
    { dayOfWeek: 0, closed: true, windows: [] },
    { dayOfWeek: 1, closed: false, windows: [{ start: "09:00", end: "18:00" }] },
    { dayOfWeek: 2, closed: false, windows: [{ start: "09:00", end: "18:00" }] },
    { dayOfWeek: 3, closed: false, windows: [{ start: "09:00", end: "18:00" }] },
    { dayOfWeek: 4, closed: false, windows: [{ start: "09:00", end: "18:00" }] },
    { dayOfWeek: 5, closed: false, windows: [{ start: "09:00", end: "18:00" }] },
    { dayOfWeek: 6, closed: false, windows: [{ start: "10:00", end: "16:00" }] },
  ];
}

function findDaySchedule(schedule: DaySchedule[], dayOfWeek: number): DaySchedule | undefined {
  return schedule.find((item) => item.dayOfWeek === dayOfWeek);
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

function calculatePaymentStatus(input: {
  paymentOption: PaymentOption;
  business: Business;
  service: Service;
}): PaymentStatus {
  if (input.paymentOption === "pay_later") {
    return "unpaid";
  }

  if (input.paymentOption === "full") {
    return "paid";
  }

  const requiresDeposit = input.business.policies.requireDeposit && input.service.depositRuleType !== "none";
  return requiresDeposit ? "deposit_paid" : "paid";
}

function calculatePaidAmount(input: {
  paymentOption: PaymentOption;
  business: Business;
  service: Service;
}): number {
  if (input.paymentOption === "pay_later") {
    return 0;
  }

  if (input.paymentOption === "full") {
    return input.service.price;
  }

  const requiresDeposit = input.business.policies.requireDeposit && input.service.depositRuleType !== "none";
  if (!requiresDeposit) {
    return input.service.price;
  }

  if (input.service.depositRuleType === "fixed") {
    return Math.max(0, Math.min(input.service.price, input.service.depositValue ?? 0));
  }

  const pct = Math.max(0, Math.min(100, input.service.depositValue ?? input.business.policies.depositValue));
  return Number(((input.service.price * pct) / 100).toFixed(2));
}

function customerCanManageAppointment(input: {
  appointment: Appointment;
  business: Business;
  customerId: string;
  nowIso?: string;
}): { allowed: boolean; reason?: string } {
  if (input.appointment.customerId !== input.customerId) {
    return { allowed: false, reason: "You can only manage your own booking." };
  }

  if (input.appointment.status === "canceled") {
    return { allowed: false, reason: "Booking is already canceled." };
  }

  if (input.appointment.status === "completed" || input.appointment.status === "no_show") {
    return { allowed: false, reason: "Booking can no longer be changed." };
  }

  const nowMs = new Date(input.nowIso ?? isoNow()).getTime();
  const startsAtMs = new Date(input.appointment.startsAt).getTime();
  if (startsAtMs <= nowMs) {
    return { allowed: false, reason: "Booking start time has passed." };
  }

  const cutoffMs = startsAtMs - input.business.policies.cancellationWindowHours * 60 * 60 * 1000;
  if (nowMs >= cutoffMs) {
    return {
      allowed: false,
      reason: `Changes are blocked within ${input.business.policies.cancellationWindowHours}h of the appointment.`,
    };
  }

  return { allowed: true };
}

const ownerBusinessId = "biz_northside";
const staffOneId = "stf_amelia";
const staffTwoId = "stf_mason";

const seedBusiness: Business = {
  accessCode: "SALON01",
  address: "124 Northside Ave, Austin, TX",
  category: "salon",
  id: ownerBusinessId,
  name: "Northside Salon",
  operatingHours: buildDefaultSchedule(),
  phone: "+15125550100",
  policies: {
    approvalRequired: false,
    cancellationWindowHours: 24,
    depositRuleType: "percentage",
    depositValue: 30,
    lateCancellationPolicy: "forfeit_deposit",
    reminderOffsetsHours: [24, 2],
    requireDeposit: true,
  },
  timezone: "America/Chicago",
};

const seedStaff: StaffMember[] = [
  {
    active: true,
    businessId: ownerBusinessId,
    id: staffOneId,
    name: "Amelia Chen",
    role: "Stylist",
    weeklySchedule: buildDefaultSchedule(),
    timeOff: [],
  },
  {
    active: true,
    businessId: ownerBusinessId,
    id: staffTwoId,
    name: "Mason Patel",
    role: "Color Specialist",
    weeklySchedule: buildDefaultSchedule(),
    timeOff: [],
  },
];

const seedServices: Service[] = [
  {
    active: true,
    bufferMinutes: 10,
    businessId: ownerBusinessId,
    currency: "USD",
    depositRuleType: "percentage",
    depositValue: 30,
    description: "Wash + cut + simple styling",
    durationMinutes: 45,
    id: "svc_signature_cut",
    name: "Signature Haircut",
    price: 55,
    staffAssignment: "specific_staff",
    staffIds: [staffOneId, staffTwoId],
  },
  {
    active: true,
    bufferMinutes: 15,
    businessId: ownerBusinessId,
    currency: "USD",
    depositRuleType: "fixed",
    depositValue: 25,
    description: "Single process root touch-up",
    durationMinutes: 60,
    id: "svc_root_color",
    name: "Root Color Touch-Up",
    price: 95,
    staffAssignment: "specific_staff",
    staffIds: [staffTwoId],
  },
];

const seedAppointments: Appointment[] = [
  {
    bookingReference: "BF-1001",
    businessId: ownerBusinessId,
    createdAt: isoNow(),
    customerId: "cust_seed_01",
    endsAt: isoFromDateKeyAndTime(dateKeyOffsetFromNow(1), "10:00"),
    id: "apt_seed_01",
    notes: "Prefers short layers",
    paymentStatus: "deposit_paid",
    serviceId: "svc_signature_cut",
    staffId: staffOneId,
    startsAt: isoFromDateKeyAndTime(dateKeyOffsetFromNow(1), "09:15"),
    status: "confirmed",
    updatedAt: isoNow(),
  },
];

const seedReminders: ReminderJob[] = buildReminderPlan({
  appointment: seedAppointments[0],
  business: seedBusiness,
  service: seedServices[0],
});

export const useBookFlowStore = create<BookFlowState>((set, get) => ({
  ownerBusinessId,
  businesses: [seedBusiness],
  services: seedServices,
  staff: seedStaff,
  customers: [
    {
      id: "cust_seed_01",
      name: "Priya Rao",
      phone: "+15125551212",
    },
  ],
  appointments: seedAppointments,
  payments: [
    {
      amount: 16.5,
      appointmentId: "apt_seed_01",
      createdAt: isoNow(),
      currency: "USD",
      method: "card",
      providerReference: "sim_pay_seed_01",
      status: "deposit_paid",
    },
  ],
  reminders: seedReminders,

  findBusinessByAccessCode: (code) => {
    const normalized = code.trim().toUpperCase();
    return get().businesses.find((business) => business.accessCode.toUpperCase() === normalized) ?? null;
  },

  getBusinessById: (businessId) => {
    return get().businesses.find((business) => business.id === businessId) ?? null;
  },

  listServicesForBusiness: (businessId) => {
    return get()
      .services.filter((service) => service.businessId === businessId)
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  listStaffForBusiness: (businessId) => {
    return get()
      .staff.filter((member) => member.businessId === businessId)
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  listAppointmentsForCustomer: (customerId) => {
    return get()
      .appointments.filter((appointment) => appointment.customerId === customerId)
      .sort((a, b) => (a.startsAt > b.startsAt ? 1 : -1));
  },

  listAppointmentsForBusinessOnDate: (businessId, date) => {
    return get()
      .appointments.filter(
        (appointment) => appointment.businessId === businessId && dateKeyFromIso(appointment.startsAt) === date,
      )
      .sort((a, b) => (a.startsAt > b.startsAt ? 1 : -1));
  },

  listPaymentsForAppointment: (appointmentId) => {
    return get()
      .payments.filter((payment) => payment.appointmentId === appointmentId)
      .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1));
  },

  listRemindersForAppointment: (appointmentId) => {
    return get()
      .reminders.filter((reminder) => reminder.appointmentId === appointmentId)
      .sort((a, b) => (a.scheduledFor > b.scheduledFor ? 1 : -1));
  },

  listPendingReminderJobs: () => {
    const nowMs = Date.now();
    return get()
      .reminders.filter(
        (reminder) => reminder.status === "pending" && new Date(reminder.scheduledFor).getTime() > nowMs - 120_000,
      )
      .sort((a, b) => (a.scheduledFor > b.scheduledFor ? 1 : -1));
  },

  getAvailabilityForBooking: ({ businessId, serviceId, staffId, date, excludeAppointmentId }) => {
    const state = get();
    const service = state.services.find((item) => item.id === serviceId && item.businessId === businessId && item.active);
    const staffMember = state.staff.find((item) => item.id === staffId && item.businessId === businessId && item.active);

    if (!service || !staffMember) {
      return [];
    }

    const dayOfWeek = dayOfWeekFromDateKey(date);
    const staffDay = findDaySchedule(staffMember.weeklySchedule, dayOfWeek);
    if (!staffDay || staffDay.closed) {
      return [];
    }

    const blockedFromAppointments = state.appointments
      .filter(
        (appointment) =>
          appointment.businessId === businessId &&
          appointment.staffId === staffId &&
          appointment.status !== "canceled" &&
          appointment.id !== excludeAppointmentId &&
          dateKeyFromIso(appointment.startsAt) === date,
      )
      .map((appointment) => ({ start: appointment.startsAt, end: appointment.endsAt }));

    const startOfDayMs = new Date(`${date}T00:00:00.000Z`).getTime();
    const endOfDayMs = new Date(`${date}T23:59:59.999Z`).getTime();

    const blockedFromTimeOff = staffMember.timeOff
      .filter((item) => {
        const itemStart = new Date(item.start).getTime();
        const itemEnd = new Date(item.end).getTime();
        return overlaps(startOfDayMs, endOfDayMs, itemStart, itemEnd);
      })
      .map((item) => ({ start: item.start, end: item.end }));

    return generateAvailabilitySlots({
      blockedRanges: [...blockedFromAppointments, ...blockedFromTimeOff],
      bufferMinutes: service.bufferMinutes,
      businessWindows: staffDay.windows,
      date,
      serviceDurationMinutes: service.durationMinutes,
      slotIntervalMinutes: 15,
    });
  },

  createBooking: (input) => {
    const state = get();
    const business = state.businesses.find((item) => item.id === input.businessId);
    const service = state.services.find(
      (item) => item.id === input.serviceId && item.businessId === input.businessId && item.active,
    );
    const staffMember = state.staff.find(
      (item) => item.id === input.staffId && item.businessId === input.businessId && item.active,
    );

    if (!business || !service || !staffMember) {
      throw new Error("Booking data is invalid.");
    }

    if (service.staffAssignment === "specific_staff" && !service.staffIds.includes(staffMember.id)) {
      throw new Error("Selected staff cannot perform this service.");
    }

    const slots = state.getAvailabilityForBooking({
      businessId: input.businessId,
      date: input.date,
      serviceId: input.serviceId,
      staffId: input.staffId,
    });

    const selectedSlot = slots.find((slot) => slot.start === input.slotStart);
    if (!selectedSlot) {
      throw new Error("Selected slot is no longer available.");
    }

    const now = isoNow();
    const paymentStatus = calculatePaymentStatus({
      business,
      paymentOption: input.paymentOption,
      service,
    });
    const paidAmount = calculatePaidAmount({
      business,
      paymentOption: input.paymentOption,
      service,
    });

    const appointment: Appointment = {
      bookingReference: `BF-${Math.floor(100000 + Math.random() * 900000)}`,
      businessId: input.businessId,
      createdAt: now,
      customerId: input.customer.id,
      endsAt: selectedSlot.end,
      id: randomId("apt"),
      notes: input.notes?.trim() || undefined,
      paymentStatus,
      serviceId: input.serviceId,
      staffId: input.staffId,
      startsAt: selectedSlot.start,
      status: business.policies.approvalRequired ? "pending" : "confirmed",
      updatedAt: now,
    };

    const payment: Payment | null =
      paidAmount > 0
        ? {
            amount: paidAmount,
            appointmentId: appointment.id,
            createdAt: now,
            currency: service.currency,
            method: "card",
            providerReference: randomId("sim_pay"),
            status: paymentStatus,
          }
        : null;

    const reminderJobs = buildReminderPlan({
      appointment,
      business,
      service,
    });

    set((current) => {
      const customerExists = current.customers.some((customer) => customer.id === input.customer.id);
      return {
        appointments: [...current.appointments, appointment],
        customers: customerExists ? current.customers : [...current.customers, input.customer],
        payments: payment ? [...current.payments, payment] : current.payments,
        reminders: [...current.reminders, ...reminderJobs],
      };
    });

    return appointment;
  },

  canCustomerManageAppointment: (appointmentId, customerId) => {
    const state = get();
    const appointment = state.appointments.find((item) => item.id === appointmentId);
    if (!appointment) {
      return { allowed: false, reason: "Booking not found." };
    }
    const business = state.businesses.find((item) => item.id === appointment.businessId);
    if (!business) {
      return { allowed: false, reason: "Business profile missing." };
    }
    return customerCanManageAppointment({
      appointment,
      business,
      customerId,
    });
  },

  cancelBookingByCustomer: (input) => {
    const state = get();
    const appointment = state.appointments.find((item) => item.id === input.appointmentId);
    if (!appointment) {
      throw new Error("Booking not found.");
    }
    const business = state.businesses.find((item) => item.id === appointment.businessId);
    if (!business) {
      throw new Error("Business profile missing.");
    }

    const policy = customerCanManageAppointment({
      appointment,
      business,
      customerId: input.customerId,
    });
    if (!policy.allowed) {
      throw new Error(policy.reason ?? "Booking cannot be canceled.");
    }

    const canceled: Appointment = {
      ...appointment,
      canceledByRole: "customer",
      cancellationReason: input.reason.trim() || "No reason provided",
      paymentStatus:
        appointment.paymentStatus === "paid" || appointment.paymentStatus === "deposit_paid"
          ? "refunded"
          : appointment.paymentStatus,
      status: "canceled",
      updatedAt: isoNow(),
    };

    set((current) => ({
      appointments: current.appointments.map((item) => (item.id === appointment.id ? canceled : item)),
      payments: current.payments.map((payment) =>
        payment.appointmentId === appointment.id ? { ...payment, status: "refunded" } : payment,
      ),
      reminders: current.reminders.map((reminder): ReminderJob =>
        reminder.appointmentId === appointment.id && reminder.status !== "canceled"
          ? { ...reminder, status: "canceled" }
          : reminder,
      ),
    }));

    return canceled;
  },

  rescheduleBookingByCustomer: (input) => {
    const state = get();
    const appointment = state.appointments.find((item) => item.id === input.appointmentId);
    if (!appointment) {
      throw new Error("Booking not found.");
    }
    const business = state.businesses.find((item) => item.id === appointment.businessId);
    const service = state.services.find((item) => item.id === appointment.serviceId);
    if (!business || !service) {
      throw new Error("Booking references missing data.");
    }

    const policy = customerCanManageAppointment({
      appointment,
      business,
      customerId: input.customerId,
    });
    if (!policy.allowed) {
      throw new Error(policy.reason ?? "Booking cannot be rescheduled.");
    }

    const availableSlots = state.getAvailabilityForBooking({
      businessId: appointment.businessId,
      date: input.date,
      excludeAppointmentId: appointment.id,
      serviceId: appointment.serviceId,
      staffId: appointment.staffId,
    });
    const selectedSlot = availableSlots.find((slot) => slot.start === input.slotStart);
    if (!selectedSlot) {
      throw new Error("Selected reschedule slot is no longer available.");
    }

    const updated: Appointment = {
      ...appointment,
      endsAt: selectedSlot.end,
      startsAt: selectedSlot.start,
      status: business.policies.approvalRequired ? "pending" : "confirmed",
      updatedAt: isoNow(),
    };

    const nextReminders = buildReminderPlan({
      appointment: updated,
      business,
      service,
    });

    set((current) => {
      const canceledReminders: ReminderJob[] = current.reminders.map((reminder) =>
        reminder.appointmentId === updated.id && reminder.status !== "canceled"
          ? { ...reminder, status: "canceled" }
          : reminder,
      );

      return {
        appointments: current.appointments.map((item) => (item.id === updated.id ? updated : item)),
        reminders: [...canceledReminders, ...nextReminders],
      };
    });

    return updated;
  },

  markReminderScheduled: (reminderId, providerId) => {
    set((state) => ({
      reminders: state.reminders.map((reminder): ReminderJob =>
        reminder.id === reminderId
          ? {
              ...reminder,
              localNotificationId: providerId ?? reminder.localNotificationId,
              status: "scheduled",
            }
          : reminder,
      ),
    }));
  },

  upsertBusinessProfile: (input) => {
    set((state) => ({
      businesses: state.businesses.map((business) =>
        business.id === input.id
          ? {
              ...business,
              ...input,
              policies: {
                ...business.policies,
                ...(input.policies ?? {}),
              },
            }
          : business,
      ),
    }));
  },

  createService: (input) => {
    const next: Service = {
      active: true,
      bufferMinutes: input.bufferMinutes,
      businessId: input.businessId,
      currency: input.currency,
      depositRuleType: input.depositRuleType,
      depositValue: input.depositValue,
      description: input.description,
      durationMinutes: input.durationMinutes,
      id: randomId("svc"),
      name: input.name.trim(),
      price: input.price,
      staffAssignment: input.staffAssignment,
      staffIds: input.staffIds,
    };
    set((state) => ({ services: [...state.services, next] }));
  },

  updateService: (serviceId, input) => {
    set((state) => ({
      services: state.services.map((service) =>
        service.id === serviceId
          ? {
              ...service,
              ...input,
              name: input.name ? input.name.trim() : service.name,
            }
          : service,
      ),
    }));
  },

  toggleService: (serviceId) => {
    set((state) => ({
      services: state.services.map((service) =>
        service.id === serviceId ? { ...service, active: !service.active } : service,
      ),
    }));
  },

  createStaff: (input) => {
    const next: StaffMember = {
      active: true,
      businessId: input.businessId,
      id: randomId("stf"),
      name: input.name.trim(),
      phone: input.phone?.trim() || undefined,
      role: input.role.trim(),
      timeOff: [],
      weeklySchedule: buildDefaultSchedule(),
    };
    set((state) => ({ staff: [...state.staff, next] }));
  },

  updateStaff: (staffId, input) => {
    set((state) => ({
      staff: state.staff.map((member) =>
        member.id === staffId
          ? {
              ...member,
              ...input,
              name: input.name ? input.name.trim() : member.name,
              role: input.role ? input.role.trim() : member.role,
              phone: input.phone !== undefined ? input.phone.trim() || undefined : member.phone,
            }
          : member,
      ),
    }));
  },

  addStaffShift: (staffId, dayOfWeek, window) => {
    set((state) => ({
      staff: state.staff.map((member) => {
        if (member.id !== staffId) {
          return member;
        }
        return {
          ...member,
          weeklySchedule: member.weeklySchedule.map((day) =>
            day.dayOfWeek === dayOfWeek
              ? {
                  ...day,
                  closed: false,
                  windows: [...day.windows, window],
                }
              : day,
          ),
        };
      }),
    }));
  },

  clearStaffDay: (staffId, dayOfWeek) => {
    set((state) => ({
      staff: state.staff.map((member) => {
        if (member.id !== staffId) {
          return member;
        }
        return {
          ...member,
          weeklySchedule: member.weeklySchedule.map((day) =>
            day.dayOfWeek === dayOfWeek
              ? {
                  ...day,
                  closed: true,
                  windows: [],
                }
              : day,
          ),
        };
      }),
    }));
  },

  addStaffTimeOff: (staffId, input) => {
    set((state) => ({
      staff: state.staff.map((member) => {
        if (member.id !== staffId) {
          return member;
        }
        return {
          ...member,
          timeOff: [
            ...member.timeOff,
            {
              ...input,
              id: randomId("toff"),
            },
          ],
        };
      }),
    }));
  },
}));
