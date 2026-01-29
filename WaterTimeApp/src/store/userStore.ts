import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';

// 1. 封装适配 Zustand 的存储接口 (AsyncStorage 是异步的，但 Zustand persist 支持异步)
const zustandStorage: StateStorage = {
  setItem: async (name, value) => {
    return await AsyncStorage.setItem(name, value);
  },
  getItem: async (name) => {
    const value = await AsyncStorage.getItem(name);
    return value ?? null;
  },
  removeItem: async (name) => {
    return await AsyncStorage.removeItem(name);
  },
};

// 2. 定义用户配置接口
interface UserProfile {
  weight: number;      // kg
  height: number;      // cm
  healthCondition: 'none' | 'kidney_stones' | 'gout' | 'high_lipids';
  wakeTime: string;    // "HH:mm"
  bedTime: string;     // "HH:mm"
  reminderInterval: number;
  dailyGoal: number;   // ml
  isOnboarded: boolean;
}

interface UserStore extends UserProfile {
  setProfile: (profile: Partial<UserProfile>) => void;
  calculateGoal: () => void;
  completeOnboarding: () => void;
}

// 3. 创建 Store
export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      weight: 65,
      height: 175,
      healthCondition: 'none',
      wakeTime: '08:00',
      bedTime: '23:00',
      reminderInterval: 0,
      dailyGoal: 2000,
      isOnboarded: false,

      setProfile: (profile) => set((state) => ({ ...state, ...profile })),

      calculateGoal: () => {
        const { weight, healthCondition } = get();
        
        // 基础公式: 体重 * 35
        let goal = weight * 35;

        // 健康状况修正
        if (healthCondition === 'kidney_stones' || healthCondition === 'gout') {
            // 肾结石/痛风: 至少 3000ml
            goal = Math.max(goal, 3000);
        } else if (healthCondition === 'high_lipids') {
            // 高血脂: 增加 10%
            goal = goal * 1.1;
        }

        // 取整到 50ml
        goal = Math.ceil(goal / 50) * 50;

        set({ dailyGoal: goal });
      },

      completeOnboarding: () => set({ isOnboarded: true }),
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
