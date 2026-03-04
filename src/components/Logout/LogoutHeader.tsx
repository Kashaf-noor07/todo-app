
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

interface MenuItem {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
}

interface Props { 
  items: MenuItem[];
  iconColor?: string;
  iconSize?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const Logout: React.FC<Props> = ({
  items,
  iconColor = colors.text,
  iconSize = 24,
  position = 'top-right',
}) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const buttonRef = useRef<React.ElementRef<typeof TouchableOpacity> | null>(null);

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
        let menuX = pageX;
        let menuY = pageY + height;

        if (position === 'top-right') {
          menuX = pageX - 140;
        } else if (position === 'top-left') {
          menuX = pageX;
        } else if (position === 'bottom-right') {
          menuX = pageX - 140;
          menuY = pageY - 100; 
        } else if (position === 'bottom-left') {
          menuX = pageX;
          menuY = pageY - 100;
        }

        setMenuPosition({ x: menuX, y: menuY });
        setMenuVisible(true);
      });
    }
  };

  return (
    <>
      <TouchableOpacity
        ref={buttonRef}
        onPress={openMenu}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Feather name="more-vertical" size={iconSize} color={iconColor} />
      </TouchableOpacity>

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
                left: menuPosition.x,
              },
            ]}
          >
            {items.map((item, index) => (
              <React.Fragment key={item.label}>
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => {
                    setMenuVisible(false);
                    item.onPress();
                  }}
                >
                  <Feather
                    name={item.icon}
                    size={18}
                    color={item.color || colors.text}
                  />
                  <Text
                    style={[
                      styles.dropdownText,
                      item.color && { color: item.color },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
                {index < items.length - 1 && <View style={styles.dropdownDivider} />}
              </React.Fragment>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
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
    minWidth: 180,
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

export default Logout;