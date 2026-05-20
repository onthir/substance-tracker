import { format, isFuture, isToday, parse, startOfDay } from 'date-fns';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInRight, Layout } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SubstanceGrid } from '@/components/substance-grid';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { palette } from '@/constants/theme';
import type { EntryWithSubstance } from '@/db/types';
import { useAppStore } from '@/store/useAppStore';

export default function DayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const entries = useAppStore((s) => s.entries);
  const deleteEntry = useAppStore((s) => s.deleteEntry);

  const parsedDate = useMemo(() => {
    if (!date) return null;
    const d = parse(date, 'yyyy-MM-dd', new Date());
    return isNaN(d.getTime()) ? null : startOfDay(d);
  }, [date]);

  const dayEntries = useMemo(() => {
    if (!parsedDate) return [] as EntryWithSubstance[];
    const start = parsedDate.getTime();
    const end = start + 86_400_000;
    return entries
      .filter((e) => e.usedAt >= start && e.usedAt < end)
      .sort((a, b) => a.usedAt - b.usedAt);
  }, [entries, parsedDate]);

  if (!parsedDate) {
    return (
      <View style={styles.root}>
        <Stack.Screen options={{ title: 'Day' }} />
        <Text style={styles.errorText}>Bad date.</Text>
      </View>
    );
  }

  const dateIsFuture = isFuture(parsedDate) && !isToday(parsedDate);
  const headerLabel = isToday(parsedDate) ? 'Today' : format(parsedDate, 'EEEE');
  const dateLabel = format(parsedDate, 'MMM d, yyyy');
  const totalAmount = dayEntries.reduce((sum, e) => sum + e.amount, 0);

  const handleDelete = (entryId: number) => {
    Alert.alert('Delete this entry?', 'Cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteEntry(entryId),
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ title: format(parsedDate, 'MMM d') }} />
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 80,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>{headerLabel.toUpperCase()}</Text>
          <Text style={styles.dateTitle}>{dateLabel}</Text>
          <Text style={styles.stat}>
            {dayEntries.length === 0
              ? 'No entries.'
              : `${dayEntries.length} entr${dayEntries.length === 1 ? 'y' : 'ies'} · ${
                  totalAmount % 1 === 0
                    ? totalAmount.toFixed(0)
                    : totalAmount.toFixed(1)
                } total`}
          </Text>
        </View>

        {dayEntries.length > 0 ? (
          <View style={styles.entriesList}>
            {dayEntries.map((e, i) => (
              <Animated.View
                key={e.id}
                entering={FadeInRight.delay(i * 40).springify().damping(18)}
                layout={Layout.springify()}
                style={styles.entryRow}>
                <Text style={styles.entryEmoji}>{e.substance.emoji ?? '✨'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.entryName}>
                    {e.amount % 1 === 0 ? e.amount.toFixed(0) : e.amount.toFixed(1)}{' '}
                    {e.substance.unit} · {e.substance.name}
                  </Text>
                  {e.note ? (
                    <Text style={styles.entryNote}>{e.note}</Text>
                  ) : null}
                  <Text style={styles.entryTime}>
                    {format(new Date(e.usedAt), 'h:mm a')}
                  </Text>
                </View>
                <Pressable
                  onPress={() => handleDelete(e.id)}
                  hitSlop={10}
                  style={styles.trashBtn}>
                  <IconSymbol name="trash.fill" size={18} color={palette.red} />
                </Pressable>
              </Animated.View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {dateIsFuture
                ? "Nothing yet — this day hasn't happened."
                : 'Nothing tracked for this day.'}
            </Text>
          </View>
        )}

        {!dateIsFuture ? (
          <View style={styles.addSection}>
            <Text style={styles.addLabel}>ADD TO THIS DAY</Text>
            <SubstanceGrid
              animate={false}
              emptyVariant="inline"
              onPick={(s) =>
                router.push({
                  pathname: '/modal',
                  params: {
                    substanceId: String(s.id),
                    date: format(parsedDate, 'yyyy-MM-dd'),
                  },
                })
              }
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  header: { marginBottom: 24, marginTop: 4 },
  eyebrow: {
    color: palette.pink,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  dateTitle: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 36,
    letterSpacing: -1,
  },
  stat: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    marginTop: 6,
  },
  entriesList: { gap: 10 },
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
    color: palette.textFaint,
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    letterSpacing: 0.4,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  trashBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.bg,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    padding: 28,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: palette.border,
    alignItems: 'center',
  },
  emptyText: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    textAlign: 'center',
  },
  errorText: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    marginTop: 80,
  },
  addSection: { marginTop: 36 },
  addLabel: {
    color: palette.textDim,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.6,
    marginBottom: 14,
  },
});
