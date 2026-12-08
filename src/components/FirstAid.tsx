
import { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Image,
} from 'react-native';
import { useFocusEffect, useRoute } from '@react-navigation/native';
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
  ChevronLeft,
} from 'lucide-react-native';

import type { FirstAidGuide } from '../functions/firstAidGuides';
import {
  FIRST_AID_GUIDES,
  FIRST_AID_GUIDES_FILIPINO,
} from '../functions/firstAidGuides';
import {
  getAppLanguage,
  type AppLanguage,
} from '../functions/languagePreference';

import BottomNav from './BottomNav';
import ConnectivityPill from './ConnectivityPill';
import { colors, radius } from '../theme';

const GUIDE_IMAGES = {
  en: {
    bleeding: require('../../assets/first-aid/English/severe-bleeding.jpg'),
    burns: require('../../assets/first-aid/English/burns.jpg'),
    cpr: require('../../assets/first-aid/English/cpr.jpg'),
    choking: require('../../assets/first-aid/English/choking.jpg'),
    nosebleed: require('../../assets/first-aid/English/nosebleed.jpg'),
    sprains: require('../../assets/first-aid/English/sprains.jpg'),
  },
  fil: {
    bleeding: require('../../assets/first-aid/Filipino/severe-bleeding.jpg'),
    burns: require('../../assets/first-aid/Filipino/burns.jpg'),
    cpr: require('../../assets/first-aid/Filipino/cpr.jpg'),
    choking: require('../../assets/first-aid/Filipino/choking.jpg'),
    nosebleed: require('../../assets/first-aid/Filipino/nosebleed.jpg'),
    sprains: require('../../assets/first-aid/Filipino/sprains.jpg'),
  },
};

function FirstAid() {
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const fullName: string = route.params?.full_name || 'User';

  const [query, setQuery] = useState('');
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [language, setLanguage] = useState<AppLanguage>('en');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadLanguage() {
        const savedLanguage = await getAppLanguage();

        if (isActive) {
          setLanguage(savedLanguage);
        }
      }

      loadLanguage();

      return () => {
        isActive = false;
      };
    }, []),
  );

  const isFilipino = language === 'fil';

  function getGuideContent(guide: FirstAidGuide) {
    if (isFilipino) {
      return FIRST_AID_GUIDES_FILIPINO[guide.id] ?? {
        title: guide.title,
        subtitle: guide.subtitle,
        sections: guide.sections,
      };
    }

    return {
      title: guide.title,
      subtitle: guide.subtitle,
      sections: guide.sections,
    };
  }

  const selectedGuide = FIRST_AID_GUIDES.find(
    (guide) => guide.id === selectedGuideId,
  );

  const filteredGuides = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return FIRST_AID_GUIDES;
    }

    return FIRST_AID_GUIDES.filter((guide) => {
      const filipinoGuide = FIRST_AID_GUIDES_FILIPINO[guide.id];

      return (
        guide.title.toLowerCase().includes(normalizedQuery) ||
        guide.subtitle.toLowerCase().includes(normalizedQuery) ||
        filipinoGuide?.title.toLowerCase().includes(normalizedQuery) ||
        filipinoGuide?.subtitle.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [query]);

  const translations = {
    title: isFilipino ? 'Gabay sa First Aid' : 'First Aid Guide',
    subtitle: isFilipino ? 'Naka-save sa iyong telepono' : 'Saved on your phone',
    reminder: isFilipino
      ? 'Tumawag muna sa 911 sa Pilipinas. Maaari ring tumawag sa Philippine Red Cross sa 143.'
      : 'Call 911 first in the Philippines. You can also contact the Philippine Red Cross at 143.',
    search: isFilipino ? 'Maghanap, hal. choking' : 'Search, e.g. choking',
    noResults: isFilipino
      ? 'Walang gabay na tumutugma sa iyong paghahanap.'
      : 'No guides match your search.',
    whatToDo: isFilipino ? 'Ano ang dapat gawin' : 'What to do',
    avoid: isFilipino ? 'Mga dapat iwasan' : 'Avoid',
    emergency: isFilipino
      ? 'Tumawag sa emergency services kung…'
      : 'Call emergency services if…',
    back: isFilipino ? 'Bumalik sa mga gabay' : 'Back to guides',
  };

  function getSectionTitle(title: string) {
    if (
      title === 'What to do' ||
      title === 'Ano ang gagawin' ||
      title === 'Ano ang dapat gawin'
    ) {
      return translations.whatToDo;
    }

    if (title === 'Avoid' || title === 'Iwasan') {
      return translations.avoid;
    }

    if (
      title.startsWith('Call emergency services') ||
      title.startsWith('Tumawag sa serbisyong pang-emergency')
    ) {
      return translations.emergency;
    }

    return title;
  }

  function renderGuideCard(guide: FirstAidGuide) {
    const Icon = guide.icon;
    const isRed = guide.tone === 'red';
    const content = getGuideContent(guide);

    return (
      <Pressable
        key={guide.id}
        accessibilityRole="button"
        accessibilityLabel={`${content.title}. ${content.subtitle}`}
        onPress={() => setSelectedGuideId(guide.id)}
        style={({ pressed }) => [
          styles.tile,
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.tileIcon,
            {
              backgroundColor: isRed
                ? colors.primarySoft
                : colors.tealSoft,
            },
          ]}
        >
          <Icon
            size={24}
            color={isRed ? colors.primary : colors.teal}
          />
        </View>

        <Text style={styles.tileTitle}>{content.title}</Text>
        <Text style={styles.tileSub}>{content.subtitle}</Text>
      </Pressable>
    );
  }

  function renderGuideDetails(guide: FirstAidGuide) {
      const content = getGuideContent(guide);
      const guideImage =
        GUIDE_IMAGES[language][guide.id as keyof typeof GUIDE_IMAGES.en];
    return (
      <>
        <Pressable
          style={styles.backLink}
          onPress={() => setSelectedGuideId(null)}
          accessibilityRole="button"
          accessibilityLabel={translations.back}
        >
          <ChevronLeft size={20} color={colors.teal} />
          <Text style={styles.backLinkText}>{translations.back}</Text>
        </Pressable>

        <View style={styles.detailHeading}>
          <View
            style={[
              styles.detailIcon,
              {
                backgroundColor:
                  guide.tone === 'red'
                    ? colors.primarySoft
                    : colors.tealSoft,
              },
            ]}
          >
            {(() => {
              const Icon = guide.icon;
              return (
                <Icon
                  size={28}
                  color={
                    guide.tone === 'red'
                      ? colors.primary
                      : colors.teal
                  }
                />
              );
            })()}
          </View>

          <View style={styles.detailHeadingText}>
            <Text style={styles.detailTitle}>{content.title}</Text>
            <Text style={styles.detailSubtitle}>{content.subtitle}</Text>
          </View>
        </View>

        <Image
          source={guideImage}
          style={styles.guideImage}
          resizeMode="contain"
        />

        {content.sections.map((section, sectionIndex) => {
          const isEmergency =
            section.heading.startsWith('Call emergency services') ||
            section.heading.startsWith('Tumawag sa serbisyong pang-emergency');

          const isAvoid =
            section.heading === 'Avoid' ||
            section.heading === 'Iwasan';

          return (
            <View
              key={`${guide.id}-${sectionIndex}`}
              style={[
                styles.instructionCard,
                isEmergency && styles.emergencyCard,
                isAvoid && styles.avoidCard,
              ]}
            >
              <View style={styles.sectionHeading}>
                {isEmergency ? (
                  <TriangleAlert
                    size={19}
                    color="#A66B16"
                  />
                ) : isAvoid ? (
                  <TriangleAlert
                    size={19}
                    color={colors.primary}
                  />
                ) : (
                  <Activity
                    size={19}
                    color={colors.teal}
                  />
                )}

                <Text
                  style={[
                    styles.sectionTitle,
                    isEmergency && styles.emergencyTitle,
                    isAvoid && styles.avoidTitle,
                  ]}
                >
                  {getSectionTitle(section.heading)}
                </Text>
              </View>

              {section.items.map((item, index) => (
                <View
                  key={`${guide.id}-${sectionIndex}-${index}`}
                  style={styles.instructionRow}
                >
                  <View
                    style={[
                      styles.bullet,
                      isEmergency && styles.emergencyBullet,
                      isAvoid && styles.avoidBullet,
                    ]}
                  >
                    <Text style={styles.bulletText}>
                      {index + 1}
                    </Text>
                  </View>

                  <Text style={styles.instructionText}>
                    {item}
                  </Text>
                </View>
              ))}
            </View>
          );
        })}

      </>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 8 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{translations.title}</Text>
            <Text style={styles.subtitle}>{translations.subtitle}</Text>
          </View>

          <ConnectivityPill online />
        </View>

        <View style={styles.content}>
          <View style={styles.reminder}>
            <Phone size={19} color={colors.primary} />
            <Text style={styles.reminderText}>
              {translations.reminder}
            </Text>
          </View>

          {selectedGuide ? (
            renderGuideDetails(selectedGuide)
          ) : (
            <>
              <View style={styles.search}>
                <Search size={18} color={colors.muted} />

                <TextInput
                  style={styles.searchInput}
                  value={query}
                  onChangeText={setQuery}
                  placeholder={translations.search}
                  placeholderTextColor={colors.muted}
                  autoCorrect={false}
                  returnKeyType="search"
                />
              </View>

              <View style={styles.grid}>
                {filteredGuides.map(renderGuideCard)}
              </View>

              {filteredGuides.length === 0 && (
                <Text style={styles.emptyText}>
                  {translations.noResults} “{query.trim()}”.
                </Text>
              )}


            </>
          )}
        </View>
      </ScrollView>

      <BottomNav active="FirstAid" fullName={fullName} />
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
    paddingBottom: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },

  headerText: {
    flex: 1,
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

  content: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 12,
  },

  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.button,
    backgroundColor: colors.primarySoft,
  },

  reminderText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 19,
    color: colors.navy,
  },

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

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.navy,
    paddingVertical: 12,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },

  tile: {
    width: '48%',
    gap: 10,
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  pressed: {
    opacity: 0.85,
  },

  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tileTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },

  tileSub: {
    fontSize: 13,
    color: colors.muted,
  },

  emptyText: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: 12,
  },

  guideImage: {
    width: '100%',
    height: 230,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
  },

  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingVertical: 4,
  },

  backLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.teal,
  },

  detailHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },

  detailIcon: {
    width: 54,
    height: 54,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  detailHeadingText: {
    flex: 1,
    gap: 3,
  },

  detailTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },

  detailSubtitle: {
    fontSize: 13,
    color: colors.muted,
  },

  instructionCard: {
    padding: 14,
    gap: 12,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  emergencyCard: {
    backgroundColor: '#FFF8E8',
    borderColor: '#E9D7AE',
  },

  avoidCard: {
    backgroundColor: '#FFF3F1',
    borderColor: '#F0D2CE',
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.teal,
  },

  emergencyTitle: {
    color: '#A66B16',
  },

  avoidTitle: {
    color: colors.primary,
  },

  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  bullet: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emergencyBullet: {
    backgroundColor: '#F5E6C7',
  },

  avoidBullet: {
    backgroundColor: '#F9DDDA',
  },

  bulletText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },

  instructionText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: colors.navy,
  },

});

export default FirstAid;
