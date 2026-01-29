import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useUserStore } from '../store/userStore';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { notificationManager } from '../utils/NotificationManager';

export const OnboardingScreen = () => {
  const navigation = useNavigation<any>();
  const { setProfile, calculateGoal, completeOnboarding } = useUserStore();

  const [weight, setWeight] = useState('65');
  const [height, setHeight] = useState('175');
  const [healthCondition, setHealthCondition] = useState<'none' | 'kidney_stones' | 'gout' | 'high_lipids'>('none');
  
  const [wakeTime, setWakeTime] = useState(new Date(2024, 0, 1, 8, 0));
  const [bedTime, setBedTime] = useState(new Date(2024, 0, 1, 23, 0));
  
  const [showWakePicker, setShowWakePicker] = useState(false);
  const [showBedPicker, setShowBedPicker] = useState(false);

  const handleFinish = () => {
    // 1. 保存数据
    setProfile({
      weight: parseInt(weight) || 65,
      height: parseInt(height) || 175,
      healthCondition,
      wakeTime: formatTime(wakeTime),
      bedTime: formatTime(bedTime),
    });

    // 2. 计算目标
    calculateGoal();

    // 3. 完成引导
    completeOnboarding();

    // 4. 跳转
    navigation.replace('MainTabs');
  };

  const formatTime = (date: Date) => {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        
        {/* Logo Area */}
        <View style={styles.logoContainer}>
            <Svg width="80" height="80" viewBox="0 0 24 24" fill="none">
                <Path d="M12 22C16.97 22 21 17.97 21 13C21 8.03 12 0 12 0S3 8.03 3 13C3 17.97 7.03 22 12 22Z" fill="url(#grad)" />
                <Defs>
                   <LinearGradient id="grad" x1="12" y1="0" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                        <Stop offset="0" stopColor="#00C6FF" />
                        <Stop offset="1" stopColor="#0072FF" />
                   </LinearGradient>
                </Defs>
            </Svg>
            <Text style={styles.title}>定制计划</Text>
            <Text style={styles.subtitle}>完善信息以获取精准建议</Text>
        </View>

        {/* Form Area */}
        <View style={styles.formContainer}>
            
            {/* Weight */}
            <View style={styles.inputGroup}>
                <Text style={styles.label}>体重 (KG)</Text>
                <TextInput
                    style={styles.input}
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="numeric"
                    maxLength={3}
                />
            </View>

            {/* Height */}
            <View style={styles.inputGroup}>
                <Text style={styles.label}>身高 (CM)</Text>
                <TextInput
                    style={styles.input}
                    value={height}
                    onChangeText={setHeight}
                    keyboardType="numeric"
                    maxLength={3}
                />
            </View>

            {/* Health Condition */}
            <View style={styles.inputGroup}>
                <Text style={styles.label}>特殊健康状况</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={healthCondition}
                        onValueChange={(itemValue) => setHealthCondition(itemValue)}
                        style={styles.picker}
                    >
                        <Picker.Item label="无" value="none" />
                        <Picker.Item label="肾结石 (推荐多喝水)" value="kidney_stones" />
                        <Picker.Item label="痛风" value="gout" />
                        <Picker.Item label="高血脂" value="high_lipids" />
                    </Picker>
                </View>
            </View>

            {/* Time Settings */}
            <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                    <Text style={styles.label}>起床</Text>
                    <TouchableOpacity onPress={() => setShowWakePicker(true)} style={styles.timeButton}>
                        <Text style={styles.timeText}>{formatTime(wakeTime)}</Text>
                    </TouchableOpacity>
                    {showWakePicker && (
                        <DateTimePicker
                            value={wakeTime}
                            mode="time"
                            display="default"
                            onChange={(event, selectedDate) => {
                                setShowWakePicker(false);
                                if (selectedDate) setWakeTime(selectedDate);
                            }}
                        />
                    )}
                </View>

                <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.label}>睡觉</Text>
                    <TouchableOpacity onPress={() => setShowBedPicker(true)} style={styles.timeButton}>
                        <Text style={styles.timeText}>{formatTime(bedTime)}</Text>
                    </TouchableOpacity>
                    {showBedPicker && (
                        <DateTimePicker
                            value={bedTime}
                            mode="time"
                            display="default"
                            onChange={(event, selectedDate) => {
                                setShowBedPicker(false);
                                if (selectedDate) setBedTime(selectedDate);
                            }}
                        />
                    )}
                </View>
            </View>

            {/* Submit Button */}
            <TouchableOpacity style={styles.button} onPress={handleFinish}>
                <Text style={styles.buttonText}>生成计划</Text>
            </TouchableOpacity>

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
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A202C',
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#718096',
  },
  formContainer: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: '#1A202C',
  },
  pickerContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    overflow: 'hidden',
  },
  picker: {
    height: 55,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 16,
    color: '#1A202C',
  },
  button: {
    backgroundColor: '#0072FF',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 30,
    shadowColor: '#0072FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
