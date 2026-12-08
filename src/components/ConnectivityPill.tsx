import { View, Text, StyleSheet } from 'react-native';
import { Wifi, WifiOff } from 'lucide-react-native';
import { colors, radius } from '../theme';

type Props = { online?: boolean };

// Online / Offline pill used in the header of every main screen (Figma: Connectivity Pill).
export default function ConnectivityPill({ online = true }: Props) {
  const Icon = online ? Wifi : WifiOff;
  return (
    <View style={[styles.pill, { backgroundColor: online ? colors.successSoft : colors.warningSoft }]}>
      <Icon size={14} color={online ? colors.success : colors.warning} />
      <Text style={[styles.text, { color: online ? colors.navy : colors.warning }]}>
        {online ? 'Online' : 'Offline mode'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  text: { fontSize: 12, fontWeight: '600' },
});