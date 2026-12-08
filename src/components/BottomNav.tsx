import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, HospitalIcon, Home as HomeIcon, Phone } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors } from '../theme';

export type NavTab = 'Home' | 'Hospitals' | 'FirstAid' | 'Contacts';

type Props = {
  active: NavTab;
  fullName?: string;
};

const TABS: { key: NavTab; label: string; icon: LucideIcon }[] = [
  { key: 'Home', label: 'Home', icon: HomeIcon },
  { key: 'Hospitals', label: 'Hospitals', icon: HospitalIcon },
  { key: 'FirstAid', label: 'First Aid', icon: BookOpen },
  { key: 'Contacts', label: 'Contacts', icon: Phone },
];

const SCREEN_NAME: Record<NavTab, string> = {
  Home: 'Home',
  Hospitals: 'HospitalMap',
  FirstAid: 'FirstAid',
  Contacts: 'Contacts',
};

// One bottom navigation bar shared by every main screen (Figma: Bottom Nav).
export default function BottomNav({ active, fullName = 'User' }: Props) {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  function go(tab: NavTab) {
    if (tab === active) return;

    if (tab === 'Contacts') {
      // TODO: replace with navigation once the Contacts screen exists.
      Alert.alert('Contacts', 'The Contacts feature is not yet available.');
      return;
    }

    const params = { full_name: fullName };
    // Tabs behave like top-level pages: Home is always at the bottom of the stack,
    // so the back button never piles up screens.
    const routes =
      tab === 'Home'
        ? [{ name: 'Home', params }]
        : [{ name: 'Home', params }, { name: SCREEN_NAME[tab], params }];

    navigation.reset({ index: routes.length - 1, routes });
  }

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
      {TABS.map(({ key, label, icon: Icon }) => {
        const isActive = key === active;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={label}
            onPress={() => go(key)}
            style={styles.item}
          >
            <Icon size={24} color={isActive ? colors.primary : colors.muted} />
            <Text style={isActive ? styles.active : styles.text}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: 10,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  active: { fontSize: 12, fontWeight: '600', color: colors.primary },
  text: { fontSize: 12, fontWeight: '500', color: colors.muted },
});