
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme.ts';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  User,
  Phone,
  Mail,
  Lock,
  Check,
  Eye,
  EyeOff,
} from 'lucide-react-native';
import { getCurrentLocation } from '../functions/requestLocation.ts';

interface UserInput {
  email: string;
  password: string;
  full_name: string;
  confirm_password: string;
  phone_number: string;
}

interface ApiError {
  error?: string;
}

const API_URL = 'http://192.168.1.9:3000';

function Register() {
  const [input, setInput] = useState<UserInput>({
    email: '',
    password: '',
    full_name: '',
    confirm_password: '',
    phone_number: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [locationConsent, setLocationConsent] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();

  async function handleSubmit() {
    setError('');

    if (
      !input.full_name.trim() ||
      !input.phone_number.trim() ||
      !input.email.trim() ||
      !input.password ||
      !input.confirm_password
    ) {
      setError('Please complete all fields to continue.');
      return;
    }

    if (input.password !== input.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    if (!locationConsent) {
      setError(
        'You must agree to share your location with barangay responders when sending an emergency request.'
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: input.email.trim(),
          password: input.password,
          full_name: input.full_name.trim(),
          phone_number: input.phone_number.trim(),
          confirm_password: input.confirm_password,
        }),
      });

      const data = (await response.json().catch(() => null)) as ApiError | null;

      if (!response.ok) {
        throw new Error(
          data?.error ?? `Request failed (${response.status})`
        );
      }

      Alert.alert(
        'Account created',
        'Your MediPath account has been created successfully.',
        [
          {
            text: 'Continue',
            onPress: () => navigation.navigate('Login' as never),
          },
        ]
      );
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function requestLocation() {
    try {
      const position = await getCurrentLocation();

      if (position) {
        setLocationConsent(true);
        setError('');
      } else {
        setError('Location permission is required to enable this consent.');
      }
    } catch {
      setError('Unable to access your location. Please try again.');
    }
  }

  async function toggleLocationConsent() {
    if (locationConsent) {
      setLocationConsent(false);
    } else {
      await requestLocation();
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <ChevronLeft size={23} color={colors.navy} />
          </Pressable>

          <View style={styles.headerCopy}>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>
              Takes less than a minute
            </Text>
          </View>
        </View>

        {/* Registration Form */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Full Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <View style={styles.inputShell}>
              <User size={18} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="Juan Dela Cruz"
                placeholderTextColor={colors.muted}
                value={input.full_name}
                onChangeText={(text) =>
                  setInput({ ...input, full_name: text })
                }
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Mobile Number */}
          <View style={styles.field}>
            <Text style={styles.label}>Mobile number</Text>
            <View style={styles.inputShell}>
              <Phone size={18} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="09XX XXX XXXX"
                placeholderTextColor={colors.muted}
                value={input.phone_number}
                onChangeText={(text) =>
                  setInput({ ...input, phone_number: text })
                }
                keyboardType="phone-pad"
                maxLength={16}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputShell}>
              <Mail size={18} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="name@email.com"
                placeholderTextColor={colors.muted}
                value={input.email}
                onChangeText={(text) =>
                  setInput({ ...input, email: text })
                }
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputShell}>
              <Lock size={18} color={colors.muted} />

              <TextInput
                style={styles.input}
                placeholder="Create a password"
                placeholderTextColor={colors.muted}
                value={input.password}
                onChangeText={(text) =>
                  setInput({ ...input, password: text })
                }
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={20} color={colors.muted} />
                ) : (
                  <Eye size={20} color={colors.muted} />
                )}
              </Pressable>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Confirm password</Text>
            <View style={styles.inputShell}>
              <Lock size={18} color={colors.muted} />

              <TextInput
                style={styles.input}
                placeholder="Re-enter your password"
                placeholderTextColor={colors.muted}
                value={input.confirm_password}
                onChangeText={(text) =>
                  setInput({ ...input, confirm_password: text })
                }
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
              />

              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} color={colors.muted} />
                ) : (
                  <Eye size={20} color={colors.muted} />
                )}
              </Pressable>
            </View>
          </View>

          {/* Location Consent */}
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: locationConsent }}
            onPress={toggleLocationConsent}
            style={styles.consentRow}
          >
            <View
              style={[
                styles.checkbox,
                locationConsent && styles.checkboxChecked,
              ]}
            >
              {locationConsent && (
                <Check size={15} color={colors.surface} />
              )}
            </View>

            <Text style={styles.consentText}>
              I agree to share my location with barangay responders when I
              send an emergency request.
            </Text>
          </Pressable>

          {/* Error Message */}
          {!!error && (
            <Text style={styles.errorText}>{error}</Text>
          )}
        </ScrollView>

        {/* Bottom Action Section */}
        <View style={styles.actionBar}>
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.createButton,
              pressed && styles.createButtonPressed,
              loading && styles.disabledButton,
            ]}
          >
            <Text style={styles.createButtonText}>
              {loading ? 'Creating account...' : 'Create account'}
            </Text>
          </Pressable>

          <View style={styles.loginRow}>
            <Text style={styles.loginPrompt}>
              Already have an account?
            </Text>

            <Pressable
              onPress={() => navigation.navigate('Login' as never)}
              hitSlop={6}
            >
              <Text style={styles.loginLink}>Log in</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  keyboardView: {
    flex: 1,
  },

  header: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pressed: {
    opacity: 0.75,
  },

  headerCopy: {
    flex: 1,
    gap: 2,
  },

  title: {
    color: colors.navy,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 27,
  },

  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 17,
  },

  scroll: {
    flex: 1,
  },

  formContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 18,
    gap: 12,
  },

  field: {
    width: '100%',
    gap: 6,
  },

  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
  },

  inputShell: {
    minHeight: 48,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 11,
    color: colors.navy,
    fontSize: 15,
  },

  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: 2,
    paddingBottom: 4,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxChecked: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },

  consentText: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },

  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    lineHeight: 17,
  },

  actionBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 12,
  },

  createButton: {
    minHeight: 54,
    width: '100%',
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  createButtonPressed: {
    opacity: 0.85,
  },

  disabledButton: {
    opacity: 0.6,
  },

  createButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },

  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 24,
  },

  loginPrompt: {
    color: colors.muted,
    fontSize: 14,
  },

  loginLink: {
    color: colors.teal,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default Register;
