import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = 'voice_notes_v1';

type Note = { id: string; uri: string; dateISO: string };

export default function VoiceNotesScreen() {
	const [notes, setNotes] = useState<Note[]>([]);
	const [recording, setRecording] = useState<Audio.Recording | null>(null);
	const [isPermitted, setIsPermitted] = useState<boolean>(false);
	const soundRef = useRef<Audio.Sound | null>(null);

	useEffect(() => {
		Audio.requestPermissionsAsync().then(({ status }) => setIsPermitted(status === 'granted'));
		AsyncStorage.getItem(NOTES_KEY).then((raw) => { if (!raw) return; try { setNotes(JSON.parse(raw) as Note[]); } catch {} });
		return () => { if (soundRef.current) soundRef.current.unloadAsync().catch(() => {}); };
	}, []);

	async function startRecording() {
		if (!isPermitted) return;
		await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
		const rec = new Audio.Recording();
		await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
		await rec.startAsync();
		setRecording(rec);
	}
	async function stopRecording() {
		if (!recording) return;
		await recording.stopAndUnloadAsync();
		const uri = recording.getURI();
		setRecording(null);
		if (!uri) return;
		const id = `${Date.now()}`;
		const dest = FileSystem.documentDirectory + `udaan-note-${id}.m4a`;
		await FileSystem.copyAsync({ from: uri, to: dest });
		const next: Note = { id, uri: dest, dateISO: new Date().toISOString() };
		const updated = [next, ...notes].slice(0, 50);
		setNotes(updated);
		await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updated));
	}
	async function play(uri: string) {
		if (soundRef.current) { await soundRef.current.unloadAsync().catch(() => {}); soundRef.current = null; }
		const { sound } = await Audio.Sound.createAsync({ uri });
		soundRef.current = sound;
		await sound.playAsync();
	}

	return (
		<View style={{ flex: 1, padding: 16 }}>
			<Text style={{ fontSize: 20, fontWeight: '600', color: '#111827' }}>Voice Notes</Text>
			<View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
				{!recording ? (
					<Pressable onPress={startRecording} style={{ backgroundColor: '#ef4444', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>Record</Text>
					</Pressable>
				) : (
					<Pressable onPress={stopRecording} style={{ backgroundColor: '#10b981', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>Stop & Save</Text>
					</Pressable>
				)}
			</View>
			<FlatList
				style={{ marginTop: 12 }}
				data={notes}
				keyExtractor={(n) => n.id}
				renderItem={({ item }) => (
					<View style={{ padding: 12, borderRadius: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', marginVertical: 6 }}>
						<Text style={{ fontSize: 12, color: '#6b7280' }}>{new Date(item.dateISO).toLocaleString()}</Text>
						<Pressable onPress={() => play(item.uri)} style={{ marginTop: 6, alignSelf: 'flex-start', backgroundColor: '#2563eb', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 }}>
							<Text style={{ color: 'white', fontWeight: '600' }}>Play</Text>
						</Pressable>
					</View>
				)}
			/>
		</View>
	);
}