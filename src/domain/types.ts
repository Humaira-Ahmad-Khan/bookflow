export type UserRole = "customer" | "owner" | "staff";

export type PaymentStatus = "unpaid" | "deposit_paid" | "paid" | "refunded";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "canceled" | "no_show";

export type DepositRuleType = "none" | "fixed" | "percentage";

export type BookingSource = "link_qr" | "curated_list";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "INR" | string;
export type StaffAssignmentType = "any_available" | "specific_staff";
export type PaymentOption = "deposit" | "full" | "pay_later";
export type ReminderKind = "confirmation" | "reminder_24h" | "reminder_2h";
export type ReminderStatus = "pending" | "scheduled" | "canceled";

export interface DaySchedule {
  dayOfWeek: number;
  closed: boolean;
  windows: Array<{
    start: string;
    end: string;
  }>;
}

export interface TimeOffBlock {
  id: string;
  start: string;
  end: string;
  reason?: string;
}

export interface BusinessPolicies {
  cancellationWindowHours: 6 | 12 | 24 | 48;
  requireDeposit: boolean;
  depositRuleType: DepositRuleType;
  depositValue: number;
  approvalRequired: boolean;
  lateCancellationPolicy: "forfeit_deposit" | "charge_fee" | "no_penalty";
  reminderOffsetsHours: number[];
}

export interface Business {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  timezone: string;
  accessCode: string;
  operatingHours: DaySchedule[];
  policies: BusinessPolicies;
  logoUrl?: string;
}

export interface Service {
  id: string;
  businessId: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
  currency: CurrencyCode;
  depositRuleType: DepositRuleType;
  depositValue?: number;
  bufferMinutes: number;
  staffAssignment: StaffAssignmentType;
  staffIds: string[];
  active: boolean;
}

export interface StaffMember {
  id: string;
  businessId: string;
  name: string;
  role: string;
  phone?: string;
  active: boolean;
  weeklySchedule: DaySchedule[];
  timeOff: TimeOffBlock[];
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  notes?: string;
}

export interface Payment {
  appointmentId: string;
  amount: number;
  currency: CurrencyCode;
  method: "card" | "cash" | "wallet";
  status: PaymentStatus;
  providerReference?: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  businessId: string;
  customerId: string;
  staffId: string;
  serviceId: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  startsAt: string;
  endsAt: string;
  notes?: string;
  cancellationReason?: string;
  canceledByRole?: "customer" | "business";
  rescheduledFromAppointmentId?: string;
  bookingReference: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderJob {
  id: string;
  appointmentId: string;
  kind: ReminderKind;
  scheduledFor: string;
  status: ReminderStatus;
  title: string;
  body: string;
  deepLink: string;
  localNotificationId?: string;
}
