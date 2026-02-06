# BookFlow Mobile App UI Scaffold

React Native Expo (TypeScript) UI scaffold for a service booking product with Customer and Business modes.

## Stack

- React Native + Expo SDK 54
- TypeScript (strict)
- `expo-router` file-based routing
- React Query for async data loading
- Zustand for auth + mode state
- Mock async API in `src/mocks/api.ts`

## Route Map

- `app/mode.tsx` mode switch (stored locally)
- `app/auth/phone.tsx`
- `app/auth/otp.tsx`
- `app/customer/home` via `app/customer/(tabs)/home.tsx`
- `app/customer/business/[id].tsx`
- `app/customer/book/[serviceId].tsx`
- `app/customer/confirm.tsx`
- `app/customer/bookings` via `app/customer/(tabs)/bookings.tsx`
- `app/customer/booking/[id].tsx`
- `app/business/setup.tsx`
- `app/business/services` via `app/business/(tabs)/services.tsx`
- `app/business/staff.tsx`
- `app/business/calendar` via `app/business/(tabs)/calendar.tsx`
- `app/business/appointment/[id].tsx`

## Design System

- Theme: `src/theme/index.ts` (spacing, colors, typography)
- Reusable UI:
  - `Button`
  - `Input`
  - `Card`
  - `Chip`
  - `Avatar`
  - `Header`
  - `EmptyState`
  - `LoadingSkeleton`
  - `Screen`

## Commands

```bash
npm start
npm run typecheck
npm run test
```
