 
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearAuthError } from '../store/slices/authSlice';
import Button from '../components/Button/Button';
import Input from '../components/Input/Input';
import { colors } from '../constants/colors';
import { useAuthForm } from '../hooks/useAuthForm';
import { RootState } from '../store/store';
 

const Login = ({ navigation }: any) => {
  const dispatch = useDispatch<any>();
  const { loading, error: authError } = useSelector((state: RootState) => state.auth);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const { errors, validateField, validateForm, clearError, setError } = useAuthForm({
    email: true,
    password: true,
  });

  useEffect(() => {
    if (authError) {
      setError('general', authError);
      dispatch(clearAuthError());
    }
  }, [authError]);

  const handleFieldChange = (field: 'email' | 'password', value: string) => {
    if (field === 'email') setEmail(value);
    else setPassword(value);
    
    clearError(field);
    clearError('general');
  };


const handleLogin = async () => {
  const formData = { email, password };
  
  if (!validateForm(formData)) return;

  try {
    await dispatch(loginUser(formData)).unwrap();
    
  
    showMessage({
      message: 'Welcome Back!',
      description: 'Login successful.',
      type: 'success',
      icon: 'success',
      position: 'top',
      floating: true,
      style: { marginTop: 40 },
      duration: 2000,
    });
    
  } catch (error: any) {
    setError('general', error?.message || 'Login failed');
    
    
    showMessage({
      message: 'Login Failed',
      description: error?.message || 'Invalid credentials',
      type: 'danger',
      icon: 'danger',
      position: 'top',
      floating: true,
      style: { marginTop: 40 },
      duration: 3000,
    });
  }
};

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          
          <View style={styles.header}>
            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>
              Welcome Back.{'\n'}It's nice to see you again, let's get going to
            </Text>
          </View>

          
          <View style={styles.form}>
            {errors.general && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{errors.general}</Text>
              </View>
            )}

            <Input
              label="Email Address"
              placeholder="your@email.com"
              value={email}
              onChangeText={(text) => handleFieldChange('email', text)}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            <Input
              label="Password"
              placeholder="Input password here..."
              value={password}
              onChangeText={(text) => handleFieldChange('password', text)}
              secureTextEntry
              error={errors.password}
            />

            <Button
              title="Login"
              onPress={handleLogin}
              loading={loading}
              style={styles.loginButton}
            />
          </View>

          
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.footerLink}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  form: {
    marginBottom: 24,
  },
  loginButton: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  footerLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: colors.error + '10',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.error + '20',
  },
  errorBannerText: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
  },
});

export default Login;