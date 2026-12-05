import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import {colors} from '../theme';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export default function AppButton({
  title,
  onPress,
  disabled,
  color = colors.primary,
  style,
}: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        {backgroundColor: disabled ? colors.disabled : color},
        style,
      ]}
      onPress={onPress}
      disabled={disabled}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 6,
    elevation: 4,
  },
  text: {
    fontSize: 17,
    color: colors.white,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
});
