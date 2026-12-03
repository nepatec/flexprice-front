import { renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ReactNode } from 'react';

const changeActiveEnvironment = vi.fn();
const mockUseEnvironment = vi.fn();

vi.mock('@/hooks/useEnvironment', () => ({
	default: () => mockUseEnvironment(),
}));

import { useEnvironmentFromUrl } from './useEnvironmentFromUrl';

const setup = (url: string, isLoading = false) => {
	mockUseEnvironment.mockReturnValue({
		environments: [{ id: 'env_1' }, { id: 'env_2' }],
		activeEnvironment: { id: 'env_1' },
		changeActiveEnvironment,
		isLoading,
	});
	const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>;
	return renderHook(() => ({ pending: useEnvironmentFromUrl(), location: useLocation() }), { wrapper });
};

describe('useEnvironmentFromUrl', () => {
	beforeEach(() => changeActiveEnvironment.mockClear());

	it('activates a known environment and strips only the param', async () => {
		const { result } = setup('/product-catalog/plan/p1?environment_id=env_2&tab=x');
		await waitFor(() => expect(result.current.location.search).toBe('?tab=x'));
		expect(changeActiveEnvironment).toHaveBeenCalledWith('env_2');
		expect(result.current.location.pathname).toBe('/product-catalog/plan/p1');
		expect(result.current.pending).toBe(false);
	});

	it('ignores an unknown environment but still strips the param', async () => {
		const { result } = setup('/x?environment_id=env_nope');
		await waitFor(() => expect(result.current.location.search).toBe(''));
		expect(changeActiveEnvironment).not.toHaveBeenCalled();
	});

	it('waits while environments load', () => {
		const { result } = setup('/x?environment_id=env_2', true);
		expect(result.current.pending).toBe(true);
		expect(changeActiveEnvironment).not.toHaveBeenCalled();
	});
});
