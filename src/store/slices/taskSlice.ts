import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../services/supabase';
import Notifications from '../../services/Notifications';



interface Task {
  id: string;
  title: string;
  notes?: string;
  status: string;
  tag?: string;
  reminder?: string;
}

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

const initialState: TaskState = {
  tasks: [],
  loading: false,
  error: null,
};

export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (_, { getState, rejectWithValue }) => {
    const state: any = getState();
    const user = state.auth.user;

    if (!user) {
      return rejectWithValue('User not authenticated');
    }

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
        
    if (error) {
      return rejectWithValue(error.message);
    }
    
   
   

    return data;
  }
);




export const createTask = createAsyncThunk(
  'tasks/createTask',
  async (taskData: any, { getState, rejectWithValue }) => {
    try {
      const state: any = getState();
      const user = state.auth.user;

      if (!user) {
        return rejectWithValue('User not authenticated');
      }

      
     
      const dataToInsert = {
        ...taskData,
        user_id: user.id,
        
        reminder: taskData.reminder ? taskData.reminder : null
      };

      

      const { data, error } = await supabase
        .from('tasks')
         .insert([dataToInsert])
        .select()
        .single();

      if (error) {
        return rejectWithValue(error.message);
      }

      if (taskData.reminder && data) {
      
        const reminderDate = new Date(taskData.reminder);
        
        const notificationId = await Notifications.scheduleTaskReminder(
          data.id,
          taskData.title,
          reminderDate
        );

        if (notificationId) {
          await supabase
            .from('tasks')
            .update({ notification_id: notificationId })
            .eq('id', data.id);
        }
      }
      
      sendPushNotification(user.id, taskData.title).catch(() => {});

      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to create task');
    }
  }
);



export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async (taskData: any, { getState, rejectWithValue }) => {
    try {
      const state: any = getState();
      const user = state.auth.user;
      const { id, ...updates } = taskData;

      if (!user) {
        return rejectWithValue('User not authenticated');
      }

      const { data: existingTask } = await supabase
        .from('tasks')
        .select('notification_id')
        .eq('id', id)
        .single();

      if (existingTask?.notification_id) {
        await Notifications.cancelTaskReminder(existingTask.notification_id);
      }

      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return rejectWithValue(error.message);
      }

      if (updates.reminder) {

      
  const reminderDate = new Date(updates.reminder);
 
        const notificationId = await Notifications.scheduleTaskReminder(
          data.id,
          updates.title || data.title,
          reminderDate
        );

        if (notificationId) {
          await supabase
            .from('tasks')
            .update({ notification_id: notificationId })
            .eq('id', data.id);
        }
      }

      sendPushNotification(user.id, data.title, 'updated').catch(() => {});

      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to update task');
    }
  }
);



async function sendPushNotification(userId: string, taskTitle: string, action: 'created' | 'updated' = 'created') {
  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('expo_push_token')
      .eq('id', userId)
      .maybeSingle();

    if (!profile?.expo_push_token) return;

    const messages = {
      created: { 
        title: 'Task Created',   
        body: `Your task "${taskTitle}" was created`
      },
      updated: { 
        title: 'Task Updated',  
        body: `Your task "${taskTitle}" was updated`
      },
    };

    const SUPABASE_ANON_KEY = 'your-anon-key-here';

    await fetch(
      'https://jimpfaavlhjzlfvmrvwn.supabase.co/functions/v1/send-notification',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          token: profile.expo_push_token,
          ...messages[action],
        }),
      }
    );
  } catch {
   //
  }
}

export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async (taskId: string, { getState, rejectWithValue }) => {
    const state: any = getState();
    const user = state.auth.user;

    if (!user) {
      return rejectWithValue('User not authenticated');
    }

    const { data: task } = await supabase
      .from('tasks')
      .select('notification_id')
      .eq('id', taskId)
      .single();

    if (task?.notification_id) {
      await Notifications.cancelTaskReminder(task.notification_id);
    }
   

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', user.id);

    if (error) {
      return rejectWithValue(error.message);
    }

    return taskId;
  }
);









const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {},
 extraReducers: (builder) => {
  builder

 
    .addCase(fetchTasks.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchTasks.fulfilled, (state, action) => {
      state.loading = false;
      state.tasks = action.payload;
    })
    .addCase(fetchTasks.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    })


    .addCase(createTask.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(createTask.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload) {
        state.tasks.unshift(action.payload);
      }
    })
    .addCase(createTask.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    })

  
    .addCase(deleteTask.pending, (state) => {
      state.loading = true;
    })
    .addCase(deleteTask.fulfilled, (state, action) => {
      state.loading = false; 
      state.tasks = state.tasks.filter(
        task => task.id !== action.payload
      );
    })
    .addCase(deleteTask.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    })

  
    .addCase(updateTask.pending, (state) => {
      state.loading = true;
    })
    .addCase(updateTask.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.tasks.findIndex(
        task => task.id === action.payload.id
      );
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
    })
    .addCase(updateTask.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
}
});

export default taskSlice.reducer;













