import { useEffect, useState } from 'react';
import { View, Text, Pressable, TextInput, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CONTACTS_KEY = 'trusted_contacts_v1';

type Contact = { id: string; name: string; phone: string };

const helplines = [
	{ name: 'National Helpline (India) 112', phone: '112' },
	{ name: 'Snehi Helpline', phone: '9582208181' },
	{ name: 'iCall TISS', phone: '9152987821' },
];

export default function SafetyScreen() {
	const [contacts, setContacts] = useState<Contact[]>([]);
	const [name, setName] = useState('');
	const [phone, setPhone] = useState('');
	useEffect(() => {
		AsyncStorage.getItem(CONTACTS_KEY).then((raw) => { if (!raw) return; try { setContacts(JSON.parse(raw) as Contact[]); } catch {} });
	}, []);
	const add = async () => {
		if (!name.trim() || !phone.trim()) return;
		const next: Contact = { id: `${Date.now()}`, name: name.trim(), phone: phone.trim() };
		const updated = [next, ...contacts].slice(0, 10);
		setContacts(updated);
		setName(''); setPhone('');
		await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(updated));
	};
	return (
		<View style={{ flex: 1, padding: 16 }}>
			<Text style={{ fontSize: 20, fontWeight: '600', color: '#111827' }}>Safety & Support</Text>
			<Text style={{ marginTop: 8, color: '#374151' }}>In crisis, contact a trusted adult or use these helplines.</Text>
			<View style={{ marginTop: 12 }}>
				{helplines.map((h) => (
					<View key={h.phone} style={{ padding: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, marginVertical: 6 }}>
						<Text style={{ fontWeight: '600', color: '#111827' }}>{h.name}</Text>
						<Pressable onPress={() => Linking.openURL(`tel:${h.phone}`)} style={{ marginTop: 6, alignSelf: 'flex-start', backgroundColor: '#ef4444', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 }}>
							<Text style={{ color: 'white', fontWeight: '600' }}>Call {h.phone}</Text>
						</Pressable>
					</View>
				))}
			</View>
			<Text style={{ marginTop: 16, fontSize: 16, fontWeight: '600', color: '#111827' }}>Trusted contacts</Text>
			{contacts.map((c) => (
				<View key={c.id} style={{ padding: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, marginVertical: 6 }}>
					<Text style={{ color: '#111827' }}>{c.name}</Text>
					<Pressable onPress={() => Linking.openURL(`tel:${c.phone}`)} style={{ marginTop: 6, alignSelf: 'flex-start', backgroundColor: '#10b981', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 }}>
						<Text style={{ color: 'white', fontWeight: '600' }}>Call</Text>
					</Pressable>
				</View>
			))}
			<View style={{ marginTop: 8 }}>
				<TextInput value={name} onChangeText={setName} placeholder="Name" style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 10, backgroundColor: '#ffffff', marginBottom: 8 }} />
				<TextInput value={phone} onChangeText={setPhone} placeholder="Phone" keyboardType="phone-pad" style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 10, backgroundColor: '#ffffff' }} />
				<Pressable onPress={add} style={{ marginTop: 8, alignSelf: 'flex-start', backgroundColor: '#2563eb', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}>
					<Text style={{ color: 'white', fontWeight: '600' }}>Add</Text>
				</Pressable>
			</View>
		</View>
	);
}