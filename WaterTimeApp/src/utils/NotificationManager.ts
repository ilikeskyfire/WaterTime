import notifee, { 
    AndroidImportance, 
    TriggerType, 
    RepeatFrequency, 
    TimestampTrigger,
    AndroidCategory,
    AndroidVisibility
} from '@notifee/react-native';
import { useUserStore } from '../store/userStore';

class NotificationManager {
  
  // 1. 初始化通知通道 (Android 必须)
  async init() {
    await notifee.requestPermission();

    // 创建高优先级通道 (类似闹钟)
    await notifee.createChannel({
      id: 'water-reminder',
      name: '喝水闹钟',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
      vibrationPattern: [300, 500], // 震动模式：静止300ms，震动500ms
      lights: true,
      visibility: AndroidVisibility.PUBLIC,
    });
  }

  // 2. 调度一天的提醒
  async scheduleReminders() {
    // 先取消所有旧提醒
    await notifee.cancelAllNotifications();

    const { wakeTime, bedTime, dailyGoal, reminderInterval } = useUserStore.getState();
    
    // 解析时间 (HH:mm)
    const [wakeH, wakeM] = wakeTime.split(':').map(Number);
    const [bedH, bedM] = bedTime.split(':').map(Number);

    const now = new Date();
    let startTime = new Date();
    startTime.setHours(wakeH, wakeM, 0, 0);

    let endTime = new Date();
    endTime.setHours(bedH, bedM, 0, 0);

    // 如果睡觉时间小于起床时间，说明跨天了 (暂简化处理，只排当天的)
    if (endTime < startTime) {
        endTime.setDate(endTime.getDate() + 1);
    }

    // 计算总时长 (分钟)
    const totalMinutes = (endTime.getTime() - startTime.getTime()) / 1000 / 60;
    
    let intervalMinutes: number;
    let count: number;

    if (reminderInterval && reminderInterval > 0) {
        // 固定间隔模式
        intervalMinutes = reminderInterval;
        count = Math.floor(totalMinutes / intervalMinutes);
    } else {
        // 智能模式 (默认)
        // 假设每次喝 250ml
        const cups = Math.ceil(dailyGoal / 250);
        intervalMinutes = totalMinutes / cups;
        count = cups;
    }

    let scheduledCount = 0;

    // 调度每一次提醒
    for (let i = 1; i <= count; i++) {
        let triggerDate = new Date(startTime.getTime() + i * intervalMinutes * 60 * 1000);
        
        // 关键修复：如果计算出的时间已经过了，就排到明天的这个时间
        // 这样用户在下午打开App时，虽然错过了早上的提醒，但明早会正常响
        if (triggerDate <= now) {
            triggerDate.setDate(triggerDate.getDate() + 1);
        }

        // 创建触发器
        const trigger: TimestampTrigger = {
            type: TriggerType.TIMESTAMP,
            timestamp: triggerDate.getTime(),
            repeatFrequency: RepeatFrequency.DAILY, // 每天重复
            alarmManager: true, // 允许在休眠时唤醒 (Android)
        };

        await notifee.createTriggerNotification(
            {
                id: `reminder-${i}`,
                title: '⏰ 该喝水啦！',
                body: `已经 ${triggerDate.getHours().toString().padStart(2,'0')}:${triggerDate.getMinutes().toString().padStart(2,'0')} 了，补充点水分吧~`,
                android: {
                    channelId: 'water-reminder',
                    category: AndroidCategory.ALARM, // 设置为闹钟分类
                    importance: AndroidImportance.HIGH,
                    visibility: AndroidVisibility.PUBLIC,
                    pressAction: {
                        id: 'default',
                    },
                    // 持续响铃设置 (可选，根据需求)
                    // ongoing: true, 
                    // loopSound: true,
                    actions: [
                        {
                            title: '喝一杯 (200ml)',
                            pressAction: { id: 'drink-200' },
                        },
                    ],
                },
            },
            trigger,
        );
        scheduledCount++;
    }
    
    console.log(`Scheduled ${scheduledCount} reminders (Daily Loop).`);
  }

  // 3. 取消所有
  async cancelAll() {
      await notifee.cancelAllNotifications();
  }
}

export const notificationManager = new NotificationManager();
