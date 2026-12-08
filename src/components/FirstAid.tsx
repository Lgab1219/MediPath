import { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Activity,
  Droplet,
  Flame,
  Heart,
  Phone,
  Search,
  TriangleAlert,
  Wind,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import BottomNav from './BottomNav';
import ConnectivityPill from './ConnectivityPill';
import { colors, radius } from '../theme';

type Guide = {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tone: 'red' | 'teal';
};

// Life-threatening guides are red, the rest are teal (as in the design).
const GUIDES: Guide[] = [
  { id: 'cpr', title: 'CPR', subtitle: 'Not breathing', icon: Activity, tone: 'red' },
  { id: 'choking', title: 'Choking', subtitle: 'Cannot speak or cough', icon: Wind, tone: 'red' },
  { id: 'bleeding', title: 'Severe Bleeding', subtitle: 'Stop the blood', icon: Droplet, tone: 'red' },
  { id: 'burns', title: 'Burns', subtitle: 'Cool and cover', icon: Flame, tone: 'teal' },
  { id: 'fainting', title: 'Fainting', subtitle: 'Person collapsed', icon: Heart, tone: 'teal' },
  { id: 'fractures', title: 'Fractures', subtitle: 'Keep still, support', icon: TriangleAlert, tone: 'teal' },
];

function FirstAid() {
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const fullName: string = route.params?.full_name || 'User';

  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GUIDES;
    return GUIDES.filter(
      (g) => g.title.toLowerCase().includes(q) || g.subtitle.toLowerCase().includes(q)
    );
  }, [query]);

  function openGuide(guide: Guide) {
    // TODO: navigate to the guide's step-by-step page once it's built.
    Alert.alert(guide.title, 'This first aid guide is not yet connected.');
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 8 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ gap: 2 }}>
            <Text style={styles.title}>First Aid Guide</Text>
            <Text style={styles.subtitle}>Saved on your phone</Text>
          </View>

          <ConnectivityPill online />
        </View>

        <View style={styles.content}>
          {/* 911 reminder */}
          <View style={styles.reminder}>
            <Phone size={18} color={colors.primary} />
            <Text style={styles.reminderText}>
              Red guides are life-threatening. Call 911 first, then follow the steps.
            </Text>
          </View>

          {/* Search */}
          <View style={styles.search}>
            <Search size={18} color={colors.muted} />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Search, e.g. choking"
              placeholderTextColor={colors.muted}
              autoCorrect={false}
              returnKeyType="search"
            />
          </View>

          {/* Emergency grid */}
          <View style={styles.grid}>
            {filtered.map((g) => {
              const Icon = g.icon;
              const red = g.tone === 'red';
              return (
                <Pressable
                  key={g.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${g.title}. ${g.subtitle}`}
                  onPress={() => openGuide(g)}
                  style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}
                >
                  <View
                    style={[
                      styles.tileIcon,
                      { backgroundColor: red ? colors.primarySoft : colors.tealSoft },
                    ]}
                  >
                    <Icon size={24} color={red ? colors.primary : colors.teal} />
                  </View>
                  <Text style={styles.tileTitle}>{g.title}</Text>
                  <Text style={styles.tileSub}>{g.subtitle}</Text>
                </Pressable>
              );
            })}
          </View>

          {filtered.length === 0 && (
            <Text style={styles.emptyText}>No guides match “{query.trim()}”.</Text>
          )}
        </View>
      </ScrollView>

      <BottomNav active="FirstAid" fullName={fullName} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingBottom: 24 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.navy },
  subtitle: { fontSize: 13, color: colors.muted },

  content: { paddingHorizontal: 16, paddingVertical: 6, gap: 10 },

  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.button,
    backgroundColor: colors.primarySoft,
  },
  reminderText: { flex: 1, fontSize: 13, fontWeight: '500', lineHeight: 18, color: colors.navy },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.navy, paddingVertical: 12 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  tile: {
    width: '48%',
    gap: 10,
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: { fontSize: 15, fontWeight: '600', color: colors.navy },
  tileSub: { fontSize: 13, color: colors.muted },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: 'center', paddingVertical: 12 },

});

export default FirstAid;