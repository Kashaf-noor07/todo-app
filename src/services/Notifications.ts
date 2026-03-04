import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

class NotificationService {
  
  async requestPermission(): Promise<boolean> {
    if (!Device.isDevice) {
      return __DEV__ ? true : false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('task-reminders', {
        name: 'Task Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        enableVibrate: true,
      });
    }

    return true;
  }

  async scheduleTaskReminder(taskId: string, title: string, reminderDate: Date): Promise<string | null> {
    try {
      if (reminderDate.getTime() < Date.now()) {
        return null;
      }

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Task Reminder',
          body: `"${title}" is due now!`,
          data: { taskId, type: 'reminder' },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          channelId: 'task-reminders',
          date: reminderDate,
          type: Notifications.SchedulableTriggerInputTypes.DATE
        }
      });

      return identifier;
    } catch (error) {
      return null;
    }
  }

  async cancelTaskReminder(notificationId: string) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      //
    }
  }

  async getExpoPushToken(): Promise<string | null> {
    try {
      if (!Device.isDevice) {
        return null;
      }

      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      
      if (!projectId) {
        return null;
      }

      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      return tokenData?.data || null;
    } catch (error) {
      return null;
    }
  }

  async sendLocalNotification(title: string, body: string) {
    await Notifications.scheduleNotificationAsync({
      content: { 
        title, 
        body,
        sound: 'default',
      }, 
      trigger: null,
    });
  }

  async registerForPushNotifications(): Promise<string | null> {
    const granted = await this.requestPermission();
    if (!granted) {
      return null;
    }

    const token = await this.getExpoPushToken();
    return token;
  }
}

export default new NotificationService();