# 功能文档：本地数据存储 (Local Data Storage)

## 1. 功能概述
本应用采用“离线优先”策略，所有用户数据（个人配置、喝水记录）均存储在本地设备上，不依赖任何云端服务器。这确保了用户隐私安全以及在无网络环境下的可用性。

## 2. 技术实现

### 2.1 核心库
*   **AsyncStorage**: `@react-native-async-storage/async-storage`
    *   选用理由：React Native 官方推荐的持久化存储方案，兼容性好，虽然是异步操作，但配合 Zustand 中间件使用非常流畅。
*   **Zustand**: `zustand` + `persist` 中间件
    *   选用理由：极简的状态管理库，`persist` 中间件可以自动将 Store 中的状态同步保存到 AsyncStorage。

### 2.2 数据结构设计

#### UserStore (用户配置)
存储用户的个人信息和偏好设置。
```typescript
interface UserProfile {
  weight: number;      // 体重 (kg)
  height: number;      // 身高 (cm)
  healthCondition: 'none' | 'kidney_stones' | 'gout' | 'high_lipids'; // 健康状况
  wakeTime: string;    // 起床时间 "HH:mm"
  bedTime: string;     // 睡觉时间 "HH:mm"
  reminderInterval: number; // 提醒间隔 (0=智能, >0=固定分钟)
  dailyGoal: number;   // 每日目标 (ml)
  isOnboarded: boolean; // 是否完成引导
}
```

#### WaterStore (喝水记录)
存储用户的每日饮水数据。
```typescript
interface WaterLog {
  id: string;          // UUID
  amount: number;      // 饮水量 (ml)
  timestamp: number;   // 时间戳
  type: 'water' | 'coffee' | 'drink'; // 饮料类型
}

interface WaterState {
  todayAmount: number; // 今日总量 (加速读取)
  logs: WaterLog[];    // 详细记录列表
  lastResetDate: string; // 上次重置日期 (YYYY-MM-DD)，用于判断跨天
}
```

## 3. 关键逻辑

### 3.1 自动持久化
通过 Zustand 的 `persist` 中间件，我们无需手动调用 `setItem` 或 `getItem`。只要修改 Store 中的状态（例如 `addLog`），Zustand 会自动将其序列化为 JSON 字符串并写入 AsyncStorage。

### 3.2 跨天重置
在 `WaterStore` 中实现了 `checkAndReset` 逻辑：
每次启动 App 或添加记录时，会检查 `lastResetDate` 是否为今天。如果不是，则自动清空 `todayAmount` 和 `logs`，并将 `lastResetDate` 更新为今天。

## 4. 常见问题与解决方案 (Troubleshooting)

### 🔴 问题 1：MMKV 初始化崩溃
*   **现象**: 最初使用 `react-native-mmkv` 时，App 启动即红屏报错 `Cannot read property 'prototype' of undefined`。
*   **原因**: MMKV 依赖 JSI (JavaScript Interface)，在某些 RN 版本或调试环境下可能存在绑定失败的问题，且配置相对复杂（涉及 NDK）。
*   **解决方案**: **降级为 AsyncStorage**。虽然读写速度不如 MMKV，但对于本应用的数据量级（仅几 KB 配置），性能差异可忽略不计，且稳定性大大提高。

### 🔴 问题 2：数据未持久化
*   **现象**: 重启 App 后数据丢失。
*   **原因**: Zustand 的 `persist` 配置中，`storage` 默认为 `localStorage` (Web 环境)，在 RN 中需要显式指定为 AsyncStorage。
*   **解决方案**:
    ```typescript
    import { createJSONStorage } from 'zustand/middleware';
    import AsyncStorage from '@react-native-async-storage/async-storage';

    // ... persist 配置
    storage: createJSONStorage(() => AsyncStorage),
    ```

### 🔴 问题 3：异步加载延迟
*   **现象**: App 启动瞬间，数据可能显示为默认值，随后才跳变为真实数据。
*   **原因**: AsyncStorage 是异步读取，React 组件渲染时数据可能还未从磁盘读出。
*   **解决方案**: 虽然 Zustand 处理得较好，但在对数据敏感的页面（如 Stats），我们在 `useEffect` 中确保数据加载完成后再执行重绘逻辑。
