import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { loadRecentCheckIns, computeScore } from '../../src/lib/progress';
import * as Notifications from 'expo-notifications';
import { useTranslation } from 'react-i18next';

export default function HomeScreen() {
	const router = useRouter();
	const { t } = useTranslation();
	const [score, setScore] = useState<number>(0);
	const [scheduled, setScheduled] = useState<boolean>(false);

	useEffect(() => {
		loadRecentCheckIns(14).then((entries) => setScore(computeScore(entries)));
	}, []);

	async function enableReminder() {
		const { status } = await Notifications.requestPermissionsAsync();
		if (status !== 'granted') return;
		await Notifications.cancelAllScheduledNotificationsAsync();
		await Notifications.scheduleNotificationAsync({
			content: { title: 'UDAAN', body: t('reminder.body') },
			trigger: { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, hour: 20, minute: 0, repeats: true },
		});
		setScheduled(true);
	}

	return (
		<LinearGradient colors={["#e6f3ff", "#ffffff"]} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
			<View style={{ padding: 24, width: '100%' }}>
				<Text style={{ fontSize: 28, fontWeight: '600', color: '#1f2937', textAlign: 'center' }}>UDAAN</Text>
				<Text style={{ marginTop: 8, fontSize: 16, color: '#4b5563', textAlign: 'center' }}>{t('home.tagline')}</Text>
				<View style={{ marginTop: 24, alignSelf: 'center', width: '90%', backgroundColor: '#ffffff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e5e7eb' }}>
					<Text style={{ fontSize: 16, color: '#111827', fontWeight: '600' }}>{t('home.progress')}</Text>
					<View style={{ height: 14, backgroundColor: '#e5e7eb', borderRadius: 9999, marginTop: 10 }}>
						<View style={{ height: 14, width: `${score}%`, backgroundColor: '#60a5fa', borderRadius: 9999 }} />
					</View>
					<Text style={{ marginTop: 8, color: '#374151' }}>{t('home.flightLevel', { score })}</Text>
				</View>
				<View style={{ marginTop: 16, flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
					<Pressable onPress={() => router.push('/checkin')} style={{ backgroundColor: '#2563eb', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>{t('home.ctaCheckIn')}</Text>
					</Pressable>
					<Pressable onPress={enableReminder} style={{ backgroundColor: scheduled ? '#10b981' : '#e5e7eb', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: scheduled ? 'white' : '#111827', fontWeight: '600' }}>{scheduled ? t('home.reminderOn') : t('home.reminder')}</Text>
					</Pressable>
				</View>
			</View>
		</LinearGradient>
	);
}