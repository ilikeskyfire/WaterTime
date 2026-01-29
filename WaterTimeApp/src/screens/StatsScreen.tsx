import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { useWaterStore, WaterLog } from '../store/waterStore';
import { useUserStore } from '../store/userStore';
import { useIsFocused } from '@react-navigation/native';

export const StatsScreen = () => {
  const isFocused = useIsFocused();
  const { getTodayLogs, deleteLog, getWeeklyStats } = useWaterStore();
  const { dailyGoal } = useUserStore();
  const [logs, setLogs] = useState<WaterLog[]>([]);
  const [weeklyStats, setWeeklyStats] = useState<{ day: string; amount: number; dateStr: string }[]>([]);

  useEffect(() => {
    if (isFocused) {
      setLogs(getTodayLogs().reverse()); // Show newest first
      setWeeklyStats(getWeeklyStats());
    }
  }, [isFocused, getTodayLogs, getWeeklyStats]);

  const handleDelete = (id: string) => {
      deleteLog(id);
      setLogs(getTodayLogs().reverse());
      setWeeklyStats(getWeeklyStats());
  };

  const formatTime = (timestamp: number) => {
      const date = new Date(timestamp);
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const getIcon = (type: WaterLog['type']) => {
      switch(type) {
          case 'water': return '🥛';
          case 'coffee': return '☕';
          case 'drink': return '🥤';
          default: return '💧';
      }
  };

  const getLabel = (type: WaterLog['type']) => {
      switch(type) {
          case 'water': return '水';
          case 'coffee': return '咖啡';
          case 'drink': return '饮料';
          default: return '水';
      }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>今日统计</Text>
      
      {/* Chart Placeholder (Real Data) */}
      <View style={styles.chartCard}>
          <View style={styles.chartBarContainer}>
             {weeklyStats.map((item, index) => {
                 // 计算高度百分比，最大100%，最小5%
                 let heightPercent = (item.amount / dailyGoal) * 100;
                 if (heightPercent > 100) heightPercent = 100;
                 if (heightPercent < 5 && item.amount > 0) heightPercent = 5;
                 
                 return (
                     <View key={index} style={styles.chartCol}>
                         <View style={styles.barWrapper}>
                            {/* 目标线 */}
                            <View style={styles.goalLine} />
                            <View style={[
                                styles.chartBar, 
                                { 
                                    height: `${heightPercent}%`,
                                    backgroundColor: item.amount >= dailyGoal ? '#00C6FF' : '#E0E0E0' 
                                }
                            ]} />
                         </View>
                         <Text style={styles.chartLabel}>{item.day}</Text>
                         <Text style={styles.chartValue}>{item.amount > 0 ? Math.round(item.amount/100)/10 + 'k' : ''}</Text>
                     </View>
                 );
             })}
          </View>
          <Text style={styles.chartTitle}>本周趋势 (基于真实记录)</Text>
      </View>

      <Text style={styles.sectionTitle}>今日记录</Text>
      
      {logs.length === 0 ? (
          <View style={styles.emptyState}>
              <Text style={styles.emptyText}>今天还没有喝水哦，快去记录吧！</Text>
          </View>
      ) : (
          <FlatList
            data={logs}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
                <View style={styles.logItem}>
                    <View style={styles.logLeft}>
                        <Text style={styles.logIcon}>{getIcon(item.type)}</Text>
                        <View>
                            <Text style={styles.logType}>{getLabel(item.type)}</Text>
                            <Text style={styles.logTime}>{formatTime(item.timestamp)}</Text>
                        </View>
                    </View>
                    <View style={styles.logRight}>
                        <Text style={styles.logAmount}>{item.amount} ml</Text>
                        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                            <Text style={styles.deleteText}>×</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
          />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#F0F4F8',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 20,
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  chartBarContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      height: 120,
      marginBottom: 10,
  },
  chartCol: {
      alignItems: 'center',
      width: 30, // 增加点击区域
  },
  barWrapper: {
      height: 100, // 柱子最大高度
      width: 12,
      justifyContent: 'flex-end',
      backgroundColor: '#F7FAFC', // 轨道背景色
      borderRadius: 6,
  },
  chartBar: {
      width: '100%',
      backgroundColor: '#0072FF',
      borderRadius: 6,
  },
  goalLine: {
      position: 'absolute',
      top: 0,
      width: '100%',
      height: 1,
      backgroundColor: '#CBD5E0',
      opacity: 0.5,
      zIndex: -1,
  },
  chartLabel: {
      marginTop: 8,
      fontSize: 12,
      color: '#718096',
  },
  chartValue: {
      fontSize: 10,
      color: '#A0AEC0',
      marginTop: 2,
  },
  chartTitle: {
      textAlign: 'center',
      fontSize: 12,
      color: '#A0AEC0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 15,
  },
  listContainer: {
      paddingBottom: 20,
  },
  logItem: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.03,
      shadowRadius: 4,
      elevation: 1,
  },
  logLeft: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  logIcon: {
      fontSize: 24,
      marginRight: 16,
  },
  logType: {
      fontSize: 16,
      fontWeight: '600',
      color: '#1A202C',
  },
  logTime: {
      fontSize: 12,
      color: '#718096',
      marginTop: 2,
  },
  logRight: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  logAmount: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#0072FF',
      marginRight: 12,
  },
  deleteBtn: {
      padding: 4,
  },
  deleteText: {
      fontSize: 20,
      color: '#CBD5E0',
      fontWeight: 'bold',
  },
  emptyState: {
      alignItems: 'center',
      marginTop: 40,
  },
  emptyText: {
      color: '#A0AEC0',
      fontSize: 14,
  }
});
