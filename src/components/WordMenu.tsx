import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { Word } from '@/types';
import Clipboard from '@react-native-clipboard/clipboard';
import { Copy, Star, StarOff } from 'lucide-react-native';
import { View } from 'react-native';

export type MenuTarget = {
  word: Word;
  text: string; // the text shown and copied
};

type Props = {
  target: MenuTarget | null; // null hides the menu
  isHard: boolean;
  onToggleHard: () => void;
  onClose: () => void;
};

// Menu shown on long press of a word.
export default function WordMenu({
  target,
  isHard,
  onToggleHard,
  onClose,
}: Props) {
  const copy = () => {
    Clipboard.setString(target?.text ?? '');
    onClose();
  };

  const toggleHard = () => {
    onToggleHard();
    onClose();
  };

  // The other side of the word, shown under the title.
  const other =
    target && target.text === target.word.main
      ? target.word.translation
      : target?.word.main;

  return (
    <Dialog open={target !== null} onOpenChange={open => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="pr-6 text-2xl">{target?.text}</DialogTitle>
          {other ? <DialogDescription>{other}</DialogDescription> : null}
        </DialogHeader>
        <View className="gap-2">
          <Button variant="outline" onPress={copy}>
            <Icon as={Copy} size={16} />
            <Text>Копиране</Text>
          </Button>
          <Button onPress={toggleHard}>
            <Icon as={isHard ? StarOff : Star} size={16} />
            <Text>{isHard ? 'Махни от трудни думи' : 'Добави към трудни думи'}</Text>
          </Button>
        </View>
      </DialogContent>
    </Dialog>
  );
}
