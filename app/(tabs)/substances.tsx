import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SubstanceCard } from '@/components/substance-card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { palette } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export default function SubstancesScreen() {
  const substances = useAppStore((s) => s.substances);
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR ROSTER</Text>
        <Text style={styles.title}>Substances</Text>
        <Text style={styles.sub}>
          The cast of characters in your beautiful mess.
        </Text>
      </View>

      <View style={styles.grid}>
        {substances.map((s) => (
          <SubstanceCard
            key={s.id}
            substance={s}
            onPress={() =>
              router.push({ pathname: '/edit-substance', params: { id: String(s.id) } })
            }
          />
        ))}
        <Pressable
          onPress={() => router.push('/edit-substance')}
          style={styles.addCard}>
          <IconSymbol name="plus" size={36} color={palette.textDim} />
          <Text style={styles.addLabel}>New</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 24,
    marginTop: 4,
  },
  eyebrow: {
    color: palette.pink,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 1.6,
    marginBottom: 8,
  },
  title: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 40,
    letterSpacing: -1,
  },
  sub: {
    color: palette.textDim,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    marginTop: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
  },
  addCard: {
    width: 132,
    height: 132,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: palette.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: {
    color: palette.textDim,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    marginTop: 4,
    letterSpacing: 0.5,
  },
});
