
import { useState, useCallback } from 'react';

interface ValidationRules {
  email?: boolean;
  password?: boolean;
  fullName?: boolean;
  phone?: boolean;
}

interface Errors {
  email?: string;
  password?: string;
  fullName?: string;
  phone?: string;
  general?: string;
}

export const useAuthForm = (rules: ValidationRules) => {
  const [errors, setErrors] = useState<Errors>({});

  const validateEmail = (email: string): string | undefined => {
    if (!email) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email';
    return undefined;
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    return undefined;
  };

  const validateFullName = (name: string): string | undefined => {
    if (!name) return 'Full name is required';
    if (name.length < 2) return 'Name must be at least 2 characters';
    return undefined;
  };

  const validatePhone = (phone: string): string | undefined => {
    if (!phone) return 'Phone number is required';
  const phoneRegex = /^(?:\+92|92|0)?3\d{2}\d{7}$/;
    if (!phoneRegex.test(phone.replace(/[\s-]/g, ''))) {
      return 'Please enter a valid phone number';
    }
    return undefined;
  };

  const validateField = useCallback((
    field: keyof Errors,
    value: string
  ): string | undefined => {
    switch (field) {
      case 'email':
        return rules.email ? validateEmail(value) : undefined;
      case 'password':
        return rules.password ? validatePassword(value) : undefined;
      case 'fullName':
        return rules.fullName ? validateFullName(value) : undefined;
      case 'phone':
        return rules.phone ? validatePhone(value) : undefined;
      default:
        return undefined;
    }
  }, [rules]);

  const validateForm = useCallback((
    formData: Record<string, string>
  ): boolean => {
    const newErrors: Errors = {};
    
    if (rules.email) {
      const error = validateEmail(formData.email || '');
      if (error) newErrors.email = error;
    }
    
    if (rules.password) {
      const error = validatePassword(formData.password || '');
      if (error) newErrors.password = error;
    }
    
    if (rules.fullName) {
      const error = validateFullName(formData.fullName || '');
      if (error) newErrors.fullName = error;
    }
    
    if (rules.phone) {
      const error = validatePhone(formData.phone || '');
      if (error) newErrors.phone = error;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [rules]);

  const clearError = useCallback((field: keyof Errors) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  }, []);

  const setError = useCallback((field: keyof Errors, message: string) => {
    setErrors(prev => ({ ...prev, [field]: message }));
  }, []);

  return {
    errors,
    validateField,
    validateForm,
    clearError,
    setError,
  };
};