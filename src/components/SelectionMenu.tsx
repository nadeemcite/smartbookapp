import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Selection } from '../types';

interface SelectionMenuProps {
  selection: Selection | null;
  onClose: () => void;
  onAction: (action: string) => void;
}

const SelectionMenu: React.FC<SelectionMenuProps> = ({ selection, onClose, onAction }) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={!!selection}
      onRequestClose={onClose}
    >
      <View style={styles.menuOverlay}>
        <View style={styles.menu}>
          <Text style={styles.menuTitle}>
            Selected {selection?.type}
          </Text>
          <Text style={styles.menuText} numberOfLines={3}>
            {selection?.text}
          </Text>
          
          <View style={styles.menuActions}>
            {selection?.type === 'word' && (
              <TouchableOpacity style={styles.menuButton} onPress={() => onAction('Definition')}>
                <Text style={styles.menuButtonText}>Definition</Text>
              </TouchableOpacity>
            )}
            {selection?.type === 'paragraph' && (
              <TouchableOpacity style={styles.menuButton} onPress={() => onAction('Summarize')}>
                <Text style={styles.menuButtonText}>Summarize</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.menuButton} onPress={() => onAction('Translate')}>
              <Text style={styles.menuButtonText}>Translate</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  menuOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  menu: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  menuTitle: {
    fontSize: 12,
    textTransform: 'uppercase',
    color: '#888',
    marginBottom: 8,
    fontWeight: '700',
  },
  menuText: {
    fontSize: 16,
    color: '#0c1a3a',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  menuActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  menuButton: {
    backgroundColor: '#e7ecf5',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  menuButtonText: {
    color: '#1f3f73',
    fontWeight: '600',
  },
  closeButton: {
    alignItems: 'center',
    marginTop: 10,
  },
  closeButtonText: {
    color: '#b00020',
    fontWeight: '600',
  },
});

export default SelectionMenu;
