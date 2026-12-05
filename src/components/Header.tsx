import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ChevronLeft } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void; // shows a back arrow when set
  right?: React.ReactNode;
};

// Title bar at the top of every screen.
export default function Header({ title, subtitle, onBack, right }: Props) {
  return (
    <View className="flex-row items-center gap-1 px-4 pb-3 pt-4">
      {onBack ? (
        <Button variant="ghost" size="icon" className="-ml-2" onPress={onBack}>
          <Icon as={ChevronLeft} size={22} />
        </Button>
      ) : null}
      <View className="flex-1">
        <Text className="text-2xl font-semibold tracking-tight" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="muted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}
