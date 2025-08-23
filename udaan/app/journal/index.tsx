import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { encrypt, decrypt } from '../../src/lib/secureJournal';

const STORAGE_KEY = 'journal_entries_v1';

type JournalItem = {
	id: string;
	dateISO: string;
	cipher: string;
};

const PROMPTS = [
	"Three small things I'm grateful for today…",
	"One challenge I faced and how I showed strength…",
	"A message of hope for my future self…",
	"What helped me breathe easier today…",
];

export default function JournalScreen() {
	const [input, setInput] = useState('');
	const [prompt, setPrompt] = useState(PROMPTS[0]);
	const [entries, setEntries] = useState<JournalItem[]>([]);

	useEffect(() => {
		AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
			if (!raw) return;
			try {
				setEntries(JSON.parse(raw) as JournalItem[]);
			} catch {}
		});
	}, []);

	const save = async () => {
		if (!input.trim()) return;
		const cipher = await encrypt(input.trim());
		const next: JournalItem = { id: `${Date.now()}`, dateISO: new Date().toISOString(), cipher };
		const updated = [next, ...entries].slice(0, 500);
		setEntries(updated);
		setInput('');
		await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
	};

	const decode = async (cipher: string) => {
		try {
			return await decrypt(cipher);
		} catch {
			return '🔒 Unable to decrypt entry';
		}
	};

	return (
		<View style={{ flex: 1, paddingTop: 24 }}>
			<View style={{ paddingHorizontal: 16 }}>
				<Text style={{ fontSize: 20, fontWeight: '600', color: '#1f2937' }}>Journal</Text>
				<Text style={{ marginTop: 6, fontSize: 14, color: '#6b7280' }}>{prompt}</Text>
			</View>
			<View style={{ padding: 16 }}>
				<TextInput
					value={input}
					onChangeText={setInput}
					placeholder="Write freely…"
					multiline
					style={{ minHeight: 120, borderColor: '#d1d5db', borderWidth: 1, borderRadius: 12, padding: 12, backgroundColor: 'white', textAlignVertical: 'top' }}
				/>
				<View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
					<Pressable onPress={() => setPrompt(PROMPTS[(PROMPTS.indexOf(prompt) + 1) % PROMPTS.length])} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#e5e7eb' }}>
						<Text>New prompt</Text>
					</Pressable>
					<Pressable onPress={save} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#2563eb' }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>Save privately</Text>
					</Pressable>
				</View>
			</View>
			<FlatList
				data={entries}
				keyExtractor={(e) => e.id}
				renderItem={({ item }) => (
					<View style={{ marginHorizontal: 16, marginVertical: 8, padding: 12, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, backgroundColor: '#ffffff' }}>
						<Text style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>{new Date(item.dateISO).toLocaleString()}</Text>
						<AsyncText cipher={item.cipher} decode={decode} />
					</View>
				)}
			/>
		</View>
	);
}

function AsyncText({ cipher, decode }: { cipher: string; decode: (c: string) => Promise<string> }) {
	const [text, setText] = useState<string>('');
	useEffect(() => {
		let mounted = true;
		decode(cipher).then((t) => mounted && setText(t));
		return () => {
			mounted = false;
		};
	}, [cipher, decode]);
	return <Text style={{ fontSize: 16, color: '#111827' }}>{text || 'Decrypting…'}</Text>;
}