import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure how notifications are displayed
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.log('Failed to get push notification permission');
    return false;
  }
  
  // Android specific channel setup
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('task-reminders', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default', // Will be overridden per notification
      enableVibrate: true,
      enableLights: true,
      lightColor: '#6366f1',
    });
  }
  
  return true;
}

/**
 * Parse time string (HH:MM) and create Date object for today
 */
function parseTimeToDate(timeString: string): Date {
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  
  // If time has passed today, schedule for tomorrow
  if (date.getTime() < Date.now()) {
    date.setDate(date.getDate() + 1);
  }
  
  return date;
}

/**
 * Schedule notification for start time
 */
export async function scheduleStartNotification(
  taskId: number,
  taskName: string,
  startTime: string,
  soundId: string = 'default',
  volume: number = 1.0
): Promise<string | null> {
  try {
    const [hours, minutes] = startTime.split(':').map(Number);
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Waktunya Mulai!',
        body: `${taskName} - ${startTime}`,
        sound: true, // Always use system default sound for compatibility
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { taskId, type: 'start', soundId, volume },
        vibrate: [0, 250, 250, 250],
      },
      trigger: {
        channelId: 'task-reminders',
        hour: hours,
        minute: minutes,
        repeats: true, // Daily repeat
      },
    });
    
    console.log(`Scheduled start notification: ${notificationId} for ${startTime} (${hours}:${minutes})`);
    return notificationId;
  } catch (error) {
    console.error('Error scheduling start notification:', error);
    return null;
  }
}

/**
 * Schedule notification for end time
 */
export async function scheduleEndNotification(
  taskId: number,
  taskName: string,
  endTime: string,
  soundId: string = 'default',
  volume: number = 1.0
): Promise<string | null> {
  try {
    const [hours, minutes] = endTime.split(':').map(Number);
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Waktunya Selesai!',
        body: `${taskName} - ${endTime}`,
        sound: true, // Always use system default sound for compatibility
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { taskId, type: 'end', soundId, volume },
        vibrate: [0, 250, 250, 250],
      },
      trigger: {
        channelId: 'task-reminders',
        hour: hours,
        minute: minutes,
        repeats: true, // Daily repeat
      },
    });
    
    console.log(`Scheduled end notification: ${notificationId} for ${endTime} (${hours}:${minutes})`);
    return notificationId;
  } catch (error) {
    console.error('Error scheduling end notification:', error);
    return null;
  }
}

/**
 * Cancel a scheduled notification
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log(`Cancelled notification: ${notificationId}`);
  } catch (error) {
    console.error('Error cancelling notification:', error);
  }
}

/**
 * Cancel all notifications for a task
 */
export async function cancelTaskNotifications(
  startNotificationId?: string | null,
  endNotificationId?: string | null
): Promise<void> {
  if (startNotificationId) {
    await cancelNotification(startNotificationId);
  }
  if (endNotificationId) {
    await cancelNotification(endNotificationId);
  }
}

/**
 * Get all scheduled notifications (for debugging)
 */
export async function getAllScheduledNotifications() {
  const notifications = await Notifications.getAllScheduledNotificationsAsync();
  console.log('Scheduled notifications:', notifications);
  return notifications;
}

/**
 * Test immediate notification with sound (untuk testing di Expo Go)
 * Immediate notifications lebih reliable di Expo Go
 */
export async function testImmediateNotification(
  taskName: string,
  message: string
): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔔 Test Alarm',
        body: `${taskName}: ${message}`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
        vibrate: [0, 250, 250, 250],
      },
      trigger: null, // Immediate notification
    });
    console.log('Immediate test notification sent');
  } catch (error) {
    console.error('Error sending test notification:', error);
  }
}

/**
 * Present notification immediately (more reliable in Expo Go)
 */
export async function presentNotificationNow(
  title: string,
  body: string
): Promise<void> {
  try {
    await Notifications.presentNotificationAsync({
      title,
      body,
      sound: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
      vibrate: [0, 250, 250, 250],
    });
    console.log('Notification presented');
  } catch (error) {
    console.error('Error presenting notification:', error);
  }
}
