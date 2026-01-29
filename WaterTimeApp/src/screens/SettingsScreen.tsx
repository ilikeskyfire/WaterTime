import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useUserStore } from '../store/userStore';
import { useWaterStore } from '../store/waterStore';
import { notificationManager } from '../utils/NotificationManager';
import { useNavigation } from '@react-navigation/native';

export const SettingsScreen = () => {
  const navigation = useNavigation<any>();
  const { 
    weight, height, dailyGoal, isOnboarded, wakeTime, bedTime, reminderInterval,
    setProfile, calculateGoal, completeOnboarding 
  } = useUserStore();
  const { resetToday } = useWaterStore();

  const [isReminderEnabled, setIsReminderEnabled] = useState(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isVibrationEnabled, setIsVibrationEnabled] = useState(true);
  
  // 时间选择器状态
  const [showWakePicker, setShowWakePicker] = useState(false);
  const [showBedPicker, setShowBedPicker] = useState(false);

  // 监听设置变化，重新调度提醒
  useEffect(() => {
    if (isOnboarded) {
        notificationManager.scheduleReminders();
    }
  }, [wakeTime, bedTime, reminderInterval, dailyGoal, isOnboarded]);

  const onTimeChange = (type: 'wake' | 'bed', event: any, date?: Date) => {
    if (type === 'wake') setShowWakePicker(false);
    else setShowBedPicker(false);

    if (event.type === 'set' && date) {
        const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        if (type === 'wake') setProfile({ wakeTime: timeStr });
        else setProfile({ bedTime: timeStr });
    }
  };

  const parseTime = (str: string) => {
    const [h, m] = str.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  };

  // 编辑状态
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(dailyGoal.toString());

  const handleResetData = () => {
    Alert.alert(
      "重置所有数据",
      "确定要清空今日记录并重新开始引导流程吗？",
      [
        { text: "取消", style: "cancel" },
        { 
          text: "确定重置", 
          style: "destructive",
          onPress: () => {
            resetToday();
            // 重置用户状态为未引导
            useUserStore.setState({ isOnboarded: false });
            // 跳转回引导页
            navigation.replace('Onboarding');
          }
        }
      ]
    );
  };

  const saveGoal = () => {
      const newGoal = parseInt(tempGoal);
      if (newGoal > 0) {
          setProfile({ dailyGoal: newGoal });
      }
      setIsEditingGoal(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={styles.headerTitle}>设置</Text>

        {/* 个人目标 */}
        <Text style={styles.sectionTitle}>个人目标</Text>
        <View style={styles.card}>
            <View style={styles.row}>
                <Text style={styles.label}>每日目标</Text>
                {isEditingGoal ? (
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        <TextInput 
                            value={tempGoal}
                            onChangeText={setTempGoal}
                            keyboardType="numeric"
                            style={styles.input}
                            autoFocus
                            onBlur={saveGoal}
                        />
                        <Text style={styles.unit}>ml</Text>
                    </View>
                ) : (
                    <TouchableOpacity onPress={() => { setTempGoal(dailyGoal.toString()); setIsEditingGoal(true); }}>
                        <Text style={styles.valueHighlight}>{dailyGoal} ml <Text style={styles.editIcon}>✎</Text></Text>
                    </TouchableOpacity>
                )}
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
                <Text style={styles.label}>当前体重</Text>
                <Text style={styles.value}>{weight} kg</Text>
            </View>
        </View>

        {/* 作息时间 */}
        <Text style={styles.sectionTitle}>作息时间</Text>
        <View style={styles.card}>
            <TouchableOpacity style={styles.row} onPress={() => setShowWakePicker(true)}>
                <Text style={styles.label}>起床时间</Text>
                <Text style={styles.valueHighlight}>{wakeTime} <Text style={styles.editIcon}>✎</Text></Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.row} onPress={() => setShowBedPicker(true)}>
                <Text style={styles.label}>睡觉时间</Text>
                <Text style={styles.valueHighlight}>{bedTime} <Text style={styles.editIcon}>✎</Text></Text>
            </TouchableOpacity>
        </View>

        {showWakePicker && (
            <DateTimePicker
                value={parseTime(wakeTime)}
                mode="time"
                is24Hour={true}
                display="default"
                onChange={(e, d) => onTimeChange('wake', e, d)}
            />
        )}
        {showBedPicker && (
            <DateTimePicker
                value={parseTime(bedTime)}
                mode="time"
                is24Hour={true}
                display="default"
                onChange={(e, d) => onTimeChange('bed', e, d)}
            />
        )}

        {/* 提醒设置 */}
        <Text style={styles.sectionTitle}>提醒设置</Text>
        <View style={styles.card}>
            <View style={styles.row}>
                <Text style={styles.label}>开启智能提醒</Text>
                <Switch 
                    value={isReminderEnabled} 
                    onValueChange={setIsReminderEnabled}
                    trackColor={{ false: "#E2E8F0", true: "#0072FF" }}
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
                <Text style={styles.label}>提醒间隔</Text>
                <View style={{ width: 140, height: 50, justifyContent: 'center' }}>
                    <Picker
                        selectedValue={reminderInterval}
                        onValueChange={(itemValue) => setProfile({ reminderInterval: itemValue })}
                        mode="dropdown"
                    >
                        <Picker.Item label="智能计算" value={0} />
                        <Picker.Item label="30 分钟" value={30} />
                        <Picker.Item label="45 分钟" value={45} />
                        <Picker.Item label="1 小时" value={60} />
                        <Picker.Item label="1.5 小时" value={90} />
                        <Picker.Item label="2 小时" value={120} />
                    </Picker>
                </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
                <Text style={styles.label}>声音</Text>
                <Switch 
                    value={isSoundEnabled} 
                    onValueChange={setIsSoundEnabled}
                    trackColor={{ false: "#E2E8F0", true: "#0072FF" }}
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
                <Text style={styles.label}>震动</Text>
                <Switch 
                    value={isVibrationEnabled} 
                    onValueChange={setIsVibrationEnabled}
                    trackColor={{ false: "#E2E8F0", true: "#0072FF" }}
                />
            </View>
        </View>

        {/* 其他 */}
        <Text style={styles.sectionTitle}>其他</Text>
        <View style={styles.card}>
            <View style={styles.row}>
                <Text style={styles.label}>单位</Text>
                <Text style={[styles.value, { color: '#0072FF', fontWeight: '600' }]}>ml (毫升)</Text>
            </View>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.row} onPress={handleResetData}>
                <Text style={styles.label}>重置数据</Text>
                <Text style={[styles.value, { color: '#FC8181' }]}>重置</Text>
            </TouchableOpacity>
        </View>

        <Text style={styles.version}>WaterTime v1.0.0</Text>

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
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 14,
    color: '#718096',
    fontWeight: '600',
    marginBottom: 10,
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 20,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F4F8',
  },
  label: {
    fontSize: 16,
    color: '#1A202C',
  },
  value: {
    fontSize: 16,
    color: '#718096',
  },
  valueHighlight: {
    fontSize: 16,
    color: '#0072FF',
    fontWeight: '600',
  },
  editIcon: {
    fontSize: 14,
  },
  input: {
      borderBottomWidth: 1,
      borderBottomColor: '#0072FF',
      paddingVertical: 0,
      paddingHorizontal: 5,
      fontSize: 16,
      color: '#0072FF',
      fontWeight: '600',
      minWidth: 50,
      textAlign: 'right',
  },
  unit: {
      marginLeft: 5,
      color: '#0072FF',
      fontWeight: '600',
  },
  version: {
      textAlign: 'center',
      color: '#CBD5E0',
      fontSize: 12,
      marginTop: 20,
  }
});
