
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { StaticScreenProps } from '@react-navigation/native';
import {
  HospitalIcon,
  Phone,
  RefreshCw,
  Users,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import BottomNav from './BottomNav';
import ConnectivityPill from './ConnectivityPill';
import { colors, radius } from '../theme';

type Props = StaticScreenProps<{ full_name: string }>;

type ContactItem = {
  id: string;
  title: string;
  subtitle: string;
  phoneNumber: string | null;
  icon: LucideIcon;
};

// Placeholder contact information.
// Only 911 has a configured number for now.
const CONTACTS: ContactItem[] = [
  {
    id: '911',
    title: '911 Emergency Hotline',
    subtitle: 'National hotline · free call',
    phoneNumber: '911',
    icon: Phone,
  },
  {
    id: 'barangay',
    title: 'Barangay Responders',
    subtitle: 'Barangay hotline',
    phoneNumber: null,
    icon: Users,
  },
  {
    id: 'eac',
    title: 'EAC Medical Center – Cavite',
    subtitle: 'Emergency room',
    phoneNumber: null,
    icon: HospitalIcon,
  },
  {
    id: 'health-center',
    title: 'Barangay Health Center',
    subtitle: 'Health center',
    phoneNumber: null,
    icon: HospitalIcon,
  },
];

function Contacts({ route }: Props) {
  const insets = useSafeAreaInsets();
  const fullName = route.params?.full_name || 'User';

  async function handleCall(contact: ContactItem) {
    if (!contact.phoneNumber) {
      Alert.alert(
        'Contact number not available',
        `The phone number for ${contact.title} is still a placeholder.`,
      );
      return;
    }

    try {
      await Linking.openURL(`tel:${contact.phoneNumber}`);
    } catch {
      Alert.alert('Unable to open phone', 'Please try calling again.');
    }
  }

  function handleSync() {
    Alert.alert(
      'Sync not connected yet',
      'Data synchronization will be connected in a future update.',
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Contacts</Text>
            <Text style={styles.subtitle}>Saved on your phone</Text>
          </View>

          <ConnectivityPill online={false} />
        </View>

        {/* CONTACT LIST AND SYNC CARD */}
        <View style={styles.content}>
          {CONTACTS.map((contact) => {
            const Icon = contact.icon;

            return (
              <View key={contact.id} style={styles.contactCard}>
                <View style={styles.contactIcon}>
                  <Icon size={24} color={colors.teal} />
                </View>

                <View style={styles.contactDetails}>
                  <Text style={styles.contactTitle}>
                    {contact.title}
                  </Text>
                  <Text style={styles.contactSubtitle}>
                    {contact.subtitle}
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Call ${contact.title}`}
                  onPress={() => handleCall(contact)}
                  style={({ pressed }) => [
                    styles.callButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Phone size={20} color={colors.surface} />
                </Pressable>
              </View>
            );
          })}

          {/* DATA SYNC */}
          <View style={styles.syncCard}>
            <View style={styles.syncHeader}>
              <RefreshCw size={18} color={colors.navy} />
              <Text style={styles.syncTitle}>Data sync</Text>
            </View>

            <Text style={styles.syncDescription}>
              Hospitals, map and first aid content are up to date.
              Last synced today, 9:20 AM.
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={handleSync}
              style={({ pressed }) => [
                styles.syncButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.syncButtonText}>Sync now</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <BottomNav active="Contacts" fullName={fullName} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 12,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  headerCopy: {
    gap: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
  },

  // Main content
  content: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 10,
  },

  // Contact cards
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactDetails: {
    flex: 1,
    gap: 2,
  },
  contactTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  contactSubtitle: {
    fontSize: 13,
    color: colors.muted,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Data sync card
  syncCard: {
    padding: 14,
    gap: 8,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  syncHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  syncTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  syncDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  syncButton: {
    height: 54,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  syncButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  pressed: {
    opacity: 0.7,
  },
});

export default Contacts;
