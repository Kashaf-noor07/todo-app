 
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { supabase } from "../../services/supabase";
import Notifications from "../../services/Notifications";


interface AuthState {
  user: any;
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  success: false,
};

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (
    formData: {
      email: string;
      password: string;
      fullName: string;
      phone: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            phone: formData.phone,
          },
        },
      });

      if (authError) throw authError;
      const user = authData.user;
      if (!user) throw new Error("User not created");

      const { error: profileError } = await supabase
        .from("profiles")
        .insert([
          {
            id: user.id,
            full_name: formData.fullName,
            phone: formData.phone,
            expo_push_token: null,
          },
        ]);

      if (profileError) {
        throw profileError;
      }

      return null;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (formData: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) throw error;

      const user = data.user;
      if (!user) throw new Error('User not found after login');

    
      const expoPushToken = await Notifications.getExpoPushToken();
      
      if (expoPushToken) {
        await supabase
          .from('profiles')
          .update({ expo_push_token: expoPushToken })
          .eq('id', user.id); 
      }

      return user;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Login failed');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state: any = getState();
      const user = state.auth.user;

      if (user?.id) {
        await supabase
          .from('profiles')
          .update({ expo_push_token: null })
          .eq('id', user.id);
      }

   
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      return true;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (
    profileData: {
      fullName?: string;
      email?: string;
      phone?: string;
    },
    { getState, rejectWithValue },
  ) => {
    try {
      const state: any = getState();
      const user = state.auth.user;

      if (!user) {
        return rejectWithValue("User not authenticated");
      }

      if (profileData.email && profileData.email !== user.email) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: profileData.email,
        });
        if (emailError) throw emailError;
      }

      const updates: any = {};
      if (profileData.fullName) updates.full_name = profileData.fullName;
      if (profileData.phone) updates.phone = profileData.phone;

      if (Object.keys(updates).length > 0) {
        const { data, error } = await supabase.auth.updateUser({
          data: updates,
        });
        if (error) throw error;
        return data.user;
      }

      const { data: { user: refreshedUser }, error: refreshError } = await supabase.auth.getUser();
      if (refreshError) throw refreshError;
      
      return refreshedUser;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

export const refreshUser = createAsyncThunk(
  "auth/refreshUser",
  async (_, { rejectWithValue }) => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) throw error;
      return user;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (
    passwords: {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user?.email) {
        return rejectWithValue("User not found");
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: passwords.currentPassword,
      });

      if (signInError) {
        return rejectWithValue("Current password is incorrect");
      }

      const { error } = await supabase.auth.updateUser({
        password: passwords.newPassword,
      });

      if (error) throw error;
      
      return { success: true };
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to change password");
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
  
    clearAuthError: (state) => {
      state.error = null;
    },
    resetAuthState: (state) => {
      state.error = null;
      state.success = false;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
    
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.success = true;
      })
      .addCase(registerUser.rejected, (state, action: any) => {
        state.loading = false;
        state.error =
          action.payload || action.error?.message || "Registration failed";
        state.success = false;
      })
      
     
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.success = true;
      })
      .addCase(loginUser.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload || "Login failed";
        state.success = false;
      })

   
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.success = false;
      })
      .addCase(logoutUser.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload || "Logout failed";
      })

      
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.success = true;
      })
      .addCase(updateProfile.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload || "Failed to update profile";
        state.success = false;
      })

      
      .addCase(refreshUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })

   
      .addCase(changePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(changePassword.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload || "Failed to change password";
        state.success = false;
      });
  },
});

export const { clearAuthError, resetAuthState } = authSlice.actions;
export default authSlice.reducer;