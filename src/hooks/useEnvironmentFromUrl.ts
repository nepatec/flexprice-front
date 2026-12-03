import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import useEnvironment from '@/hooks/useEnvironment';

export const ENVIRONMENT_URL_PARAM = 'environment_id';

/**
 * Deep links (`?environment_id=env_xxx`) select the active environment, then the param is
 * stripped from the URL. Unknown ids are just dropped. Returns `true` while a param is still
 * pending, so the caller can hold back the routed page until the right environment is active
 * and its first requests don't go out with the previous X-Environment-ID.
 */
export const useEnvironmentFromUrl = (): boolean => {
	const [searchParams, setSearchParams] = useSearchParams();
	const { environments, activeEnvironment, changeActiveEnvironment, isLoading } = useEnvironment();
	const requestedId = searchParams.get(ENVIRONMENT_URL_PARAM);

	useEffect(() => {
		if (!requestedId || isLoading) return;
		if (requestedId !== activeEnvironment?.id && environments.some((env) => env.id === requestedId)) {
			changeActiveEnvironment(requestedId);
		}
		setSearchParams(
			(prev) => {
				const next = new URLSearchParams(prev);
				next.delete(ENVIRONMENT_URL_PARAM);
				return next;
			},
			{ replace: true },
		);
	}, [requestedId, isLoading, environments, activeEnvironment?.id, changeActiveEnvironment, setSearchParams]);

	return !!requestedId;
};
