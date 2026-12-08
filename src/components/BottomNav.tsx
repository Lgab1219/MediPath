import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, HospitalIcon, Home as HomeIcon, Phone } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors } from '../theme';

// Keys must match the Tab.Screen names in Step 3
const TABS: Record<string, { label: string; icon: LucideIcon }> = {
  Home: { label: 'Home', icon: HomeIcon },
  HospitalMap: { label: 'Hospitals', icon: HospitalIcon },
  FirstAid: { label: 'First Aid', icon: BookOpen },
  Contacts: { label: 'Contacts', icon: Phone },
};

export default function BottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;

        const isActive = state.index === index;
        const Icon = tab.icon;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isActive && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            onPress={onPress}
            style={styles.item}
          >
            <Icon size={24} color={isActive ? colors.primary : colors.muted} />
            <Text style={isActive ? styles.active : styles.text}>{tab.label}</Text>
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
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  active: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
});