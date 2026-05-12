import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gradients, palette } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

const QUICK_EMOJI = ['🍺', '🍷', '🥃', '🍸', '🍾', '🌿', '🚬', '☕', '💊', '✨'];
const QUICK_UNITS = ['drinks', 'glasses', 'shots', 'beers', 'puffs', 'g', 'mg', 'pills'];

export default function EditSubstanceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const numericId = id ? parseInt(id, 10) : null;
  const isEdit = numericId !== null;

  const substance = useAppStore((s) =>
    numericId === null ? null : s.substances.find((x) => x.id === numericId) ?? null,
  );
  const addSubstance = useAppStore((s) => s.addSubstance);
  const updateSubstance = useAppStore((s) => s.updateSubstance);
  const deleteSubstance = useAppStore((s) => s.deleteSubstance);

  const [name, setName] = useState(substance?.name ?? '');
  const [emoji, setEmoji] = useState(substance?.emoji ?? '🍺');
  const [unit, setUnit] = useState(substance?.unit ?? 'drinks');
  const initialGradientIdx = useMemo(() => {
    if (!substance) return 0;
    const i = gradients.findIndex(
      (g) => g.a === substance.colorA && g.b === substance.colorB,
    );
    return i === -1 ? 0 : i;
  }, [substance]);
  const [gradientIdx, setGradientIdx] = useState(initialGradientIdx);

  const canSave = name.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    const g = gradients[gradientIdx];
    if (isEdit && numericId !== null) {
      updateSubstance(numericId, {
        name: name.trim(),
        emoji,
        unit: unit.trim() || 'unit',
        colorA: g.a,
        colorB: g.b,
      });
    } else {
      addSubstance({
        name: name.trim(),
        emoji,
        imageUri: null,
        unit: unit.trim() || 'unit',
        colorA: g.a,
        colorB: g.b,
      });
    }
    router.back();
  };

  const handleDelete = () => {
    if (numericId === null) return;
    Alert.alert(
      'Delete substance?',
      'This also removes every log entry for it. Cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteSubstance(numericId);
            router.back();
          },
        },
      ],
    );
  };

  const currentGradient = gradients[gradientIdx];

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <Stack.Screen
        options={{ title: isEdit ? 'Edit substance' : 'New substance' }}
      />
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 100,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.previewWrap}>
          <LinearGradient
            colors={[currentGradient.a, currentGradient.b]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.preview}>
            <Text style={styles.previewEmoji}>{emoji}</Text>
          </LinearGradient>
          <Text style={styles.previewName} numberOfLines={1}>
            {name || 'New substance'}
          </Text>
        </View>

        <Field label="Name">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Negroni"
            placeholderTextColor={palette.textFaint}
            style={styles.input}
            autoCapitalize="words"
          />
        </Field>

        <Field label="Icon">
          <View style={styles.chipRow}>
            {QUICK_EMOJI.map((e) => (
              <Pressable
                key={e}
                onPress={() => setEmoji(e)}
                style={[
                  styles.emojiChip,
                  emoji === e && styles.emojiChipSelected,
                ]}>
                <Text style={{ fontSize: 24 }}>{e}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={emoji}
            onChangeText={setEmoji}
            style={[styles.input, { marginTop: 10 }]}
            placeholder="Or paste an emoji"
            placeholderTextColor={palette.textFaint}
            maxLength={4}
          />
        </Field>

        <Field label="Unit">
          <View style={styles.chipRow}>
            {QUICK_UNITS.map((u) => (
              <Pressable
                key={u}
                onPress={() => setUnit(u)}
                style={[
                  styles.unitChip,
                  unit === u && styles.unitChipSelected,
                ]}>
                <Text
                  style={[
                    styles.unitChipText,
                    unit === u && styles.unitChipTextSelected,
                  ]}>
                  {u}
                </Text>
              </Pressable>
            ))}
          </View>
        </Field>

        <Field label="Color">
          <View style={styles.gradientRow}>
            {gradients.map((g, i) => (
              <Pressable
                key={`${g.a}-${g.b}`}
                onPress={() => setGradientIdx(i)}
                style={[
                  styles.gradientWrap,
                  i === gradientIdx && styles.gradientWrapSelected,
                ]}>
                <LinearGradient
                  colors={[g.a, g.b]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.gradientSwatch}
                />
              </Pressable>
            ))}
          </View>
        </Field>

        <Pressable
          onPress={handleSave}
          disabled={!canSave}
          style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}>
          <Text style={styles.saveBtnText}>
            {isEdit ? 'Save changes' : 'Add to roster'}
          </Text>
        </Pressable>

        {isEdit ? (
          <Pressable onPress={handleDelete} style={styles.deleteBtn}>
            <Text style={styles.deleteBtnText}>Delete substance</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 24 }}>
      <Text style={styles.fieldLabel}>{label.toUpperCase()}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  previewWrap: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  preview: {
    width: 140,
    height: 140,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 10,
  },
  previewEmoji: {
    fontSize: 64,
  },
  previewName: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 24,
    marginTop: 14,
  },
  fieldLabel: {
    color: palette.textDim,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.4,
    marginBottom: 10,
  },
  input: {
    backgroundColor: palette.bgElevated,
    color: palette.text,
    fontFamily: 'Inter_500Medium',
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emojiChip: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: palette.bgElevated,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiChipSelected: {
    borderColor: palette.pink,
    backgroundColor: palette.surface,
  },
  unitChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.bgElevated,
    borderWidth: 1,
    borderColor: palette.border,
  },
  unitChipSelected: {
    backgroundColor: palette.pink,
    borderColor: palette.pink,
  },
  unitChipText: {
    color: palette.textDim,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  unitChipTextSelected: {
    color: palette.bg,
  },
  gradientRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gradientWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    padding: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  gradientWrapSelected: {
    borderColor: palette.text,
  },
  gradientSwatch: {
    flex: 1,
    borderRadius: 12,
  },
  saveBtn: {
    marginTop: 36,
    backgroundColor: palette.pink,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.4,
  },
  saveBtnText: {
    color: palette.bg,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 16,
    letterSpacing: 0.4,
  },
  deleteBtn: {
    marginTop: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteBtnText: {
    color: palette.red,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
});
