import { Stack } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import '../src/i18n';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
	useEffect(() => {
		setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 300);
	}, []);
	return (
		<Stack screenOptions={{ headerShown: false }}>
			<Stack.Screen name="(tabs)" />
			<Stack.Screen name="checkin/index" />
			<Stack.Screen name="journal/index" />
			<Stack.Screen name="tools/index" />
			<Stack.Screen name="community/index" />
			<Stack.Screen name="safety/index" />
		</Stack>
	);
}