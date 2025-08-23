import { useState, useMemo, useCallback } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

type CheckInEntry = {
	id: string;
	dateISO: string;
	mood: number; // 1-5
	stress: number; // 0-10
	sleepHours: number; // 0-14
	focus: number; // 0-10
	resilience: number; // 1-5
};

const STORAGE_KEY = 'checkins';

async function loadCheckIns(): Promise<CheckInEntry[]> {
	const raw = await AsyncStorage.getItem(STORAGE_KEY);
	if (!raw) return [];
	try {
		return JSON.parse(raw) as CheckInEntry[];
	} catch {
		return [];
	}
}

async function saveCheckIn(entry: CheckInEntry): Promise<void> {
	const existing = await loadCheckIns();
	const updated = [entry, ...existing].slice(0, 365);
	await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

function StepHeader({ title, subtitle }: { title: string; subtitle?: string }) {
	return (
		<View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
			<Text style={{ fontSize: 22, fontWeight: '600', color: '#1f2937' }}>{title}</Text>
			{subtitle ? (
				<Text style={{ marginTop: 6, fontSize: 14, color: '#6b7280' }}>{subtitle}</Text>
			) : null}
		</View>
	);
}

function ScaleSelector({
	min,
	max,
	value,
	onChange,
	labels,
}: {
	min: number;
	max: number;
	value: number;
	onChange: (n: number) => void;
	labels?: Record<number, string>;
}) {
	const range = useMemo(() => Array.from({ length: max - min + 1 }, (_, i) => i + min), [min, max]);
	return (
		<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 24, paddingVertical: 16 }}>
			{range.map((n) => (
				<Pressable
					key={n}
					onPress={() => onChange(n)}
					style={{
						paddingVertical: 10,
						paddingHorizontal: 14,
						borderRadius: 12,
						backgroundColor: n === value ? '#bfdbfe' : '#e5e7eb',
						borderWidth: 1,
						borderColor: n === value ? '#60a5fa' : '#d1d5db',
					}}
				>
					<Text style={{ fontSize: 16, color: '#111827' }}>{labels?.[n] ?? String(n)}</Text>
				</Pressable>
			))}
		</View>
	);
}

function NavButtons({ onBack, onNext, isFinal }: { onBack?: () => void; onNext: () => void; isFinal?: boolean }) {
	return (
		<View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 24 }}>
			<Pressable onPress={onBack} disabled={!onBack} style={{ opacity: onBack ? 1 : 0.3 }}>
				<Text style={{ fontSize: 16, color: '#6b7280' }}>Back</Text>
			</Pressable>
			<Pressable onPress={onNext} style={{ backgroundColor: '#2563eb', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 }}>
				<Text style={{ fontSize: 16, color: 'white', fontWeight: '600' }}>{isFinal ? 'Save' : 'Next'}</Text>
			</Pressable>
		</View>
	);
}

export default function DailyCheckInWizard() {
	const router = useRouter();
	const [step, setStep] = useState<number>(0);
	const [mood, setMood] = useState<number>(3);
	const [stress, setStress] = useState<number>(4);
	const [sleepHours, setSleepHours] = useState<string>('7');
	const [focus, setFocus] = useState<number>(5);
	const [resilience, setResilience] = useState<number>(3);

	const goNext = useCallback(() => setStep((s) => s + 1), []);
	const goBack = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);

	const onSubmit = useCallback(async () => {
		const parsedSleep = Math.max(0, Math.min(14, Number(sleepHours) || 0));
		const entry: CheckInEntry = {
			id: `${Date.now()}`,
			dateISO: new Date().toISOString(),
			mood,
			stress,
			sleepHours: parsedSleep,
			focus,
			resilience,
		};
		await saveCheckIn(entry);
		router.back();
	}, [mood, stress, sleepHours, focus, resilience, router]);

	return (
		<LinearGradient colors={["#f0f9ff", "#ffffff"]} style={{ flex: 1 }}>
			{step === 0 && (
				<View style={{ flex: 1 }}>
					<StepHeader title="How are you feeling today?" subtitle="Your mood helps guide gentle support." />
					<ScaleSelector
						min={1}
						max={5}
						value={mood}
						onChange={setMood}
						labels={{ 1: '😔', 2: '🙂', 3: '😊', 4: '😄', 5: '🤩' }}
					/>
					<NavButtons onNext={goNext} />
				</View>
			)}
			{step === 1 && (
				<View style={{ flex: 1 }}>
					<StepHeader title="Stress level" subtitle="0 calm — 10 overwhelmed" />
					<ScaleSelector min={0} max={10} value={stress} onChange={setStress} />
					<NavButtons onBack={goBack} onNext={goNext} />
				</View>
			)}
			{step === 2 && (
				<View style={{ flex: 1 }}>
					<StepHeader title="Sleep last night" subtitle="Hours of sleep" />
					<View style={{ paddingHorizontal: 24, paddingVertical: 16 }}>
						<TextInput
							keyboardType="numeric"
							value={sleepHours}
							onChangeText={setSleepHours}
							placeholder="e.g. 7"
							style={{ borderColor: '#d1d5db', borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 16, backgroundColor: '#ffffff' }}
						/>
					</View>
					<NavButtons onBack={goBack} onNext={goNext} />
				</View>
			)}
			{step === 3 && (
				<View style={{ flex: 1 }}>
					<StepHeader title="Focus today" subtitle="0 distracted — 10 deeply focused" />
					<ScaleSelector min={0} max={10} value={focus} onChange={setFocus} />
					<NavButtons onBack={goBack} onNext={goNext} />
				</View>
			)}
			{step === 4 && (
				<View style={{ flex: 1 }}>
					<StepHeader title="Resilience" subtitle="How strong do you feel in facing challenges?" />
					<ScaleSelector min={1} max={5} value={resilience} onChange={setResilience} labels={{ 1: '🌱', 2: '🌿', 3: '🌳', 4: '🕊️', 5: '✈️' }} />
					<NavButtons onBack={goBack} onNext={onSubmit} isFinal />
				</View>
			)}
		</LinearGradient>
	);
}