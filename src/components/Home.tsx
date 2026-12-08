import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StaticScreenProps } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, BookOpen, ChevronRight, HospitalIcon, Phone } from 'lucide-react-native';
import BottomNav from './BottomNav';
import ConnectivityPill from './ConnectivityPill';
import { colors, radius } from '../theme';

type Props = StaticScreenProps<{ full_name: string }>;

function Home({ route }: Props) {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const fullName = route.params?.full_name || 'User';
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function startHold() {
    if (timer.current) clearTimeout(timer.current);

    setHolding(true);
    setConfirmed(false);

    timer.current = setTimeout(() => {
      setHolding(false);
      setConfirmed(true);
      timer.current = null;

      Alert.alert('SOS Demo', 'This is a demo only. No responders were notified.', [
        { text: 'Close', style: 'cancel' },
      ]);
    }, 2000);
  }

  function cancelHold() {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setHolding(false);
  }

  const openHospitals = () => navigation.navigate('HospitalMap', { full_name: fullName });
  const openFirstAid = () => navigation.navigate('FirstAid', { full_name: fullName });

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 8 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.brand}>MediPath</Text>
            <Text style={styles.location}>Brgy. San Isidro Labrador 2</Text>
          </View>

          <View style={styles.headerRight}>
            <ConnectivityPill online />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              style={styles.avatar}
              onPress={() => navigation.navigate('Profile', { full_name: fullName })}
            >
              <Text style={styles.avatarText}>{initials}</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.content}>
          {/* SOS CARD */}
          <View style={styles.sosCard}>
            <View style={[styles.sosRing, holding && styles.sosRingActive]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="SOS. Press and hold for 2 seconds."
                onPressIn={startHold}
                onPressOut={cancelHold}
                style={styles.sosButton}
              >
                <Text style={styles.sosText}>SOS</Text>
                <Text style={styles.sosHint}>{holding ? 'Keep holding...' : 'Hold 2 sec'}</Text>
              </Pressable>
            </View>
            <Text style={styles.sosCaption}>
              Press and hold to alert responders. Your location is shared when online.
            </Text>
          </View>

          {/* QUICK CALLS */}
          <View style={styles.callRow}>
            <Pressable
              style={styles.call911}
              onPress={() => Alert.alert('Call 911', 'Direct 911 calling is not yet integrated.')}
            >
              <Phone size={18} color="#FFFFFF" />
              <Text style={styles.call911Text}>Call 911</Text>
            </Pressable>

            <Pressable
              style={styles.callBarangay}
              onPress={() =>
                Alert.alert('Call Barangay', 'Barangay contact integration is not yet available.')
              }
            >
              <Phone size={18} color={colors.teal} />
              <Text style={styles.callBarangayText}>Call Barangay</Text>
            </Pressable>
          </View>

          {/* TILES */}
          <View style={styles.tiles}>
            <Pressable style={styles.tile} onPress={openHospitals}>
              <View style={styles.tileIcon}>
                <HospitalIcon size={26} color="#FFFFFF" />
              </View>
              <Text style={styles.tileTitle}>Nearest Hospital</Text>
              <Text style={styles.tileSub}>Works offline</Text>
            </Pressable>

            <Pressable style={styles.tile} onPress={openFirstAid}>
              <View style={styles.tileIcon}>
                <BookOpen size={26} color="#FFFFFF" />
              </View>
              <Text style={styles.tileTitle}>First Aid Guide</Text>
              <Text style={styles.tileSub}>Step by step</Text>
            </Pressable>
          </View>

          {/* LIST ROWS */}
          <Pressable
            style={styles.row}
            onPress={() => Alert.alert('Contacts', 'The Contacts feature is not yet available.')}
          >
            <View style={styles.rowIcon}>
              <Phone size={18} color={colors.teal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Contacts</Text>
              <Text style={styles.rowSub}>911 and barangay</Text>
            </View>
            <ChevronRight size={18} color={colors.muted} />
          </Pressable>

          <Pressable
            style={styles.row}
            onPress={() =>
              Alert.alert('Saved Requests', 'The Saved Requests feature is not yet available.')
            }
          >
            <View style={styles.rowIcon}>
              <Bell size={18} color={colors.teal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Saved Requests</Text>
              <Text style={styles.rowSub}>Your request history</Text>
            </View>
            <ChevronRight size={18} color={colors.muted} />
          </Pressable>

          {confirmed && (
            <Text style={styles.demoNote}>Demo interaction only — no responders were notified.</Text>
          )}
        </View>
      </ScrollView>

      <BottomNav active="Home" fullName={fullName} />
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
  brand: { fontSize: 24, fontWeight: '700', color: colors.navy },
  location: { fontSize: 13, color: colors.muted },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },

  content: { paddingHorizontal: 16, paddingVertical: 6, gap: 12 },

  sosCard: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: radius.large,
    backgroundColor: colors.primary,
  },
  sosRing: {
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosRingActive: { backgroundColor: 'rgba(255,255,255,0.4)' },
  sosButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  sosText: { fontSize: 30, fontWeight: '800', color: colors.primary },
  sosHint: { fontSize: 12, fontWeight: '500', color: colors.navy },
  sosCaption: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    color: '#FFFFFF',
  },

  callRow: { flexDirection: 'row', gap: 12 },
  call911: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: radius.button,
    backgroundColor: colors.navy,
  },
  call911Text: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  callBarangay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.teal,
  },
  callBarangayText: { fontSize: 15, fontWeight: '600', color: colors.teal },

  tiles: { flexDirection: 'row', gap: 12 },
  tile: {
    flex: 1,
    gap: 10,
    padding: 16,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: { fontSize: 15, fontWeight: '600', color: colors.navy },
  tileSub: { fontSize: 13, color: colors.muted },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 14, fontWeight: '600', color: colors.navy },
  rowSub: { fontSize: 12, color: colors.muted },

  demoNote: { fontSize: 12, color: colors.muted, textAlign: 'center' },
});

export default Home;