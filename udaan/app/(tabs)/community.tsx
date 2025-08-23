import { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ENCOURAGE_KEY = 'encouragement_v1';

const seedStories = [
	{ id: 's1', text: 'Failed a mock test today. Took a walk, breathed, and tried again.' },
	{ id: 's2', text: 'Sharing this: I am not my rank. Studying steadily helps me more.' },
	{ id: 's3', text: 'Before physics, I do 3 deep breaths. It helps.' },
];

type Post = { id: string; text: string; dateISO: string };

export default function CommunityTab() {
	const [posts, setPosts] = useState<Post[]>([]);
	const [input, setInput] = useState('');
	useEffect(() => {
		AsyncStorage.getItem(ENCOURAGE_KEY).then((raw) => {
			if (!raw) return;
			try { setPosts(JSON.parse(raw) as Post[]); } catch {}
		});
	}, []);
	const add = async () => {
		if (!input.trim()) return;
		const next: Post = { id: `${Date.now()}`, text: input.trim(), dateISO: new Date().toISOString() };
		const updated = [next, ...posts].slice(0, 100);
		setPosts(updated);
		setInput('');
		await AsyncStorage.setItem(ENCOURAGE_KEY, JSON.stringify(updated));
	};
	return (
		<View style={{ flex: 1, paddingTop: 16 }}>
			<Text style={{ fontSize: 20, fontWeight: '600', color: '#111827', paddingHorizontal: 16 }}>Stories & Encouragement</Text>
			<FlatList
				ListHeaderComponent={() => (
					<View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
						{seedStories.map((s) => (
							<View key={s.id} style={{ marginVertical: 6, padding: 12, borderRadius: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb' }}>
								<Text style={{ color: '#374151' }}>{s.text}</Text>
							</View>
						))}
						<Text style={{ marginTop: 8, fontSize: 16, fontWeight: '600', color: '#111827' }}>Encouragement Wall (anonymous)</Text>
					</View>
				)}
				data={posts}
				keyExtractor={(p) => p.id}
				renderItem={({ item }) => (
					<View style={{ marginHorizontal: 16, marginVertical: 6, padding: 12, borderRadius: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb' }}>
						<Text style={{ fontSize: 12, color: '#6b7280' }}>{new Date(item.dateISO).toLocaleString()}</Text>
						<Text style={{ color: '#111827', marginTop: 4 }}>{item.text}</Text>
					</View>
				)}
				ListFooterComponent={() => (
					<View style={{ padding: 16 }}>
						<TextInput
							value={input}
							onChangeText={setInput}
							placeholder="Share a kind word…"
							style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, padding: 10, backgroundColor: '#ffffff' }}
						/>
						<Pressable onPress={add} style={{ marginTop: 8, alignSelf: 'flex-start', backgroundColor: '#2563eb', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
							<Text style={{ color: 'white', fontWeight: '600' }}>Post</Text>
						</Pressable>
					</View>
				)}
			/>
		</View>
	);
}