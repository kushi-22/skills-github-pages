import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

const resources = {
	en: {
		translation: {
			home: {
				tagline: 'Your gentle companion for exams and wellbeing.',
				progress: 'Mental strength journey',
				flightLevel: 'Flight level: {{score}}',
				ctaCheckIn: 'Daily Check-In',
				reminder: 'Enable daily reminder',
				reminderOn: 'Reminder on',
			},
			reminder: { body: 'How are you feeling? Take a 1-minute check-in.' },
		},
	},
	hi: {
		translation: {
			home: {
				tagline: 'परीक्षाओं और स्वास्थ्य के लिए आपका सहायक साथी।',
				progress: 'मानसिक शक्ति की यात्रा',
				flightLevel: 'उड़ान स्तर: {{score}}',
				ctaCheckIn: 'डेली चेक-इन',
				reminder: 'डेली रिमाइंडर चालू करें',
				reminderOn: 'रिमाइंडर चालू',
			},
			reminder: { body: 'आज आप कैसा महसूस कर रहे हैं? 1 मिनट चेक-इन करें।' },
		},
	},
} as const;

const fallback = 'en';
const locales = (Localization.getLocales && Localization.getLocales()) || [];
const deviceLang = locales.length ? (locales[0].languageCode || 'en') : 'en';
const lng = deviceLang.startsWith('hi') ? 'hi' : fallback;

	i18n.use(initReactI18next).init({
		resources,
		lng,
		fallbackLng: fallback,
		interpolation: { escapeValue: false },
	});

export default i18n;