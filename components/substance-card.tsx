import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { palette } from '@/constants/theme';
import type { Substance } from '@/db/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  substance: Substance;
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  onPress?: () => void;
  onLongPress?: () => void;
};

export function SubstanceCard({
  substance,
  size = 'md',
  subtitle,
  onPress,
  onLongPress,
}: Props) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const dim = size === 'sm' ? 96 : size === 'lg' ? 168 : 132;
  const emojiSize = size === 'sm' ? 38 : size === 'lg' ? 64 : 52;
  const titleSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 17;

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        scale.value = withSpring(0.94, { damping: 18, stiffness: 350 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 200 });
      }}
      style={[{ width: dim }, animatedStyle]}>
      <LinearGradient
        colors={[substance.colorA, substance.colorB]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, { height: dim }]}>
        <View style={styles.emojiWrap}>
          <Text style={{ fontSize: emojiSize }}>
            {substance.emoji ?? '✨'}
          </Text>
        </View>
      </LinearGradient>
      <Text
        numberOfLines={1}
        style={[styles.title, { fontSize: titleSize }]}>
        {substance.name}
      </Text>
      {subtitle ? (
        <Text numberOfLines={1} style={styles.subtitle}>
          {subtitle}
        </Text>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  emojiWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  title: {
    color: palette.text,
    fontFamily: 'SpaceGrotesk_700Bold',
    marginTop: 10,
    marginLeft: 4,
  },
  subtitle: {
    color: palette.textDim,
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    marginTop: 2,
    marginLeft: 4,
  },
});
