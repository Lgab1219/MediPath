
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ChevronLeft,
  User,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme';

type FieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  icon: React.ComponentType<any>;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
};

function ProfileField({
  label,
  value,
  placeholder,
  icon: Icon,
  onChangeText,
  keyboardType = 'default',
}: FieldProps) {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <View style={styles.inputContainer}>
        <Icon size={18} color={colors.muted} />

        <TextInput
          style={styles.input}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
        />
      </View>
    </View>
  );
}

export default function EditProfile() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  // Placeholder profile information from the Figma design
  const [fullName, setFullName] = useState('Juan Dela Cruz');
  const [mobileNumber, setMobileNumber] = useState('0917 000 0000');
  const [email, setEmail] = useState('juan@email.com');
  const [address, setAddress] = useState(
    'Brgy. San Isidro Labrador 2, Dasmariñas City',
  );
  const [emergencyName, setEmergencyName] = useState('Maria Dela Cruz');
  const [emergencyNumber, setEmergencyNumber] = useState('0918 000 0000');

  const handleSave = () => {
    Alert.alert(
      'Save changes',
      'Your profile changes are currently for demonstration only.',
    );
  };

  const handleChangePhoto = () => {
    Alert.alert('Change photo', 'Photo selection will be added later.');
  };

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 8) }]}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={22} color={colors.navy} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.title}>Edit Profile</Text>
            <Text style={styles.subtitle}>
              Keep your details up to date
            </Text>
          </View>
        </View>

        {/* Scrollable Form */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Profile Photo */}
          <View style={styles.photoSection}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>JD</Text>
            </View>

            <Pressable onPress={handleChangePhoto}>
              <Text style={styles.changePhoto}>Change photo</Text>
            </Pressable>
          </View>

          {/* Personal Information */}
          <ProfileField
            label="Full name"
            value={fullName}
            icon={User}
            onChangeText={setFullName}
          />

          <ProfileField
            label="Mobile number"
            value={mobileNumber}
            icon={Phone}
            onChangeText={setMobileNumber}
            keyboardType="phone-pad"
          />

          <ProfileField
            label="Email"
            value={email}
            icon={Mail}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <ProfileField
            label="Address"
            value={address}
            icon={MapPin}
            onChangeText={setAddress}
          />

          {/* Emergency Contact */}
          <Text style={styles.sectionLabel}>Emergency contact</Text>

          <ProfileField
            label="Name"
            value={emergencyName}
            icon={User}
            onChangeText={setEmergencyName}
          />

          <ProfileField
            label="Number"
            value={emergencyNumber}
            icon={Phone}
            onChangeText={setEmergencyNumber}
            keyboardType="phone-pad"
          />
        </ScrollView>

        {/* Bottom Action Bar */}
        <View
          style={[
            styles.actionBar,
            { paddingBottom: Math.max(insets.bottom, 30) },
          ]}
        >
          <Pressable
            style={styles.saveButton}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>Save changes</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 12,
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
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 6,
    paddingBottom: 20,
    gap: 12,
  },
  photoSection: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  changePhoto: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.teal,
  },
  fieldContainer: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  inputContainer: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.navy,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    marginTop: 2,
  },
  actionBar: {
    paddingTop: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  saveButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
