import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import notifee, { AndroidCategory, AndroidImportance, AndroidVisibility } from '@notifee/react-native';
import { useUserStore } from '../store/userStore';
import { useWaterStore } from '../store/waterStore';
import { notificationManager } from '../utils/NotificationManager';
import { WaterIcon, CoffeeIcon, DrinkIcon, BellIcon } from '../components/Icons';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const HomeScreen = () => {
  const { dailyGoal, wakeTime, bedTime } = useUserStore();
  const { todayAmount, addLog } = useWaterStore();
  
  // 动画值
  const progressAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // 计算百分比 (0-1)
  const percentage = Math.min(todayAmount / dailyGoal, 1);
  const percentageText = Math.round((todayAmount / dailyGoal) * 100);

  // 环形进度条参数
  const size = 260;
  const strokeWidth = 30; // 稍微加粗一点
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: percentage,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [percentage]);

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const handleAddWater = (amount: number, type: 'water' | 'coffee' | 'drink') => {
    // 点击动画
    Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.05, duration: 100, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    addLog(amount, type);
  };

  // 简单的下次提醒计算 (模拟)
  const getNextReminder = () => {
     // 这里应该实现更复杂的逻辑，现在先暂时返回一个固定值或基于当前时间推算
     const now = new Date();
     const nextHour = now.getHours() + 1;
     return `${nextHour.toString().padStart(2, '0')}:00`;
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        
        {/* Header */}
        <View style={styles.header}>
            <Text style={styles.greeting}>Hi, 早上好</Text>
            <Text style={styles.title}>今日目标完成度</Text>
        </View>

        {/* Progress Ring */}
        <View style={styles.progressContainer}>
             <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Svg width={size} height={size}>
                    <Defs>
                        <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                            <Stop offset="0" stopColor="#00C6FF" />
                            <Stop offset="1" stopColor="#0072FF" />
                        </LinearGradient>
                    </Defs>
                    {/* Background Circle */}
                    <Circle
                        stroke="#F0F4F8"
                        fill="none"
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        strokeWidth={strokeWidth}
                    />
                    {/* Progress Circle */}
                    <AnimatedCircle
                        stroke="url(#grad)"
                        fill="none"
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        rotation="-90"
                        origin={`${size / 2}, ${size / 2}`}
                    />
                </Svg>
                <View style={styles.ringContent}>
                    <Text style={styles.percentage}>{percentageText}<Text style={styles.percentSymbol}>%</Text></Text>
                    <Text style={styles.amountText}>{todayAmount} / {dailyGoal} ml</Text>
                </View>
            </Animated.View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>快速记录</Text>
        <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => handleAddWater(200, 'water')}>
                <View style={styles.iconWrapper}><WaterIcon /></View>
                <Text style={styles.actionLabel}>200ml</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => handleAddWater(350, 'coffee')}>
                <View style={styles.iconWrapper}><CoffeeIcon /></View>
                <Text style={styles.actionLabel}>350ml</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => handleAddWater(500, 'drink')}>
                <View style={styles.iconWrapper}><DrinkIcon /></View>
                <Text style={styles.actionLabel}>500ml</Text>
            </TouchableOpacity>
        </View>

        {/* Next Reminder Card */}
        <View style={styles.card}>
            <View>
                <Text style={styles.cardTitle}>下次提醒</Text>
                <Text style={styles.cardTime}>{getNextReminder()}</Text>
            </View>
            <View style={styles.bellWrapper}>
                <BellIcon />
            </View>
        </View>

      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#F0F4F8',
  },
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 60, // Status bar spacing
  },
  header: {
    marginBottom: 40,
  },
  greeting: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A202C', // 既然没有渐变文字库，先用纯色
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  ringContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#1A202C',
  },
  percentSymbol: {
    fontSize: 24,
  },
  amountText: {
    fontSize: 16,
    color: '#718096',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 20,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  actionBtn: {
    backgroundColor: '#FFFFFF',
    width: '30%',
    height: 100,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    // Shadow
    shadowColor: '#959DA5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  iconWrapper: {
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A202C',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A202C',
    marginBottom: 4,
  },
  cardTime: {
    fontSize: 13,
    color: '#718096',
  },
  bellWrapper: {
    width: 46,
    height: 46,
    backgroundColor: '#FFF3E0',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
