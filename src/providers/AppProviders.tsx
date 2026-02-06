import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PropsWithChildren, useEffect, useRef, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ensureNotificationPermissions, scheduleReminderJob } from "../services/notifications/scheduler";
import { useAuthStore } from "../state/auth-store";
import { useBookFlowStore } from "../state/bookflow-store";

function SessionBootstrap({ children }: PropsWithChildren) {
  const bootstrapSession = useAuthStore((state) => state.bootstrapSession);
  const token = useAuthStore((state) => state.token);
  const reminders = useBookFlowStore((state) => state.reminders);
  const listPendingReminderJobs = useBookFlowStore((state) => state.listPendingReminderJobs);
  const markReminderScheduled = useBookFlowStore((state) => state.markReminderScheduled);
  const schedulingInFlight = useRef(false);

  useEffect(() => {
    bootstrapSession().catch(() => {
      // Leave app usable even if local session hydration fails.
    });
  }, [bootstrapSession]);

  useEffect(() => {
    if (!token || schedulingInFlight.current) {
      return;
    }

    const pendingReminderJobs = listPendingReminderJobs();
    if (pendingReminderJobs.length === 0) {
      return;
    }

    schedulingInFlight.current = true;
    ensureNotificationPermissions()
      .then(async () => {
        for (const job of pendingReminderJobs) {
          const result = await scheduleReminderJob(job);
          markReminderScheduled(job.id, result.providerId);
        }
      })
      .catch(() => {
        for (const job of pendingReminderJobs) {
          markReminderScheduled(job.id);
        }
      })
      .finally(() => {
        schedulingInFlight.current = false;
      });
  }, [listPendingReminderJobs, markReminderScheduled, reminders, token]);

  return <>{children}</>;
}

export function AppProviders({ children }: PropsWithChildren) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
          },
        },
      }),
  );

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionBootstrap>{children}</SessionBootstrap>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
