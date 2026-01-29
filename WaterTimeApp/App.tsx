/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { useUserStore } from './src/store/userStore';
import { notificationManager } from './src/utils/NotificationManager';
import { HomeIcon, StatsIcon, SettingsIcon } from './src/components/Icons';

// 1. 定义导航类型
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// 2. 底部 Tab 导航
function MainTabs() {
  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Home') {
            return <HomeIcon size={size} color={color} />;
          } else if (route.name === 'Stats') {
            return <StatsIcon size={size} color={color} />;
          } else if (route.name === 'Settings') {
            return <SettingsIcon size={size} color={color} />;
          }
          return null;
        },
        tabBarActiveTintColor: '#0072FF',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '首页' }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ title: '统计' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: '设置' }} />
    </Tab.Navigator>
  );
}

// 3. 根导航 (包含引导页和主页)
function App(): React.JSX.Element {
  const isOnboarded = useUserStore((state) => state.isOnboarded);

  useEffect(() => {
    // 初始化通知
    notificationManager.init();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName={isOnboarded ? "MainTabs" : "Onboarding"} screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
