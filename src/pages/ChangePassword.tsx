
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Feather } from '@expo/vector-icons';
import { changePassword, resetAuthState } from '../store/slices/authSlice';
import { AppDispatch, RootState } from '../store/store';
import Input from '../components/Input/Input';
import Button from '../components/Button/Button';
import { colors } from '../constants/colors';

const ChangePassword = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, success } = useSelector((state: RootState) => state.auth);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [errors, setErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    } else if (!/[A-Z]/.test(newPassword)) {
      newErrors.newPassword = 'Password must contain at least one uppercase letter';
    } else if (!/[0-9]/.test(newPassword)) {
      newErrors.newPassword = 'Password must contain at least one number';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (newPassword && currentPassword && newPassword === currentPassword) {
      newErrors.newPassword = 'New password must be different from current password';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      })).unwrap();

      Alert.alert(
        'Success',
        'Password changed successfully',
        [
          {
            text: 'OK',
            onPress: () => {
              dispatch(resetAuthState());
              navigation.goBack();
            }
          }
        ]
      );
    } catch (err) {
     
    }
  };


  React.useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(resetAuthState());
    }
  }, [error, dispatch]);

  const getPasswordStrength = () => {
    if (!newPassword) return null;
    
    let strength = 0;
    if (newPassword.length >= 8) strength++;
    if (/[A-Z]/.test(newPassword)) strength++;
    if (/[0-9]/.test(newPassword)) strength++;
    if (/[^A-Za-z0-9]/.test(newPassword)) strength++;

    if (strength <= 2) return { label: 'Weak', color: colors.error };
    if (strength === 3) return { label: 'Medium', color: colors.warning };
    return { label: 'Strong', color: colors.success };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
    
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Password</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
      
        <View style={styles.infoBox}>
          <Feather name="info" size={20} color={colors.primary} />
          <Text style={styles.infoText}>
            Password must be at least 8 characters and contain at least one uppercase letter and one number
          </Text>
        </View>

       
        <Input
          label="Current Password"
          placeholder="Enter current password"
          value={currentPassword}
          onChangeText={(text) => {
            setCurrentPassword(text);
            if (errors.currentPassword) setErrors({ ...errors, currentPassword: undefined });
          }}
          secureTextEntry
          error={errors.currentPassword}
        />

      
        <Input
          label="New Password"
          placeholder="Enter new password"
          value={newPassword}
          onChangeText={(text) => {
            setNewPassword(text);
            if (errors.newPassword) setErrors({ ...errors, newPassword: undefined });
          }}
          secureTextEntry
          error={errors.newPassword}
        />

       
        {passwordStrength && (
          <View style={styles.strengthContainer}>
            <View style={styles.strengthBarContainer}>
              <View 
                style={[
                  styles.strengthBar,
                  { 
                    width: passwordStrength.label === 'Weak' ? '33%' : 
                           passwordStrength.label === 'Medium' ? '66%' : '100%',
                    backgroundColor: passwordStrength.color
                  }
                ]} 
              />
            </View>
            <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
              {passwordStrength.label} password
            </Text>
          </View>
        )}

       
        <Input
          label="Confirm Password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
          }}
          secureTextEntry
          error={errors.confirmPassword}
        />

       
        <View style={styles.requirementsContainer}>
          <Text style={styles.requirementsTitle}>Password requirements:</Text>
          
          <View style={styles.requirementItem}>
            <Feather 
              name={newPassword.length >= 8 ? "check-circle" : "circle"} 
              size={16} 
              color={newPassword.length >= 8 ? colors.success : colors.textLight} 
            />
            <Text style={styles.requirementText}>At least 8 characters</Text>
          </View>

          <View style={styles.requirementItem}>
            <Feather 
              name={/[A-Z]/.test(newPassword) ? "check-circle" : "circle"} 
              size={16} 
              color={/[A-Z]/.test(newPassword) ? colors.success : colors.textLight} 
            />
            <Text style={styles.requirementText}>At least one uppercase letter</Text>
          </View>

          <View style={styles.requirementItem}>
            <Feather 
              name={/[0-9]/.test(newPassword) ? "check-circle" : "circle"} 
              size={16} 
              color={/[0-9]/.test(newPassword) ? colors.success : colors.textLight} 
            />
            <Text style={styles.requirementText}>At least one number</Text>
          </View>
        </View>

      
        <Button
          title="Change Password"
          onPress={handleChangePassword}
          loading={loading}
          style={styles.changeButton}
        />

       
        <Text style={styles.noteText}>
          Note: After changing your password, you'll be able to use the new password for future logins.
        </Text>
      </ScrollView>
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
  scrollContent: {
    padding: 20,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.primaryLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.primary + '20',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  strengthContainer: {
    marginTop: -8,
    marginBottom: 16,
  },
  strengthBarContainer: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    marginBottom: 4,
  },
  strengthBar: {
    height: 4,
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'right',
  },
  requirementsContainer: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  changeButton: {
    borderRadius: 12,
    marginBottom: 16,
  },
  noteText: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default ChangePassword;