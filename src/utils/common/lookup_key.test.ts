import { describe, expect, it } from 'vitest';
import { generateLookupKey } from './lookup_key';

describe('generateLookupKey', () => {
	it('generates keys in the sales-service id syntax: prefix + nanoid without symbols', () => {
		expect(generateLookupKey('pln_')).toMatch(/^pln_[0-9a-zA-Z]{21}$/);
		expect(generateLookupKey('adn_')).toMatch(/^adn_[0-9a-zA-Z]{21}$/);
		expect(generateLookupKey('pln_')).not.toBe(generateLookupKey('pln_'));
	});
});
