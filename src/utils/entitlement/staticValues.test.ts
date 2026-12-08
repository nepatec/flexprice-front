import { describe, expect, it } from 'vitest';
import { formatStaticValues } from './staticValues';

describe('formatStaticValues', () => {
	it('lists the value of every source, duplicates included', () => {
		expect(formatStaticValues([{ static_value: '10' }, { static_value: '5' }, { static_value: '5' }, { static_value: 'unlimited' }])).toBe(
			'10, 5, 5, unlimited',
		);
	});

	it('is undefined without a value', () => {
		expect(formatStaticValues([{ static_value: null }, {}])).toBeUndefined();
		expect(formatStaticValues(undefined)).toBeUndefined();
	});
});
