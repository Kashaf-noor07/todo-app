import React, { useState, useRef, useEffect } from 'react'; 
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { formatDisplayDate } from '../../utils/dateUtils';

interface Props {
  title: string; 
  notes?: string;
  tag?: string;
  reminder?: string;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const TaskCards: React.FC<Props> = ({
  title,
  notes,
  tag,
  reminder,
  onPress,
  onEdit, 
  onDelete,
}) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const buttonRef = useRef<React.ElementRef<typeof TouchableOpacity> | null>(null);


  const getTagColor = (tagName?: string) => {
    switch (tagName?.toLowerCase()) {
      case 'urgent':
        return { bg: '#FFE5E5', text: colors.error };
      case 'work':
        return { bg: '#E3F2FD', text: '#1976D2' };
      case 'personal':
        return { bg: '#F3E5F5', text: '#7B1FA2' };
      case 'meeting':
        return { bg: '#E8F5E8', text: colors.primary };
      case 'idea':
        return { bg: '#FFF8E1', text: '#FF8F00' };
      default:
        return { bg: colors.primaryLight, text: colors.primary };
    }
  };

  const openMenu = () => {
    if (buttonRef.current) {
      buttonRef.current.measure(
        (
          x: number,
          y: number,
          width: number,
          height: number,
          pageX: number,
          pageY: number
        ) => {
          setMenuPosition({ x: pageX, y: pageY + height });
          setMenuVisible(true);
        }
      );
    }
  };

  const MenuDropdown = () => (
    <Modal
      visible={menuVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setMenuVisible(false)}
    >
      <TouchableOpacity 
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => setMenuVisible(false)}
      >
        <View 
          style={[
            styles.dropdownContainer,
            {
              position: 'absolute',
              top: menuPosition.y,
              right: 20,
            }
          ]}
        >
          <TouchableOpacity 
            style={styles.dropdownItem}
            onPress={() => {
              setMenuVisible(false);
              onEdit?.();
            }}
          >
            <Feather name="edit-2" size={18} color={colors.text} />
            <Text style={styles.dropdownText}>Edit Task</Text>
          </TouchableOpacity>
          
          <View style={styles.dropdownDivider} />
          
          <TouchableOpacity 
            style={styles.dropdownItem}
            onPress={() => {
              setMenuVisible(false);
              onDelete?.();
            }}
          >
            <Feather name="trash-2" size={18} color={colors.error} />
            <Text style={[styles.dropdownText, { color: colors.error }]}>Delete Task</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const tagColors = getTagColor(tag);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <TouchableOpacity 
          ref={buttonRef}
          onPress={openMenu}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="more-vertical" size={20} color={colors.textLight} />
        </TouchableOpacity>
      </View>
      
      {reminder && (
        <Text style={styles.reminder}>
          <Feather name="clock" size={12} color={colors.textLight} /> {formatDisplayDate(reminder)}
        </Text>
      )}

      {notes && (
        <Text style={styles.notes} numberOfLines={2}>
          {notes}
        </Text>
      )}

      {tag && (
        <View style={[styles.tag, { backgroundColor: tagColors.bg }]}>
          <Text style={[styles.tagText, { color: tagColors.text }]}>{tag}</Text>
        </View>
      )}

      <MenuDropdown />
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  reminder: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 6,
  },
  notes: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  dropdownContainer: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    minWidth: 160,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  dropdownText: {
    fontSize: 14,
    color: colors.text,
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
});

export default TaskCards;

