 
import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  StatusBar,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useDispatch, useSelector } from 'react-redux';
import { Feather } from '@expo/vector-icons'; 
import { RootState, AppDispatch } from '../store/store';
import { fetchTasks } from '../store/slices/taskSlice';
import TaskCards from '../components/TaskCard/TaskCards';
import { colors } from '../constants/colors';
  
const CalendarView = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks } = useSelector((state: RootState) => state.tasks);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[ 0]
  );
  const [markedDates, setMarkedDates] = useState({});

  useEffect(() => {
    dispatch(fetchTasks()); 
  }, []); 
 
   
  useEffect(() => {
    const marks: any = {};
     
    tasks.forEach(task => {
      if (task.reminder) {
        const date = new Date(task.reminder).toISOString().split('T')[0];
        
        if (!marks[date]) {
          marks[date] = {
            dots: [{ color: colors.primary }],
            marked: true,
          };
        } else {
       
          marks[date].dots = [{ color: colors.primary }];
        }
      }
    });
    
 
    marks[selectedDate] = {
      ...marks[selectedDate],
      selected: true,
      selectedColor: colors.primary,
      dots: marks[selectedDate]?.dots || [],
    };
    
    setMarkedDates(marks);
  }, [tasks, selectedDate]);


  const tasksForSelectedDate = tasks.filter(task => {
    if (!task.reminder) return false;
    const taskDate = new Date(task.reminder).toISOString().split('T')[0];
    return taskDate === selectedDate;
  });

  const handleDeleteTask = (taskId: string) => {
  
   
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
  
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Calendar</Text>
        <View style={{ width: 24 }} />
      </View>

       
      <Calendar
        style={styles.calendar}
        markingType={'multi-dot'}
        markedDates={markedDates}
        onDayPress={(day: any) => setSelectedDate(day.dateString)}
        theme={{
          backgroundColor: colors.background,
          calendarBackground: colors.background,
          textSectionTitleColor: colors.textLight,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: '#ffffff',
          todayTextColor: colors.primary,
          dayTextColor: colors.text,
          textDisabledColor: colors.border,
          dotColor: colors.primary,
          selectedDotColor: '#ffffff',
          arrowColor: colors.primary,
          monthTextColor: colors.text,
          textMonthFontWeight: '600',
          textDayHeaderFontWeight: '500',
        }}
      />

      
      <View style={styles.tasksContainer}>
        <Text style={styles.tasksTitle}>
          Tasks for {new Date(selectedDate).toLocaleDateString('en-US', { 
            month: 'long', 
            day: 'numeric',
            year: 'numeric' 
          })}
        </Text>
        
        {tasksForSelectedDate.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="calendar" size={48} color={colors.border} />
            <Text style={styles.emptyText}>No tasks for this day</Text>
          </View>
        ) : (
          <FlatList
            data={tasksForSelectedDate}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TaskCards
                title={item.title}
                notes={item.notes}
                tag={item.tag}
                reminder={item.reminder}
               
                onEdit={() => navigation.navigate('EditTask', { task: item })}
                onDelete={() => handleDeleteTask(item.id)}
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
  },
  calendar: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tasksContainer: {
    flex: 1,
    padding: 20,
  },
  tasksTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: 12,
  },
});

export default CalendarView;