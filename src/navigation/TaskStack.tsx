
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TaskListScreen from '../pages/TaskList';
import AddTaskScreen from '../pages/AddTask';
import EditTaskScreen from '../pages/EditTask';
import CalendarView from '../pages/CalendarView';

import { colors } from '../constants/colors';

const Stack = createNativeStackNavigator();

const TaskStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="TaskList" component={TaskListScreen} />
      <Stack.Screen name="AddTask" component={AddTaskScreen} />
      <Stack.Screen name="EditTask" component={EditTaskScreen} />
      <Stack.Screen name="CalendarView" component={CalendarView} />
    </Stack.Navigator>
  );
};

export default TaskStack;

