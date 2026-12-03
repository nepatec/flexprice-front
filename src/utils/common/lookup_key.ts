const NANO_ID_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Generates a default lookup key in the sales-service id syntax: prefix + nanoid without symbols,
 * e.g. "pln_NFZWNpCaLXk0zZo0oI6jo". Kept in its own file to stay clear of upstream changes.
 */
export const generateLookupKey = (prefix: 'pln_' | 'adn_'): string => {
	let key: string = prefix;
	while (key.length < prefix.length + 21) {
		// 6 random bits per character; 62 and 63 are skipped to keep the distribution uniform
		const index = crypto.getRandomValues(new Uint8Array(1))[0] & 63;
		if (index < NANO_ID_ALPHABET.length) key += NANO_ID_ALPHABET[index];
	}
	return key;
};
