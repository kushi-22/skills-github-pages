import AsyncStorage from '@react-native-async-storage/async-storage';

export type CheckIn = {
	id: string;
	dateISO: string;
	mood: number;
	stress: number;
	sleepHours: number;
	focus: number;
	resilience: number;
};

const STORAGE_KEY = 'checkins';

export async function loadRecentCheckIns(limit = 14): Promise<CheckIn[]> {
	const raw = await AsyncStorage.getItem(STORAGE_KEY);
	if (!raw) return [];
	try {
		const all = JSON.parse(raw) as CheckIn[];
		return all.slice(0, limit);
	} catch {
		return [];
	}
}

export function computeScore(entries: CheckIn[]): number {
	if (!entries.length) return 0;
	// Normalize components to 0..1, weight resilience and mood higher.
	const mapped = entries.map((e) => {
		const mood = (e.mood - 1) / 4; // 1..5 -> 0..1
		const stress = 1 - e.stress / 10; // 0..10 inverted
		const sleep = Math.min(1, Math.max(0, e.sleepHours / 8)); // up to 8h
		const focus = e.focus / 10; // 0..10
		const resilience = (e.resilience - 1) / 4; // 1..5 -> 0..1
		return 0.25 * mood + 0.20 * stress + 0.15 * sleep + 0.15 * focus + 0.25 * resilience;
	});
	const avg = mapped.reduce((a, b) => a + b, 0) / mapped.length;
	return Math.round(avg * 100);
}