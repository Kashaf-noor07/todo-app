
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

interface Props {
  label: string;
  value: string;
  onPress?: () => void;
  editable?: boolean;
}

const ProfileCard: React.FC<Props> = ({ label, value, onPress, editable = true }) => {
  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      disabled={!editable}
      activeOpacity={editable ? 0.7 : 1}
    >
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, !editable && styles.disabledValue]}>{value}</Text>
      </View>
      {editable && <Feather name="chevron-right" size={20} color={colors.textLight} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  disabledValue: {
    color: colors.textLight,
  },
});

export default ProfileCard;