import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateStorage } from 'zustand/middleware';

// 适配 AsyncStorage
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

export interface WaterLog {
  id: string;
  timestamp: number;
  amount: number; // ml
  type: 'water' | 'coffee' | 'drink';
}

interface WaterStore {
  logs: WaterLog[];
  todayAmount: number;
  
  addLog: (amount: number, type: WaterLog['type']) => void;
  deleteLog: (id: string) => void;
  getTodayLogs: () => WaterLog[];
  resetToday: () => void;
}

export const useWaterStore = create<WaterStore>()(
  persist(
    (set, get) => ({
      logs: [],
      todayAmount: 0,

      addLog: (amount, type) => {
        const newLog: WaterLog = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          amount,
          type,
        };
        
        set((state) => {
          // 简单的判断是否是今天（实际项目中可能需要更严谨的时区处理）
          const now = new Date();
          const lastLog = state.logs.length > 0 ? new Date(state.logs[state.logs.length - 1].timestamp) : null;
          
          let newTodayAmount = state.todayAmount;
          
          // 如果上一条记录不是今天的，重置今日水量 (简单的跨天逻辑)
          if (lastLog && (lastLog.getDate() !== now.getDate() || lastLog.getMonth() !== now.getMonth())) {
             newTodayAmount = amount;
          } else {
             newTodayAmount += amount;
          }

          return {
            logs: [...state.logs, newLog],
            todayAmount: newTodayAmount,
          };
        });
      },

      deleteLog: (id) => {
        set((state) => {
            const logToDelete = state.logs.find(l => l.id === id);
            if (!logToDelete) return state;
            
            // 只有当删除的是今天的记录时，才扣减今日水量
            const logDate = new Date(logToDelete.timestamp);
            const now = new Date();
            let newTodayAmount = state.todayAmount;

            if (logDate.getDate() === now.getDate() && logDate.getMonth() === now.getMonth()) {
                newTodayAmount = Math.max(0, state.todayAmount - logToDelete.amount);
            }

            return {
                logs: state.logs.filter(l => l.id !== id),
                todayAmount: newTodayAmount
            };
        });
      },

      getTodayLogs: () => {
        const { logs } = get();
        const now = new Date();
        return logs.filter(log => {
            const logDate = new Date(log.timestamp);
            return logDate.getDate() === now.getDate() && 
                   logDate.getMonth() === now.getMonth() && 
                   logDate.getFullYear() === now.getFullYear();
        });
      },

      getWeeklyStats: () => {
          const { logs } = get();
          const stats = [];
          const now = new Date();
          
          // 获取过去7天（包括今天）
          for (let i = 6; i >= 0; i--) {
              const d = new Date(now);
              d.setDate(now.getDate() - i);
              const dayStr = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
              
              // 筛选当天的日志
              const dayLogs = logs.filter(log => {
                  const logDate = new Date(log.timestamp);
                  return logDate.getDate() === d.getDate() && 
                         logDate.getMonth() === d.getMonth() && 
                         logDate.getFullYear() === d.getFullYear();
              });

              // 计算总量
              const amount = dayLogs.reduce((sum, log) => sum + log.amount, 0);
              
              stats.push({
                  day: dayStr,
                  amount: amount,
                  dateStr: `${d.getMonth()+1}/${d.getDate()}`
              });
          }
          return stats;
      },

      resetToday: () => set({ todayAmount: 0 }),
    }),
    {
      name: 'water-log-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
