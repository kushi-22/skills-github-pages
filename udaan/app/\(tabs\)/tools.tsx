import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';

function Card({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<View style={{ marginHorizontal: 16, marginVertical: 8, padding: 16, borderRadius: 16, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb' }}>
			<Text style={{ fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 8 }}>{title}</Text>
			{children}
		</View>
	);
}

function BreathingGuide() {
	type Phase = 'Inhale' | 'Hold' | 'Exhale' | 'Rest';
	const [running, setRunning] = useState(false);
	const [phase, setPhase] = useState<Phase>('Inhale');
	const [remaining, setRemaining] = useState(4);
	const phaseDurations: Record<Phase, number> = { Inhale: 4, Hold: 4, Exhale: 4, Rest: 0 };
	useEffect(() => {
		if (!running) return;
		let timer: NodeJS.Timeout | undefined;
		const tick = () => {
			setRemaining((r) => {
				if (r > 1) return r - 1;
				// advance phase
				setPhase((p) => {
					const order: Phase[] = ['Inhale', 'Hold', 'Exhale', 'Hold'];
					const idx = order.indexOf(p);
					const next = order[(idx + 1) % order.length] as Phase;
					setRemaining(phaseDurations[next] || 4);
					Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
					return next;
				});
				return 0; // replaced by setRemaining above
			});
		};
		timer = setInterval(tick, 1000);
		return () => timer && clearInterval(timer);
	}, [running]);

	const start = () => {
		setPhase('Inhale');
		setRemaining(4);
		setRunning(true);
	};
	const stop = () => setRunning(false);

	return (
		<View>
			<Text style={{ fontSize: 36, textAlign: 'center', color: '#111827', marginVertical: 8 }}>{phase}</Text>
			<Text style={{ fontSize: 24, textAlign: 'center', color: '#374151' }}>{remaining}s</Text>
			<View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 12 }}>
				{!running ? (
					<Pressable onPress={start} style={{ backgroundColor: '#10b981', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>Start 4-4-4-4</Text>
					</Pressable>
				) : (
					<Pressable onPress={stop} style={{ backgroundColor: '#ef4444', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>Stop</Text>
					</Pressable>
				)}
			</View>
		</View>
	);
}

function CalmingAudio() {
	const [isPlaying, setIsPlaying] = useState(false);
	const soundRef = useRef<Audio.Sound | null>(null);
	useEffect(() => {
		Audio.setAudioModeAsync({
			playsInSilentModeIOS: true,
			staysActiveInBackground: false,
			allowsRecordingIOS: false,
			shouldDuckAndroid: true,
			interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
			interruptionModeIOS: InterruptionModeIOS.MixWithOthers,
		}).catch(() => {});
		return () => {
			if (soundRef.current) {
				soundRef.current.unloadAsync().catch(() => {});
			}
		};
	}, []);

	const toggle = async () => {
		if (!soundRef.current) {
			const { sound } = await Audio.Sound.createAsync({ uri: 'https://cdn.pixabay.com/download/audio/2021/11/09/audio_0bd7f327d6.mp3?filename=calm-meditation-ambient-109577.mp3' });
			soundRef.current = sound;
		}
		const status = await soundRef.current!.getStatusAsync();
		if (!('isLoaded' in status) || !status.isLoaded) return;
		if ('isPlaying' in status && status.isPlaying) {
			await soundRef.current!.pauseAsync();
			setIsPlaying(false);
		} else {
			await soundRef.current!.playAsync();
			setIsPlaying(true);
		}
	};

	return (
		<View>
			<Text style={{ color: '#374151', marginBottom: 8 }}>Soft ambient audio to settle your mind.</Text>
			<Pressable onPress={toggle} style={{ backgroundColor: '#3b82f6', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, alignSelf: 'flex-start' }}>
				<Text style={{ color: 'white', fontWeight: '600' }}>{isPlaying ? 'Pause' : 'Play'}</Text>
			</Pressable>
		</View>
	);
}

function Affirmations() {
	const items = useMemo(
		() => [
			"I am more than any result.",
			"I breathe in calm, I breathe out stress.",
			"Effort today grows my strength for tomorrow.",
			"I am learning, not proving.",
			"I can pause, reset, and begin again.",
		],
		[]
	);
	const [idx, setIdx] = useState(0);
	return (
		<View>
			<Text style={{ fontSize: 16, color: '#111827' }}>{items[idx]}</Text>
			<Pressable onPress={() => setIdx((i) => (i + 1) % items.length)} style={{ backgroundColor: '#e5e7eb', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, marginTop: 10, alignSelf: 'flex-start' }}>
				<Text>Another</Text>
			</Pressable>
		</View>
	);
}

function MindfulnessBreak() {
	const options = [1, 3, 5];
	const [minutes, setMinutes] = useState<number>(3);
	const [remaining, setRemaining] = useState<number>(0);
	useEffect(() => {
		if (remaining <= 0) return;
		const timer = setInterval(() => setRemaining((r) => r - 1), 1000);
		if (remaining === minutes * 60) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
		return () => clearInterval(timer);
	}, [remaining, minutes]);
	const start = () => setRemaining(minutes * 60);
	const stop = () => setRemaining(0);
	const mm = Math.floor(remaining / 60).toString().padStart(2, '0');
	const ss = (remaining % 60).toString().padStart(2, '0');
	useEffect(() => {
		if (remaining === 0) return;
		if (remaining === 1) {
			setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), 0);
		}
	}, [remaining]);
	return (
		<View>
			<View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
				{options.map((m) => (
					<Pressable key={m} onPress={() => setMinutes(m)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: minutes === m ? '#bfdbfe' : '#e5e7eb', borderWidth: 1, borderColor: minutes === m ? '#60a5fa' : '#d1d5db' }}>
						<Text>{m} min</Text>
					</Pressable>
				))}
			</View>
			<Text style={{ fontSize: 24, color: '#111827' }}>{mm}:{ss}</Text>
			<View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
				{remaining === 0 ? (
					<Pressable onPress={start} style={{ backgroundColor: '#10b981', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>Start</Text>
					</Pressable>
				) : (
					<Pressable onPress={stop} style={{ backgroundColor: '#f59e0b', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
						<Text style={{ color: '#111827', fontWeight: '600' }}>Stop</Text>
					</Pressable>
				)}
			</View>
		</View>
	);
}

export default function ToolsTab() {
	return (
		<LinearGradient colors={["#eef2ff", "#ffffff"]} style={{ flex: 1, paddingVertical: 12 }}>
			<Card title="Guided Breathing">
				<BreathingGuide />
			</Card>
			<Card title="Calming Audio">
				<CalmingAudio />
			</Card>
			<Card title="Affirmations">
				<Affirmations />
			</Card>
			<Card title="Mindfulness Break">
				<MindfulnessBreak />
			</Card>
		</LinearGradient>
	);
}