import React from 'react';
import Clipboard from '@react-native-clipboard/clipboard';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {colors} from '../theme';

type Props = {
  text: string | null; // the word to show; null hides the menu
  isHard: boolean;
  onToggleHard: () => void;
  onClose: () => void;
};

// Menu shown on long press of a word card.
export default function WordMenu({text, isHard, onToggleHard, onClose}: Props) {
  const copy = () => {
    Clipboard.setString(text ?? '');
    onClose();
  };

  const toggleHard = () => {
    onToggleHard();
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent
      visible={text !== null}
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.box}>
          <Text style={styles.word}>{text}</Text>
          <Pressable
            style={[styles.button, styles.buttonFilled]}
            onPress={copy}>
            <Text style={styles.buttonTextFilled}>Копиране</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.buttonFilled]}
            onPress={toggleHard}>
            <Text style={styles.buttonTextFilled}>
              {isHard
                ? 'Премахване от "Трудни думи"'
                : 'Добавяне към "Трудни думи"'}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.buttonOutline]}
            onPress={onClose}>
            <Text style={styles.buttonTextOutline}>Отказ</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  box: {
    width: '80%',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 24,
    alignItems: 'stretch',
    elevation: 5,
  },
  word: {
    fontSize: 26,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    borderRadius: 8,
    padding: 10,
    marginVertical: 5,
  },
  buttonFilled: {
    backgroundColor: '#4076ff',
  },
  buttonOutline: {
    borderWidth: 2,
    borderColor: '#4076ff',
  },
  buttonTextFilled: {
    color: colors.white,
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonTextOutline: {
    color: 'black',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
