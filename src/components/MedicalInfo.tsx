
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Droplet,
  AlertCircle,
  HeartPulse,
  Pill,
} from 'lucide-react-native';

import { colors } from '../theme';

type MedicalFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon: React.ComponentType<any>;
};

function MedicalField({
  label,
  value,
  onChangeText,
  placeholder,
  icon: Icon,
}: MedicalFieldProps) {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <View style={styles.inputContainer}>
        <Icon size={18} color={colors.muted} strokeWidth={1.8} />

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          autoCapitalize="sentences"
          autoCorrect={false}
        />
      </View>
    </View>
  );
}

export default function MedicalInfo() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [bloodType, setBloodType] = useState('O+');
  const [allergies, setAllergies] = useState('Penicillin');
  const [conditions, setConditions] = useState('Asthma');
  const [medicines, setMedicines] = useState('Salbutamol inhaler');
  const [shareWithResponders, setShareWithResponders] = useState(true);

  const handleSave = () => {
    Alert.alert(
      'Not connected yet',
      'Your medical information will be saved once backend integration is implemented.',
    );
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top },
      ]}
    >
      <StatusBar
        backgroundColor={colors.bg}
        barStyle="dark-content"
      />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={8}
        >
          <ChevronLeft size={22} color={colors.navy} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.title}>Medical Info</Text>
          <Text style={styles.subtitle}>
            Shown to responders when you send an SOS
          </Text>
        </View>
      </View>

      {/* Medical information fields */}
      <KeyboardAvoidingView
        style={styles.contentWrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <MedicalField
            label="Blood type"
            value={bloodType}
            onChangeText={setBloodType}
            placeholder="Enter blood type"
            icon={Droplet}
          />

          <MedicalField
            label="Allergies"
            value={allergies}
            onChangeText={setAllergies}
            placeholder="Enter allergies"
            icon={AlertCircle}
          />

          <MedicalField
            label="Medical conditions"
            value={conditions}
            onChangeText={setConditions}
            placeholder="Enter medical conditions"
            icon={HeartPulse}
          />

          <MedicalField
            label="Medicines I take"
            value={medicines}
            onChangeText={setMedicines}
            placeholder="Enter medicines"
            icon={Pill}
          />

          {/* Share with responders */}
          <View style={styles.shareCard}>
            <View style={styles.shareTextContainer}>
              <Text style={styles.shareTitle}>
                Share with responders
              </Text>
              <Text style={styles.shareSubtitle}>
                Only when you send an SOS
              </Text>
            </View>

            <Pressable
              style={[
                styles.toggle,
                shareWithResponders
                  ? styles.toggleOn
                  : styles.toggleOff,
              ]}
              onPress={() =>
                setShareWithResponders(!shareWithResponders)
              }
              accessibilityRole="switch"
              accessibilityState={{ checked: shareWithResponders }}
              hitSlop={8}
            >
              <View
                style={[
                  styles.toggleThumb,
                  shareWithResponders
                    ? styles.toggleThumbOn
                    : styles.toggleThumbOff,
                ]}
              />
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom action bar */}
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
          <Text style={styles.saveButtonText}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
    fontWeight: '600',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
  },
  contentWrapper: {
    flex: 1,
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
  fieldContainer: {
    width: '100%',
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  inputContainer: {
    minHeight: 52,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontSize: 15,
    color: colors.navy,
  },
  shareCard: {
    minHeight: 74,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  shareTextContainer: {
    flex: 1,
    gap: 2,
  },
  shareTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  shareSubtitle: {
    fontSize: 13,
    color: colors.muted,
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    padding: 3,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: colors.teal,
    alignItems: 'flex-end',
  },
  toggleOff: {
    backgroundColor: colors.border,
    alignItems: 'flex-start',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  toggleThumbOff: {
    alignSelf: 'flex-start',
  },
  actionBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  saveButton: {
    height: 54,
    width: '100%',
    backgroundColor: colors.teal,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
