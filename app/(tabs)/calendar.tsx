import { addDays, format, startOfDay, startOfWeek, subWeeks } from 'date-fns';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Screen } from '@/components/screen';
import { palette } from '@/constants/theme';
import { countEntriesPerDay } from '@/db/queries';
import { useAppStore } from '@/store/useAppStore';

const WEEKS = 12;
const CELL = 14;
const GAP = 4;

function intensityColor(n: number, isFuture: boolean): string {
  if (isFuture) return 'transparent';
  if (n === 0) return palette.heat0;
  if (n === 1) return palette.heat1;
  if (n === 2) return palette.heat2;
  if (n === 3) return palette.heat3;
  return palette.heat4;
}

export default function CalendarScreen() {
  const router = useRouter();
  const entries = useAppStore((s) => s.entries);

  const { cells, monthLabels, monthlyTotal, streakDays, usedToday } = useMemo(() => {
    const today = startOfDay(new Date());
    const start = startOfWeek(subWeeks(today, WEEKS - 1), { weekStartsOn: 0 });
    const end = addDays(start, WEEKS * 7);
    const counts = countEntriesPerDay({
      fromMs: start.getTime(),
      toMs: end.getTime() + 86_400_000,
    });

    const grid: {
      date: Date;
      key: string;
      count: number;
      isFuture: boolean;
    }[] = [];
    for (let w = 0; w < WEEKS; w++) {
      for (let d = 0; d < 7; d++) {
        const date = addDays(start, w * 7 + d);
        const key = format(date, 'yyyy-MM-dd');
        grid.push({
          date,
          key,
          count: counts.get(key) ?? 0,
          isFuture: date.getTime() > today.getTime(),
        });
      }
    }

    const monthCols: { col: number; label: string }[] = [];
    let lastMonth = -1;
    for (let w = 0; w < WEEKS; w++) {
      const first = addDays(start, w * 7);
      if (first.getMonth() !== lastMonth) {
        monthCols.push({ col: w, label: format(first, 'MMM') });
        lastMonth = first.getMonth();
      }
    }

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
    const monthTotal = entries.filter((e) => e.usedAt >= monthStart).length;

    const lastEntry = entries[0];
    const usedTodayFlag =
      !!lastEntry && lastEntry.usedAt >= today.getTime();
    let days: number;
    if (!lastEntry) days = Infinity;
    else {
      const last = startOfDay(new Date(lastEntry.usedAt)).getTime();
      days = Math.max(0, Math.floor((today.getTime() - last) / 86_400_000));
    }

    return {
      cells: grid,
      monthLabels: monthCols,
      monthlyTotal: monthTotal,
      streakDays: days,
      usedToday: usedTodayFlag,
    };
  }, [entries]);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>THE TAPE</Text>
        <Text style={styles.title}>Calendar</Text>
      </View>

      <View style={styles.statsRow}>
        <Stat
          label="days since"
          value={streakDays === Infinity ? '∞' : String(streakDays)}
          tint={usedToday ? palette.red : palette.lime}
        />
        <Stat
          label="this month"
          value={String(monthlyTotal)}
          tint={palette.cyan}
        />
        <Stat
          label="all time"
          value={String(entries.length)}
          tint={palette.yellow}
        />
      </View>

      <View style={styles.heatmapSection}>
        <View style={styles.monthLabelsRow}>
          {monthLabels.map((m) => (
            <Text
              key={`${m.col}-${m.label}`}
              style={[
                styles.monthLabel,
                { left: m.col * (CELL + GAP) + 24 },
              ]}>
              {m.label}
            </Text>
          ))}
        </View>
        <View style={styles.heatmapRow}>
          <View style={styles.dayLabels}>
            {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((d, i) => (
              <Text key={i} style={[styles.dayLabel, { height: CELL + GAP }]}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.grid}>
            {Array.from({ length: WEEKS }).map((_, w) => (
              <View key={w} style={styles.weekCol}>
                {Array.from({ length: 7 }).map((__, d) => {
                  const cell = cells[w * 7 + d];
                  return (
                    <Animated.View
                      key={cell.key}
                      entering={FadeIn.delay((w * 7 + d) * 4)}>
                      <Pressable
                        disabled={cell.isFuture}
                        hitSlop={2}
                        onPress={() =>
                          router.push({
                            pathname: '/day',
                            params: { date: cell.key },
                          })
                        }
                        style={({ pressed }) => [
                          styles.cell,
                          {
                            backgroundColor: intensityColor(
                              cell.count,
                              cell.isFuture,
                            ),
                            borderWidth: cell.isFuture ? 1 : 0,
                            borderColor: palette.border,
                            opacity: pressed ? 0.5 : 1,
                          },
                        ]}
                      />
                    </Animated.View>
                  );
                })}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.legend}>
          <Text style={styles.legendText}>Less</Text>
          {[palette.heat0, palette.heat1, palette.heat2, palette.heat3, palette.heat4].map(
            (c) => (
              <View key={c} style={[styles.legendCell, { backgroundColor: c }]} />
            ),
          )}
          <Text style={styles.legendText}>More</Text>
        </View>
      </View>

      {entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            No data yet. The grid fills in as you log.
          </Text>
        </View>
      ) : (
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent entries</Text>
          {entries.slice(0, 10).map((e) => (
            <Pressable
              key={e.id}
              onPress={() =>
                router.push({
                  pathname: '/day',
                  params: { date: format(new Date(e.usedAt), 'yyyy-MM-dd') },
                })
              }
              style={({ pressed }) => [
                styles.entryRow,
                pressed && { opacity: 0.7 },
              ]}>
              <Text style={styles.entryEmoji}>{e.substance.emoji ?? '✨'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.entryName}>
                  {e.amount % 1 === 0 ? e.amount.toFixed(0) : e.amount.toFixed(1)}{' '}
                  {e.substance.unit} · {e.substance.name}
                </Text>
                {e.note ? <Text style={styles.entryNote}>{e.note}</Text> : null}
              </View>
              <Text style={styles.entryTime}>
                {format(new Date(e.usedAt), 'MMM d')}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

function Stat({
  label,
  value,
  tint,
}: {
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color: tint }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 24, marginTop: 4 },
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
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  stat: {
    flex: 1,
    backgroundColor: palette.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
  },
  statValue: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    letterSpacing: -0.6,
  },
  statLabel: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    letterSpacing: 0.6,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  heatmapSection: {
    backgroundColor: palette.bgElevated,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 16,
    marginBottom: 28,
  },
  monthLabelsRow: {
    height: 16,
    marginBottom: 4,
    position: 'relative',
  },
  monthLabel: {
    position: 'absolute',
    top: 0,
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    letterSpacing: 0.6,
  },
  heatmapRow: {
    flexDirection: 'row',
  },
  dayLabels: {
    width: 24,
    marginRight: 4,
    justifyContent: 'space-between',
  },
  dayLabel: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 9,
    letterSpacing: 0.4,
    textAlign: 'right',
    paddingTop: 2,
  },
  grid: {
    flexDirection: 'row',
    gap: GAP,
  },
  weekCol: {
    flexDirection: 'column',
    gap: GAP,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 3,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 14,
    gap: 4,
  },
  legendText: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    marginHorizontal: 4,
    letterSpacing: 0.4,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  sectionTitle: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 22,
    letterSpacing: -0.4,
    marginBottom: 12,
  },
  recentSection: {
    gap: 10,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.bgElevated,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 12,
  },
  entryEmoji: { fontSize: 24 },
  entryName: {
    color: palette.text,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  entryNote: {
    color: palette.textDim,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    marginTop: 2,
  },
  entryTime: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
  empty: {
    padding: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: palette.border,
    alignItems: 'center',
  },
  emptyText: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
});
