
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
import { registerUser, clearAuthError } from '../store/slices/authSlice';
import Button from '../components/Button/Button';
import Input from '../components/Input/Input';
import { colors } from '../constants/colors';
import { useAuthForm } from '../hooks/useAuthForm';
import { RootState } from '../store/store';

const Register = ({ navigation }: any) => {
  const dispatch = useDispatch<any>();
  const { loading, error: authError } = useSelector((state: RootState) => state.auth);
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  const { errors, validateField, validateForm, clearError, setError } = useAuthForm({
    fullName: true,
    email: true,
    phone: true,
    password: true,
  });

  useEffect(() => {
    if (authError) {
      setError('general', authError);
      dispatch(clearAuthError());
    }
  }, [authError]);

  const handleFieldChange = (
    field: 'fullName' | 'email' | 'phone' | 'password',
    value: string
  ) => {
    if (field === 'fullName') setFullName(value);
    else if (field === 'email') setEmail(value);
    else if (field === 'phone') setPhone(value);
    else setPassword(value);
    
    clearError(field);
    clearError('general');
  };


const handleRegister = async () => {
  const formData = { fullName, email, phone, password };
  
  if (!validateForm(formData)) return;

  try {
    await dispatch(registerUser(formData)).unwrap();
    
    showMessage({
      message: 'Success!',
      description: 'Registration successful. Please login.',
      type: 'success',
      icon: 'success',
      position: 'top',
      floating: true,
      style: { marginTop: 40 },
      duration: 3000,
    });
    
    setTimeout(() => {
      navigation.replace('Login');
    }, 2000);
    
  } catch (error: any) {
   
    const errorMsg = error?.message || 
                     error?.error?.message || 
                     error?.payload || 
                     error?.toString() || 
                     'Registration failed';
    
    
    if (errorMsg.toLowerCase().includes('email') && 
        (errorMsg.toLowerCase().includes('already') || 
         errorMsg.toLowerCase().includes('exists') || 
         errorMsg.toLowerCase().includes('registered') ||
         errorMsg.toLowerCase().includes('duplicate'))) {
      setError('general', 'This email is already registered. Please login or use a different email.');
      
      showMessage({
        message: 'Email Already Registered',
        description: 'Please login with your existing account or use a different email.',
        type: 'warning',
        icon: 'warning',
        position: 'top',
        floating: true,
        style: { marginTop: 40 },
        duration: 3000,
      });
    } else {
      setError('general', errorMsg);
      
      showMessage({
        message: 'Registration Failed',
        description: errorMsg,
        type: 'danger',
        icon: 'danger',
        position: 'top',
        floating: true,
        style: { marginTop: 40 },
        duration: 3000,
      });
    }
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
            <Text style={styles.title}>Register</Text>
            <Text style={styles.subtitle}>
              Join us today.{'\n'}It's nice to see you, let's start
            </Text>
          </View>

           
          <View style={styles.form}>
            {errors.general && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{errors.general}</Text>
              </View>
            )}

            <Input
              label="Full Name"
              placeholder="Input your full name here..."
              value={fullName}
              onChangeText={(text) => handleFieldChange('fullName', text)}
              autoCapitalize="words"
              error={errors.fullName}
            />

            <Input
              label="Email Address"
              placeholder="yourname@email.com"
              value={email}
              onChangeText={(text) => handleFieldChange('email', text)}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            <Input
              label="Phone Number"
              placeholder="Input your phone number here..."
              value={phone}
              onChangeText={(text) => handleFieldChange('phone', text)}
              keyboardType="phone-pad"
              error={errors.phone}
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
              title="Register"
              onPress={handleRegister}
              loading={loading}
              style={styles.registerButton}
            />
          </View>

           
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Login</Text>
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
  registerButton: {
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

export default Register;