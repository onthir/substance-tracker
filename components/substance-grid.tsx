import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { SubstanceCard } from '@/components/substance-card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { palette } from '@/constants/theme';
import type { Substance } from '@/db/types';
import { useAppStore } from '@/store/useAppStore';

type Props = {
  onPick: (s: Substance) => void;
  animate?: boolean;
  emptyVariant?: 'big' | 'inline';
};

export function SubstanceGrid({ onPick, animate = true, emptyVariant = 'big' }: Props) {
  const substances = useAppStore((s) => s.substances);
  const router = useRouter();

  if (substances.length === 0) {
    if (emptyVariant === 'inline') {
      return (
        <Pressable
          onPress={() => router.push('/edit-substance')}
          style={styles.inlineEmpty}>
          <IconSymbol name="plus" size={22} color={palette.pink} />
          <Text style={styles.inlineEmptyText}>Add your first substance</Text>
        </Pressable>
      );
    }
    return (
      <Pressable
        onPress={() => router.push('/edit-substance')}
        style={styles.bigEmpty}>
        <IconSymbol name="plus.circle.fill" size={42} color={palette.pink} />
        <Text style={styles.bigEmptyTitle}>No substances yet</Text>
        <Text style={styles.bigEmptySub}>Add your first one to start logging.</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.grid}>
      {substances.map((s, i) => {
        const card = <SubstanceCard substance={s} onPress={() => onPick(s)} />;
        if (!animate) {
          return <View key={s.id}>{card}</View>;
        }
        return (
          <Animated.View
            key={s.id}
            entering={FadeInDown.delay(i * 60).springify().damping(16)}>
            {card}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
  },
  bigEmpty: {
    alignItems: 'center',
    padding: 32,
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: palette.border,
  },
  bigEmptyTitle: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    marginTop: 12,
  },
  bigEmptySub: {
    color: palette.textDim,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    marginTop: 4,
  },
  inlineEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: palette.border,
  },
  inlineEmptyText: {
    color: palette.text,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
});
