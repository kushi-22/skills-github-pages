import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import AES from 'crypto-js/aes';
import Utf8 from 'crypto-js/enc-utf8';

const KEY_NAME = 'journal_key_v1';

async function getOrCreateKey(): Promise<string> {
	let key = await SecureStore.getItemAsync(KEY_NAME);
	if (!key) {
		// 32 bytes random key hex
		const bytes = Crypto.getRandomBytes ? Crypto.getRandomBytes(32) : new Uint8Array(32);
		if (!Crypto.getRandomBytes) {
			for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
		}
		key = Array.from(bytes)
			.map((b) => b.toString(16).padStart(2, '0'))
			.join('');
		await SecureStore.setItemAsync(KEY_NAME, key, { keychainService: 'udaan.journal' });
	}
	return key;
}

export async function encrypt(text: string): Promise<string> {
	const key = await getOrCreateKey();
	const cipher = AES.encrypt(text, key).toString();
	return cipher;
}

export async function decrypt(cipher: string): Promise<string> {
	const key = await getOrCreateKey();
	const bytes = AES.decrypt(cipher, key);
	return bytes.toString(Utf8);
}