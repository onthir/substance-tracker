import { Stack } from 'expo-router';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { palette } from '@/constants/theme';

type Resource = {
  title: string;
  detail: string;
  url: string;
  scope: string;
};

const RESOURCES: Resource[] = [
  {
    title: 'Find a Helpline',
    detail: 'Global directory of free, confidential helplines by country.',
    url: 'https://findahelpline.com',
    scope: 'Worldwide',
  },
  {
    title: 'SAMHSA National Helpline',
    detail: '24/7 free, confidential treatment referral & information service.',
    url: 'tel:18006624357',
    scope: 'United States · 1-800-662-4357',
  },
  {
    title: 'FindTreatment.gov',
    detail: 'Confidential locator for substance use & mental health services.',
    url: 'https://findtreatment.gov',
    scope: 'United States',
  },
  {
    title: 'Crisis Text Line',
    detail: 'Text HOME to 741741 to connect with a counselor.',
    url: 'sms:741741?body=HOME',
    scope: 'US · UK · Canada · Ireland',
  },
];

export default function HelpScreen() {
  const insets = useSafeAreaInsets();

  const open = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <Stack.Screen options={{ title: 'Need support?' }} />
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 60,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>YOU&apos;RE NOT ALONE</Text>
          <Text style={styles.title}>Get support</Text>
          <Text style={styles.disclaimer}>
            SubsTrack is a self-tracking tool, not a treatment program. If
            you&apos;re worried about your relationship with a substance, the
            resources below connect you to trained, confidential help.
          </Text>
        </View>

        <View style={styles.list}>
          {RESOURCES.map((r) => (
            <Pressable
              key={r.title}
              onPress={() => open(r.url)}
              style={({ pressed }) => [
                styles.card,
                pressed && { opacity: 0.7 },
              ]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardScope}>{r.scope.toUpperCase()}</Text>
                <Text style={styles.cardTitle}>{r.title}</Text>
                <Text style={styles.cardDetail}>{r.detail}</Text>
              </View>
              <IconSymbol
                name="chevron.right"
                size={20}
                color={palette.textDim}
              />
            </Pressable>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            In immediate danger? Call your local emergency number.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 28, marginTop: 4 },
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
    fontSize: 36,
    letterSpacing: -1,
  },
  disclaimer: {
    color: palette.textDim,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 14,
  },
  list: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.bgElevated,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardScope: {
    color: palette.pink,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  cardTitle: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 17,
  },
  cardDetail: {
    color: palette.textDim,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  footer: {
    marginTop: 28,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.bg,
  },
  footerText: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    textAlign: 'center',
  },
});
