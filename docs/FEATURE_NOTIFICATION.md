# 功能文档：智能通知系统 (Smart Notification System)

## 1. 功能概述
通知系统是本应用的核心。它负责根据用户的作息时间，智能调度全天的喝水提醒。我们使用了高优先级的“闹钟级”通知，确保即使在手机静音或锁屏状态下，用户也能收到震动提醒。

## 2. 技术实现

### 2.1 核心库
*   **@notifee/react-native**: 目前 React Native 生态中最强大的本地通知库。
    *   选用理由：支持 Android Channel 管理（设置重要性、震动模式）、支持定时触发器 (Trigger Notification)、支持 AlarmManager（精确闹钟）。

### 2.2 调度策略

#### 智能模式 (Smart Mode)
1.  读取用户的 `wakeTime` (起床) 和 `bedTime` (睡觉)。
2.  计算有效活动时长（例如 08:00 - 23:00 = 15小时）。
3.  根据每日目标水量（例如 2000ml）和单次饮水量（默认 250ml），计算需要喝多少次（8次）。
4.  将活动时长平均分配，得出提醒间隔（例如每 1.8 小时一次）。
5.  从起床时间开始，生成一系列时间戳，注册定时通知。

#### 固定间隔模式 (Fixed Interval Mode)
用户可手动选择每 30/45/60/90/120 分钟提醒一次。系统直接根据此间隔生成时间戳。

## 3. 关键逻辑

### 3.1 Android Channel 配置
为了实现“强提醒”，我们创建了一个 ID 为 `water-reminder` 的专用通道：
```typescript
await notifee.createChannel({
  id: 'water-reminder',
  name: '喝水闹钟',
  importance: AndroidImportance.HIGH, // 高优先级
  sound: 'default',
  vibration: true,
  vibrationPattern: [300, 500], // 震动模式：静止300ms，震动500ms
  visibility: AndroidVisibility.PUBLIC,
});
```

### 3.2 精确闹钟 (Exact Alarm)
Android 12+ 对精确闹钟有限制。我们在 `AndroidManifest.xml` 中申请了 `SCHEDULE_EXACT_ALARM` 权限，并在创建触发器时设置 `alarmManager: true`，以确保在省电模式下也能唤醒设备。

## 4. 常见问题与解决方案 (Troubleshooting)

### 🔴 问题 1：通知不震动
*   **现象**: 通知弹出了，但手机没有震动。
*   **原因**:
    1.  Android 通道创建后，配置是锁定的。如果第一次创建时没开震动，后续修改代码也没用。
    2.  缺少 `VIBRATE` 权限。
*   **解决方案**:
    1.  在 `AndroidManifest.xml` 添加 `<uses-permission android:name="android.permission.VIBRATE" />`。
    2.  **卸载重装 App**，强制系统重新注册通知通道，应用新的震动配置。

### 🔴 问题 2：没有提醒 (权限被拒)
*   **现象**: 设置了提醒，但时间到了没反应。
*   **原因**: Android 13+ 需要动态申请 `POST_NOTIFICATIONS` 权限。
*   **解决方案**: 在 `NotificationManager.init()` 方法中调用 `await notifee.requestPermission()`，并在 App 启动时触发。

### 🔴 问题 3：设置页修改时间后不生效
*   **现象**: 用户修改了起床时间，但提醒还是按旧时间响。
*   **原因**: 修改 Store 中的时间数据并不会自动更新已注册的系统通知。
*   **解决方案**: 在 `SettingsScreen` 的 `useEffect` 中监听时间变化，一旦变化，先调用 `cancelAllNotifications()` 取消旧闹钟，再调用 `scheduleReminders()` 重新计算并注册新闹钟。

### 🔴 问题 4：下午打开 App，早上的闹钟还没响
*   **现象**: 逻辑计算是从早上 8 点开始排，如果用户下午 2 点才打开 App，系统会尝试注册 8 点、10 点等“过去时间”的闹钟，导致立即弹出通知。
*   **解决方案**: 在调度循环中增加判断：`if (triggerDate <= now) triggerDate.setDate(triggerDate.getDate() + 1);`。即：如果计算出的时间已经过去了，就把它排到**明天**的同一时间。
