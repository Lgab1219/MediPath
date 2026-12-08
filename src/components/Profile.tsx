
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { StaticScreenProps } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  ChevronRight,
  User,
  Lock,
  Heart,
  Bell,
  Database,
  Globe,
  Info,
  LogOut,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors, radius } from '../theme';
import { getAppLanguage } from '../functions/languagePreference';

type Props = StaticScreenProps<{ full_name: string }>;

type SettingRowProps = {
  icon: LucideIcon;
  title: string;
  value?: string;
  onPress: () => void;
  last?: boolean;
};

function SettingRow({
  icon: Icon,
  title,
  value,
  onPress,
  last = false,
}: SettingRowProps) {
  return (
    <Pressable
      style={[styles.settingRow, !last && styles.rowDivider]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={styles.rowIcon}>
        <Icon size={18} color={colors.teal} />
      </View>

      <Text style={styles.rowTitle}>{title}</Text>

      {value ? <Text style={styles.rowValue}>{value}</Text> : null}

      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
  );
}

function Profile({ route }: Props) {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [languageLabel, setLanguageLabel] = useState('English');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadLanguage = async () => {
        const language = await getAppLanguage();

        if (isActive) {
          setLanguageLabel(language === 'fil' ? 'Filipino' : 'English');
        }
      };

      loadLanguage();

      return () => {
        isActive = false;
      };
    }, []),
  );

  const fullName = route.params?.full_name || 'Juan Dela Cruz';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  function showPlaceholder(feature: string) {
    Alert.alert(feature, `${feature} is not yet available.`);
  }

  function handleLogout() {
    Alert.alert(
      'Log out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: () => navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          }),
        },
      ],
    );
  }

  return (
    <View style={styles.screen}>
      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color={colors.navy} />
        </Pressable>

        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* PROFILE CARD */}
        <Pressable
          style={styles.profileCard}
          onPress={() => navigation.navigate('Settings', { screen: 'EditProfile' })}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{fullName}</Text>
            <Text style={styles.profileSubtitle}>
              Resident · San Isidro Labrador 2
            </Text>
          </View>

          <ChevronRight size={18} color={colors.muted} />
        </Pressable>

        {/* ACCOUNT */}
        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.sectionCard}>
          <SettingRow
            icon={User}
            title="Edit profile"
            onPress={() => navigation.navigate('Settings', { screen: 'EditProfile' })}
          />

          <SettingRow
            icon={Lock}
            title="Change password"
            onPress={() => navigation.navigate('Settings', { screen: 'ChangePassword' })}
          />

          <SettingRow
            icon={Heart}
            title="Emergency and medical info"
            onPress={() => navigation.navigate('Settings', { screen: 'MedicalInfo' })}
            last
          />
        </View>

        {/* APP */}
        <Text style={styles.sectionTitle}>App</Text>

        <View style={styles.sectionCard}>
          <View style={[styles.settingRow, styles.rowDivider]}>
            <View style={styles.rowIcon}>
              <Bell size={18} color={colors.teal} />
            </View>

            <Text style={styles.rowTitle}>Notifications</Text>

            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{
                false: colors.border,
                true: colors.teal,
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <SettingRow
            icon={Database}
            title="Offline data"
            value="58 MB"
            onPress={() => showPlaceholder('Offline data')}
          />

          <SettingRow
            icon={Globe}
            title="Language"
            value={languageLabel}
            onPress={() => navigation.navigate('Language')}
          />

          <SettingRow
            icon={Info}
            title="About and privacy"
            onPress={() => showPlaceholder('About and privacy')}
            last
          />
        </View>

        {/* LOG OUT */}
        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          accessibilityRole="button"
        >
          <LogOut size={18} color={colors.primary} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.navy,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 12,
  },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  profileInfo: {
    flex: 1,
    gap: 2,
  },

  profileName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },

  profileSubtitle: {
    fontSize: 13,
    color: colors.muted,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },

  sectionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },

  settingRow: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },

  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  rowTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.navy,
  },

  rowValue: {
    fontSize: 13,
    color: colors.muted,
  },

  logoutButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
    marginTop: 2,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
});

export default Profile;