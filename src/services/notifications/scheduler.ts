import Constants from "expo-constants";
import { Platform } from "react-native";

import { ReminderJob } from "../../domain/types";

let initialized = false;

function isExpoGo(): boolean {
  const executionEnvironment = Constants.executionEnvironment;
  const appOwnership = Constants.appOwnership;
  return executionEnvironment === "storeClient" || appOwnership === "expo";
}

async function getNotificationsModule() {
  return import("expo-notifications");
}

export async function ensureNotificationPermissions(): Promise<void> {
  if (Platform.OS === "web" || isExpoGo()) {
    return;
  }

  const Notifications = await getNotificationsModule();

  if (!initialized) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    initialized = true;
  }

  const settings = await Notifications.getPermissionsAsync();
  if (settings.status !== "granted") {
    await Notifications.requestPermissionsAsync();
  }
}

export async function scheduleReminderJob(job: ReminderJob): Promise<{ providerId?: string }> {
  if (Platform.OS === "web" || isExpoGo()) {
    return {};
  }

  const Notifications = await getNotificationsModule();
  const triggerDate = new Date(job.scheduledFor);
  if (Number.isNaN(triggerDate.getTime())) {
    return {};
  }

  const providerId = await Notifications.scheduleNotificationAsync({
    content: {
      body: job.body,
      data: {
        appointmentId: job.appointmentId,
        deepLink: job.deepLink,
        kind: job.kind,
      },
      title: job.title,
    },
    trigger: {
      date: triggerDate,
      type: Notifications.SchedulableTriggerInputTypes.DATE,
    },
  });

  return { providerId };
}

export async function cancelScheduledReminder(providerId: string): Promise<void> {
  if (Platform.OS === "web" || isExpoGo()) {
    return;
  }

  const Notifications = await getNotificationsModule();
  await Notifications.cancelScheduledNotificationAsync(providerId);
}
