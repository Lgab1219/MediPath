
import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ChevronLeft } from 'lucide-react-native';

import { colors } from '../theme';
import {
  AppLanguage,
  getAppLanguage,
  setAppLanguage,
} from '../functions/languagePreference';

export default function Language() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [selectedLanguage, setSelectedLanguage] =
    useState<AppLanguage>('en');

  useEffect(() => {
    let mounted = true;

    async function loadLanguage() {
      const savedLanguage = await getAppLanguage();

      if (mounted) {
        setSelectedLanguage(savedLanguage);
      }
    }

    loadLanguage();

    return () => {
      mounted = false;
    };
  }, []);

  const handleLanguageChange = async (language: AppLanguage) => {
    try {
      await setAppLanguage(language);
      setSelectedLanguage(language);
    } catch (error) {
      console.error('Failed to save language:', error);
    }
  };

  const renderLanguageOption = (
    language: AppLanguage,
    label: string,
  ) => {
    const isSelected = selectedLanguage === language;

    return (
      <Pressable
        style={[
          styles.languageOption,
          isSelected && styles.selectedOption,
        ]}
        onPress={() => handleLanguageChange(language)}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
      >
        <Text style={styles.languageText}>{label}</Text>

        <View
          style={[
            styles.radioCircle,
            isSelected && styles.selectedCircle,
          ]}
        >
          {isSelected ? (
            <Check size={14} color="#FFFFFF" strokeWidth={2.5} />
          ) : null}
        </View>
      </Pressable>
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
          <Text style={styles.title}>Language</Text>
          <Text style={styles.subtitle}>App and assistant</Text>
        </View>
      </View>

      {/* Language options */}
      <View style={styles.content}>
        {renderLanguageOption('en', 'English')}
        {renderLanguageOption('fil', 'Filipino')}

        <Text style={styles.description}>
          Changes the app and the first-aid assistant.
        </Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 6,
    gap: 12,
  },
  languageOption: {
    minHeight: 60,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectedOption: {
    borderWidth: 2,
    borderColor: colors.teal,
  },
  languageText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.navy,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCircle: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  description: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 19,
  },
});
