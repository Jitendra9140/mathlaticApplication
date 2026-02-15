import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  PixelRatio,
  ScrollView,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomHeader from '../components/CustomHeader';
import Toast from 'react-native-toast-message';
import i18n from '../utils/localization/i18n';

const { width, height } = Dimensions.get('window');
const scaleFont = size => size * PixelRatio.getFontScale();

const LanguageSettingsScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [currentLangCode, setCurrentLangCode] = useState(i18n.language);

  const languages = [
    { id: 'en', label: 'English', flag: '🇺🇸' },
    { id: 'hi', label: 'हिंदी', flag: '🇮🇳' },
    { id: 'es', label: 'Español', flag: '🇪🇸' },
    { id: 'zh', label: '中文', flag: '🇨🇳' },
  ];

  const handleLanguageChange = async (langCode) => {
    try {
      if (langCode === currentLangCode) return;

      await i18n.changeLanguage(langCode);
      await AsyncStorage.setItem('appLanguage', langCode);
      setCurrentLangCode(langCode);

      Toast.show({
        type: 'success',
        text1: t('language.changeSuccess'),
        text2: t('language.languageUpdated'),
        position: 'bottom',
      });
    } catch (error) {
      console.error('Error changing language:', error);
      Toast.show({
        type: 'error',
        text1: t('errors.error'),
        text2: t('errors.somethingWentWrong'),
        position: 'bottom',
      });
    }
  };

  const Content = () => (
    <View style={{ flex: 1, paddingTop: insets.top + 30 }}>
      <CustomHeader
        title={t('menu.language')}
        onBack={() => navigation.goBack()}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.listContainer}>
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.id}
              activeOpacity={0.7}
              onPress={() => handleLanguageChange(lang.id)}
              style={[
                styles.langCard,
                {
                  backgroundColor: theme.cardBackground || '#1e293b',
                  borderColor: currentLangCode === lang.id ? (theme.primary || '#FB923C') : 'transparent',
                  borderWidth: 2,
                }
              ]}
            >
              <View style={styles.langInfo}>
                <Text style={styles.flag}>{lang.flag}</Text>
                <Text style={[styles.langLabel, { color: theme.text || '#fff' }]}>
                  {lang.label}
                </Text>
              </View>
              
              {currentLangCode === lang.id && (
                <View style={[styles.checkContainer, { backgroundColor: theme.primary || '#FB923C' }]}>
                  <MaterialIcons name="check" size={16} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <LinearGradient
      colors={theme.backgroundGradient || ['#0f172a', '#1e293b']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <Content />
    </LinearGradient>
  );
};

export default LanguageSettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 50,
  },
  listContainer: {
    paddingHorizontal: width * 0.05,
    marginTop: height * 0.02,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginBottom: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  langInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flag: {
    fontSize: scaleFont(24),
    marginRight: 15,
  },
  langLabel: {
    fontSize: scaleFont(18),
    fontWeight: '600',
  },
  checkContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
