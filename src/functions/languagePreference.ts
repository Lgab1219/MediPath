
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppLanguage = 'en' | 'fil';

const LANGUAGE_STORAGE_KEY = '@medipath_language';

export async function getAppLanguage(): Promise<AppLanguage> {
  try {
    const savedLanguage = await AsyncStorage.getItem(
      LANGUAGE_STORAGE_KEY,
    );

    return savedLanguage === 'fil' ? 'fil' : 'en';
  } catch (error) {
    console.error('Failed to load language preference:', error);
    return 'en';
  }
}

export async function setAppLanguage(
  language: AppLanguage,
): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
}
