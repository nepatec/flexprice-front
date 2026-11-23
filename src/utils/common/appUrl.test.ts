import { describe, it, expect } from 'vitest';
import { appRootUrl, appUrl } from './appUrl';

const ORIGIN = 'https://dashboard.example.com';

describe('appRootUrl', () => {
	it('joins origin and base path without a trailing slash', () => {
		expect(appRootUrl(ORIGIN, '/')).toBe(ORIGIN);
		expect(appRootUrl(ORIGIN, '/flexprice/')).toBe(`${ORIGIN}/flexprice`);
	});
});

describe('appUrl', () => {
	it('prefixes a route with the root URL', () => {
		expect(appUrl('/login?sso=t1', ORIGIN)).toBe(`${ORIGIN}/login?sso=t1`);
		expect(appUrl('/login?sso=t1', `${ORIGIN}/flexprice`)).toBe(`${ORIGIN}/flexprice/login?sso=t1`);
		expect(appUrl('login', `${ORIGIN}/flexprice/`)).toBe(`${ORIGIN}/flexprice/login`);
	});

	it('handles the root itself and query-only paths', () => {
		expect(appUrl('', `${ORIGIN}/flexprice`)).toBe(`${ORIGIN}/flexprice`);
		expect(appUrl('?x=1', `${ORIGIN}/flexprice`)).toBe(`${ORIGIN}/flexprice/?x=1`);
	});
});
