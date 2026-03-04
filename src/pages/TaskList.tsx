 
import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  StatusBar,
  TouchableOpacity,
  TextInput, 
  Alert,
  Image
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Feather } from '@expo/vector-icons';
import { fetchTasks, deleteTask } from '../store/slices/taskSlice';
import { logoutUser } from '../store/slices/authSlice';
import { RootState, AppDispatch } from '../store/store';
import TaskCards from '../components/TaskCard/TaskCards';
import Menu from '../components/Logout/LogoutHeader';
import { colors } from '../constants/colors';
import { supabase } from '../services/supabase'; 
import Notifications from '../services/Notifications';


const TaskList = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, loading } = useSelector((state: RootState) => state.tasks);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchTasks());
  }, []);

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.notes?.toLowerCase().includes(searchQuery.toLowerCase())
  );


const handleLogout = () => {
  Alert.alert(
    'Logout',
    'Are you sure you want to logout?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await dispatch(logoutUser());
         
        }
      }
    ]
  );
};

 
  const handleDeleteTask = (taskId: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => dispatch(deleteTask(taskId))
        }
      ]
    );
  };

 
const menuItems = [
  
  {
    icon: 'settings' as const,
    label: 'Settings',
    onPress: () => navigation.navigate('Settings'),
  },
  {
    icon: 'log-out' as const,
    label: 'Logout',
    onPress: handleLogout,
    color: colors.error,
  },
];

  const renderHeader = () => (
    <View style={styles.header}>
     <View style={styles.logoHeader}>
       <Text style={styles.appTitle}>taski</Text>
       <Image
          source={require('../assets/taski.jpg')}
          style={styles.logo}
          resizeMode="contain"
        />
     </View>
      <View style={styles.headerRight}>
        <Menu items={menuItems} />
      </View>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <Feather name="search" size={20} color={colors.textLight} style={styles.searchIcon} />
      <TextInput
        style={styles.searchInput}
        placeholder="Search Task Here..."
        placeholderTextColor={colors.placeholder}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Feather name="inbox" size={64} color={colors.border} />
      <Text style={styles.emptyTitle}>No Task</Text>
      <Text style={styles.emptySubtitle}>
        Looks like you don't have a task, please add task
      </Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddTask')} 
      >
        <Text style={styles.addButtonText}>Add Task</Text>
      </TouchableOpacity>
    </View>
  );

 

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      {renderHeader()}
      {renderSearchBar()}
      
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCards
            title={item.title}
            notes={item.notes}
            tag={item.tag}
            reminder={item.reminder}
            onDelete={() => handleDeleteTask(item.id)}
            onEdit={() => navigation.navigate('EditTask', { task: item })}
          />
        )}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      
     
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
    backgroundColor: colors.background,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 80,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logo: {
  width: 42,    
  height: 45,
   
},
logoHeader:{
  flex : 1,
  flexDirection: 'row',
}
 
  
});

export default TaskList;