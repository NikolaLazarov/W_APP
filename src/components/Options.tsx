import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

type Props = {
  options: string[];
  selected: number | null;
  onSelect: (index: number | null) => void; // null = deselected
  disabled?: number[]; // indexes that can't be chosen
};

// A row of small buttons where one can be selected.
// Tapping the selected option again deselects it.
export default function Options({
  options,
  selected,
  onSelect,
  disabled = [],
}: Props) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((option, index) => {
        const isSelected = index === selected;
        return (
          <Button
            key={index}
            size="sm"
            variant={isSelected ? 'default' : 'outline'}
            disabled={disabled.includes(index)}
            onPress={() => onSelect(isSelected ? null : index)}>
            <Text>{option}</Text>
          </Button>
        );
      })}
    </View>
  );
}
