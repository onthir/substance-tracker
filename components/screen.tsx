import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/theme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
};

export function Screen({ children, scroll = true, padded = true }: Props) {
  const insets = useSafeAreaInsets();
  const content = (
    <View
      style={[
        padded && styles.padded,
        { paddingTop: insets.top + 8 },
      ]}>
      {children}
    </View>
  );
  if (scroll) {
    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}>
        {content}
      </ScrollView>
    );
  }
  return <View style={styles.root}>{content}</View>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  padded: {
    paddingHorizontal: 20,
  },
});
