import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TaskStack from './TaskStack';
import SettingsStack from './SettingStack';
import AddTaskScreen from '../pages/AddTask';
import CalendarView from '../pages/CalendarView';
import { colors } from '../constants/colors';

const Tab = createBottomTabNavigator();

const MainTabs = () => {
  const insets = useSafeAreaInsets();
 
  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'android' ? 5 : 0);
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Tasks') {
            iconName = 'list';
          } else if (route.name === 'AddTask') {
            iconName = 'plus-circle';
          } else if (route.name === 'Calendar') {
            iconName = 'calendar';
          } else if (route.name === 'Settings') {
            iconName = 'settings';
          }

          return <Feather name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: bottomPadding, 
          paddingTop: 8,
          height: 60 + bottomPadding, 
          paddingHorizontal: 10,
        
          elevation: 8,
        
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
        },
        tabBarHideOnKeyboard: true,
      })}
    >
      <Tab.Screen name="Tasks" component={TaskStack} />
      <Tab.Screen name="AddTask" component={AddTaskScreen} />
      <Tab.Screen name="Calendar" component={CalendarView} />
      <Tab.Screen name="Settings" component={SettingsStack} />
    </Tab.Navigator>
  );
};

export default MainTabs;