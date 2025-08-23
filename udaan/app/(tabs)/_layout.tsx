import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
	return (
		<Tabs screenOptions={{ headerShown: false }}>
			<Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => (<Ionicons name="home" color={color} size={size} />) }} />
			<Tabs.Screen name="checkin" options={{ title: 'Check-In', tabBarIcon: ({ color, size }) => (<Ionicons name="heart" color={color} size={size} />) }} />
			<Tabs.Screen name="journal" options={{ title: 'Journal', tabBarIcon: ({ color, size }) => (<Ionicons name="book" color={color} size={size} />) }} />
			<Tabs.Screen name="tools" options={{ title: 'Tools', tabBarIcon: ({ color, size }) => (<Ionicons name="leaf" color={color} size={size} />) }} />
			<Tabs.Screen name="community" options={{ title: 'Space', tabBarIcon: ({ color, size }) => (<Ionicons name="people" color={color} size={size} />) }} />
		</Tabs>
	);
}