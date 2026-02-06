export type BookingStatus = "pending" | "confirmed" | "completed" | "canceled" | "no_show";
export type PaymentStatus = "unpaid" | "deposit_paid" | "paid" | "refunded";

export type BusinessProfile = {
  id: string;
  name: string;
  address: string;
  category: string;
  hours: string;
  rating: number;
  description: string;
};

export type ServiceItem = {
  id: string;
  businessId: string;
  name: string;
  durationMinutes: number;
  price: number;
};

export type StaffItem = {
  id: string;
  businessId: string;
  name: string;
  role: string;
};

export type BookingItem = {
  id: string;
  businessId: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  notes?: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  depositAmount: number;
};

type SendOtpResponse = {
  challengeId: string;
  expiresAt: string;
  devCode: string;
};

function wait(ms = 450): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nowDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function bookingTimestamp(item: Pick<BookingItem, "date" | "time">): number {
  return new Date(`${item.date}T${item.time}:00.000Z`).getTime();
}

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`;
}

const businesses: BusinessProfile[] = [
  {
    id: "biz_1",
    name: "Northside Studio",
    address: "124 Northside Ave, Austin, TX",
    category: "Salon",
    hours: "Mon-Sat, 9:00 AM - 7:00 PM",
    rating: 4.8,
    description: "Modern cuts, color, and styling with a fast booking experience.",
  },
];

const services: ServiceItem[] = [
  {
    id: "svc_1",
    businessId: "biz_1",
    name: "Signature Haircut",
    durationMinutes: 45,
    price: 55,
  },
  {
    id: "svc_2",
    businessId: "biz_1",
    name: "Root Color Touch-Up",
    durationMinutes: 60,
    price: 95,
  },
  {
    id: "svc_3",
    businessId: "biz_1",
    name: "Blowout",
    durationMinutes: 30,
    price: 40,
  },
];

const staff: StaffItem[] = [
  { id: "st_1", businessId: "biz_1", name: "Amelia Chen", role: "Stylist" },
  { id: "st_2", businessId: "biz_1", name: "Mason Patel", role: "Color Specialist" },
];

const bookings: BookingItem[] = [
  {
    id: "bk_1",
    businessId: "biz_1",
    customerName: "Rising",
    customerPhone: "+12025550123",
    date: addDays(nowDateKey(), 1),
    depositAmount: 16.5,
    paymentStatus: "deposit_paid",
    serviceId: "svc_1",
    serviceName: "Signature Haircut",
    status: "confirmed",
    time: "10:30",
  },
];

const otpChallenges = new Map<
  string,
  {
    phone: string;
    code: string;
    expiresAt: string;
  }
>();

export async function sendOtp(phone: string): Promise<SendOtpResponse> {
  await wait();
  const challengeId = randomId("otp");
  const code = `${Math.floor(100000 + Math.random() * 900000)}`;
  const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
  otpChallenges.set(challengeId, { code, expiresAt, phone });
  return { challengeId, devCode: code, expiresAt };
}

export async function verifyOtp(challengeId: string, code: string): Promise<{ token: string }> {
  await wait();
  const challenge = otpChallenges.get(challengeId);
  if (!challenge) {
    throw new Error("OTP session expired. Please send a new code.");
  }
  if (new Date(challenge.expiresAt).getTime() < Date.now()) {
    otpChallenges.delete(challengeId);
    throw new Error("OTP expired.");
  }
  if (challenge.code !== code) {
    throw new Error("Invalid OTP.");
  }
  otpChallenges.delete(challengeId);
  return { token: randomId("token") };
}

export async function getFeaturedBusiness(): Promise<BusinessProfile> {
  await wait(300);
  return businesses[0];
}

export async function listBusinesses(): Promise<BusinessProfile[]> {
  await wait();
  return [...businesses];
}

export async function getBusinessById(id: string): Promise<BusinessProfile> {
  await wait();
  const business = businesses.find((item) => item.id === id);
  if (!business) {
    throw new Error("Business not found.");
  }
  return business;
}

export async function listServicesByBusinessId(id: string): Promise<ServiceItem[]> {
  await wait();
  return services.filter((item) => item.businessId === id);
}

export async function getServiceById(serviceId: string): Promise<ServiceItem> {
  await wait();
  const service = services.find((item) => item.id === serviceId);
  if (!service) {
    throw new Error("Service not found.");
  }
  return service;
}

export async function listAvailableSlots(serviceId: string, date: string): Promise<string[]> {
  await wait(380);
  const service = services.find((item) => item.id === serviceId);
  if (!service) {
    return [];
  }

  const candidateSlots = ["09:00", "09:45", "10:30", "11:15", "12:30", "13:15", "14:00", "15:00", "16:00", "17:00"];
  const blocked = bookings
    .filter((item) => item.serviceId === serviceId && item.date === date && item.status !== "canceled")
    .map((item) => item.time);

  return candidateSlots.filter((slot) => !blocked.includes(slot)).slice(0, service.durationMinutes > 45 ? 7 : 8);
}

export async function createBooking(input: {
  businessId: string;
  serviceId: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  notes?: string;
  payDeposit: boolean;
}): Promise<BookingItem> {
  await wait(650);
  const service = services.find((item) => item.id === input.serviceId);
  if (!service) {
    throw new Error("Service not found.");
  }

  const conflict = bookings.some(
    (item) =>
      item.serviceId === input.serviceId &&
      item.date === input.date &&
      item.time === input.time &&
      item.status !== "canceled",
  );
  if (conflict) {
    throw new Error("Selected slot is no longer available.");
  }

  const booking: BookingItem = {
    id: randomId("bk"),
    businessId: input.businessId,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    date: input.date,
    depositAmount: Number((service.price * 0.3).toFixed(2)),
    notes: input.notes,
    paymentStatus: input.payDeposit ? "deposit_paid" : "unpaid",
    serviceId: service.id,
    serviceName: service.name,
    status: "confirmed",
    time: input.time,
  };
  bookings.push(booking);
  return booking;
}

export async function listCustomerBookings(customerPhone: string): Promise<{ upcoming: BookingItem[]; past: BookingItem[] }> {
  await wait(420);
  const mine = bookings.filter((item) => item.customerPhone === customerPhone);
  const now = Date.now();
  const upcoming = mine
    .filter((item) => bookingTimestamp(item) >= now)
    .sort((a, b) => bookingTimestamp(a) - bookingTimestamp(b));
  const past = mine
    .filter((item) => bookingTimestamp(item) < now)
    .sort((a, b) => bookingTimestamp(b) - bookingTimestamp(a));
  return { past, upcoming };
}

export async function getBookingById(id: string): Promise<BookingItem> {
  await wait(300);
  const booking = bookings.find((item) => item.id === id);
  if (!booking) {
    throw new Error("Booking not found.");
  }
  return booking;
}

export async function cancelBooking(id: string): Promise<BookingItem> {
  await wait(450);
  const target = bookings.find((item) => item.id === id);
  if (!target) {
    throw new Error("Booking not found.");
  }
  target.status = "canceled";
  target.paymentStatus = target.paymentStatus === "deposit_paid" || target.paymentStatus === "paid" ? "refunded" : target.paymentStatus;
  return target;
}

export async function rescheduleBooking(id: string, date: string, time: string): Promise<BookingItem> {
  await wait(450);
  const target = bookings.find((item) => item.id === id);
  if (!target) {
    throw new Error("Booking not found.");
  }
  target.date = date;
  target.time = time;
  target.status = "confirmed";
  return target;
}

export async function getBusinessProfile(): Promise<BusinessProfile> {
  await wait(300);
  return businesses[0];
}

export async function updateBusinessProfile(input: Partial<Pick<BusinessProfile, "name" | "address" | "hours">>): Promise<BusinessProfile> {
  await wait(420);
  businesses[0] = { ...businesses[0], ...input };
  return businesses[0];
}

export async function listBusinessServices(): Promise<ServiceItem[]> {
  await wait(420);
  return services.filter((item) => item.businessId === businesses[0].id);
}

export async function saveBusinessService(input: Partial<ServiceItem> & Pick<ServiceItem, "name" | "durationMinutes" | "price">): Promise<ServiceItem> {
  await wait(460);
  if (input.id) {
    const target = services.find((item) => item.id === input.id);
    if (!target) {
      throw new Error("Service not found.");
    }
    Object.assign(target, input);
    return target;
  }
  const created: ServiceItem = {
    id: randomId("svc"),
    businessId: businesses[0].id,
    durationMinutes: input.durationMinutes,
    name: input.name,
    price: input.price,
  };
  services.push(created);
  return created;
}

export async function listBusinessStaff(): Promise<StaffItem[]> {
  await wait(350);
  return [...staff];
}

export async function addBusinessStaff(input: Pick<StaffItem, "name" | "role">): Promise<StaffItem> {
  await wait(450);
  const created: StaffItem = {
    id: randomId("st"),
    businessId: businesses[0].id,
    name: input.name,
    role: input.role,
  };
  staff.push(created);
  return created;
}

export async function listBusinessAppointments(date: string): Promise<BookingItem[]> {
  await wait(500);
  return bookings
    .filter((item) => item.businessId === businesses[0].id && item.date === date)
    .sort((a, b) => bookingTimestamp(a) - bookingTimestamp(b));
}

export async function getBusinessAppointmentById(id: string): Promise<BookingItem> {
  return getBookingById(id);
}

export async function updateAppointmentStatus(id: string, status: BookingStatus): Promise<BookingItem> {
  await wait(350);
  const target = bookings.find((item) => item.id === id);
  if (!target) {
    throw new Error("Appointment not found.");
  }
  target.status = status;
  if (status === "completed" && target.paymentStatus === "deposit_paid") {
    target.paymentStatus = "paid";
  }
  return target;
}
