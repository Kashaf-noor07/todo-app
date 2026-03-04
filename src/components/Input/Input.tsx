
import React, { useState } from 'react';
import { 
  View, 
  TextInput, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  ViewStyle 
} from 'react-native';
import { colors } from '../../constants/colors';

interface Props {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words';
  multiline?: boolean;           
  numberOfLines?: number;        
  textAlignVertical?: 'auto' | 'top' | 'bottom' | 'center';  
}

const Input: React.FC<Props> = ({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  error,
  keyboardType = 'default',
  autoCapitalize = 'none',
   multiline = false,         
  numberOfLines,             
  textAlignVertical, 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.container}>
<Text style={[styles.label, error && styles.labelError]}>
  {label} <Text style={{ color: 'red' }}>*</Text>
</Text>
      
      <View style={[
        styles.inputContainer,
        isFocused && styles.inputFocused,
        error && styles.inputError
      ]}>
        <TextInput
  style={[styles.input, multiline && styles.multilineInput]}
  placeholder={placeholder}
  placeholderTextColor={colors.placeholder}
  value={value}
  onChangeText={onChangeText}
  secureTextEntry={secureTextEntry && !showPassword}
  keyboardType={keyboardType}
  autoCapitalize={autoCapitalize}
  onFocus={() => setIsFocused(true)}
  onBlur={() => setIsFocused(false)}
  multiline={multiline}          
  numberOfLines={numberOfLines}   
  textAlignVertical={textAlignVertical} 
/>
        
        

  
        {secureTextEntry && (
          <TouchableOpacity 
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
          >
            <Text style={styles.eyeText}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 6,
  },
  labelError: {
    color: colors.error,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  inputError: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: colors.text,
  },
  eyeButton: {
    padding: 14,
  },
  eyeText: {
    fontSize: 20,
  },
  multilineInput: {
  minHeight: 100,
  textAlignVertical: 'top',
},
  errorText: {
    fontSize: 12,
    color: colors.error,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default Input;