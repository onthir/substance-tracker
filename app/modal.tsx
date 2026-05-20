import { format, isToday } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { palette } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

function parseDateParam(d: string | undefined): number {
  if (!d) return Date.now();
  const parts = d.split('-').map((p) => parseInt(p, 10));
  if (parts.length !== 3 || parts.some(isNaN)) return Date.now();
  const [y, m, day] = parts;
  const date = new Date(y, m - 1, day, 12, 0, 0, 0);
  if (isToday(date)) return Date.now();
  return date.getTime();
}

export default function LogModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { substanceId, date } = useLocalSearchParams<{
    substanceId?: string;
    date?: string;
  }>();
  const sid = substanceId ? parseInt(substanceId, 10) : null;

  const substance = useAppStore((s) =>
    sid === null ? null : s.substances.find((x) => x.id === sid) ?? null,
  );
  const addEntry = useAppStore((s) => s.addEntry);

  const [amount, setAmount] = useState(1);
  const [note, setNote] = useState('');
  const usedAt = useMemo(() => parseDateParam(date), [date]);

  if (!substance) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 40 }]}>
        <Text style={styles.emptyText}>No substance selected.</Text>
        <Pressable onPress={() => router.back()} style={styles.dismissBtn}>
          <Text style={styles.dismissBtnText}>Close</Text>
        </Pressable>
      </View>
    );
  }

  const stepDown = () => setAmount((a) => Math.max(0.5, +(a - 0.5).toFixed(2)));
  const stepUp = () => setAmount((a) => +(a + 0.5).toFixed(2));

  const handleLog = () => {
    addEntry({
      substanceId: substance.id,
      amount,
      note: note.trim() || null,
      usedAt,
    });
    router.back();
  };

  const usedDate = new Date(usedAt);
  const timeLabel = isToday(usedDate)
    ? `${usedDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · just now`
    : format(usedDate, "EEEE, MMM d");

  return (
    <View style={styles.root}>
      <View style={styles.heroWrap}>
        <LinearGradient
          colors={[substance.colorA, substance.colorB]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}>
          <Text style={styles.heroEmoji}>{substance.emoji ?? '✨'}</Text>
        </LinearGradient>
        <Text style={styles.heroName}>{substance.name}</Text>
        <Text style={styles.heroTime}>{timeLabel}</Text>
      </View>

      <View style={styles.stepperRow}>
        <Pressable onPress={stepDown} style={styles.stepBtn}>
          <IconSymbol name="minus" size={28} color={palette.text} />
        </Pressable>
        <View style={styles.amountWrap}>
          <Text style={styles.amount}>
            {amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(1)}
          </Text>
          <Text style={styles.amountUnit}>{substance.unit}</Text>
        </View>
        <Pressable onPress={stepUp} style={styles.stepBtn}>
          <IconSymbol name="plus" size={28} color={palette.text} />
        </Pressable>
      </View>

      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Notes — context, mood, anything to remember…"
        placeholderTextColor={palette.textFaint}
        multiline
        style={styles.note}
      />

      <View style={{ flex: 1 }} />

      <Pressable
        onPress={handleLog}
        style={[styles.logBtn, { marginBottom: insets.bottom + 8 }]}>
        <Text style={styles.logBtnText}>Log it</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  heroWrap: {
    alignItems: 'center',
    marginTop: 20,
  },
  hero: {
    width: 160,
    height: 160,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 22,
    elevation: 14,
  },
  heroEmoji: { fontSize: 76 },
  heroName: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
    marginTop: 18,
  },
  heroTime: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    marginTop: 4,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 36,
  },
  stepBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: palette.bgElevated,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountWrap: {
    flex: 1,
    alignItems: 'center',
  },
  amount: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 72,
    lineHeight: 76,
  },
  amountUnit: {
    color: palette.textDim,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    letterSpacing: 1.2,
    marginTop: -2,
    textTransform: 'uppercase',
  },
  note: {
    marginTop: 28,
    backgroundColor: palette.bgElevated,
    color: palette.text,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 80,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    textAlignVertical: 'top',
  },
  logBtn: {
    backgroundColor: palette.pink,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  logBtnText: {
    color: palette.bg,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    letterSpacing: 0.4,
  },
  emptyText: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    marginTop: 80,
  },
  dismissBtn: {
    marginTop: 24,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: palette.bgElevated,
  },
  dismissBtnText: {
    color: palette.text,
    fontFamily: 'Inter_600SemiBold',
  },
});
