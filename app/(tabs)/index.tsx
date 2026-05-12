import { format, startOfDay } from 'date-fns';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SubstanceGrid } from '@/components/substance-grid';
import { palette } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

function streakBlurb(days: number, usedToday: boolean) {
  if (usedToday) return 'Day 0. Classic.';
  if (days === Infinity) return 'Pristine. Suspicious.';
  if (days === 0) return 'A fresh start, sort of.';
  if (days === 1) return 'One whole day. Hero.';
  if (days < 7) return `${days} days. Not bad, you menace.`;
  if (days < 30) return `${days} days. Genuinely impressive.`;
  return `${days} days. Who even are you.`;
}

export default function TodayScreen() {
  const router = useRouter();
  const entries = useAppStore((s) => s.entries);

  const { todayEntries, streakDays, usedToday } = useMemo(() => {
    const startToday = startOfDay(new Date()).getTime();
    const todays = entries.filter((e) => e.usedAt >= startToday);
    const lastEntry = entries[0];
    let days: number;
    if (!lastEntry) {
      days = Infinity;
    } else {
      const last = startOfDay(new Date(lastEntry.usedAt)).getTime();
      const today = startOfDay(new Date()).getTime();
      days = Math.max(0, Math.floor((today - last) / 86_400_000));
    }
    return {
      todayEntries: todays,
      streakDays: days,
      usedToday: todays.length > 0,
    };
  }, [entries]);

  const today = new Date();

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>
          {format(today, 'EEEE').toUpperCase()} · {format(today, 'MMM d')}
        </Text>
        <Text style={styles.streakNumber}>
          {streakDays === Infinity ? '∞' : streakDays}
        </Text>
        <Text style={styles.streakLabel}>
          {streakDays === Infinity ? 'days clean' : 'days since last'}
        </Text>
        <Text style={styles.streakBlurb}>{streakBlurb(streakDays, usedToday)}</Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>What are we doing today</Text>
      </View>

      <SubstanceGrid
        onPick={(s) =>
          router.push({
            pathname: '/modal',
            params: { substanceId: String(s.id) },
          })
        }
      />

      {todayEntries.length > 0 ? (
        <View style={styles.entriesSection}>
          <Text style={styles.sectionTitle}>Today&apos;s receipts</Text>
          {todayEntries.map((e) => (
            <View key={e.id} style={styles.entryRow}>
              <Text style={styles.entryEmoji}>{e.substance.emoji ?? '✨'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.entryName}>
                  {e.amount % 1 === 0 ? e.amount.toFixed(0) : e.amount.toFixed(1)}{' '}
                  {e.substance.unit} · {e.substance.name}
                </Text>
                {e.note ? <Text style={styles.entryNote}>{e.note}</Text> : null}
              </View>
              <Text style={styles.entryTime}>
                {format(new Date(e.usedAt), 'h:mm a')}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 36,
    marginTop: 4,
  },
  eyebrow: {
    color: palette.pink,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 1.6,
  },
  streakNumber: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 120,
    lineHeight: 120,
    letterSpacing: -4,
    marginTop: 8,
  },
  streakLabel: {
    color: palette.textDim,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginTop: -4,
  },
  streakBlurb: {
    color: palette.text,
    fontFamily: 'Inter_500Medium',
    fontSize: 16,
    marginTop: 14,
    opacity: 0.85,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 22,
    letterSpacing: -0.4,
  },
  entriesSection: {
    marginTop: 40,
    gap: 12,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.bgElevated,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  entryEmoji: { fontSize: 28 },
  entryName: {
    color: palette.text,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
  },
  entryNote: {
    color: palette.textDim,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginTop: 2,
  },
  entryTime: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
});
