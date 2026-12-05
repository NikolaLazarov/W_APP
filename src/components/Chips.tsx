import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors} from '../theme';

type Props = {
  options: string[];
  selected: number | null;
  onSelect: (index: number | null) => void; // null = deselected
  disabled?: number[]; // indexes that can't be chosen
};

// A row of tappable options. Tapping the selected option again deselects it.
export default function Chips({
  options,
  selected,
  onSelect,
  disabled = [],
}: Props) {
  return (
    <View style={styles.row}>
      {options.map((option, index) => {
        const isSelected = index === selected;
        const isDisabled = disabled.includes(index);
        return (
          <TouchableOpacity
            key={index}
            disabled={isDisabled}
            onPress={() => onSelect(isSelected ? null : index)}
            style={[
              styles.chip,
              isSelected && styles.chipSelected,
              isDisabled && styles.chipDisabled,
            ]}>
            <Text style={[styles.text, isSelected && styles.textSelected]}>
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipDisabled: {
    opacity: 0.3,
  },
  text: {
    fontSize: 16,
    color: colors.text,
  },
  textSelected: {
    color: colors.white,
    fontWeight: 'bold',
  },
});
