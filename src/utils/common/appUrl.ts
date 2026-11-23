/**
 * The app's absolute root URL: origin plus Vite's base path (VITE_BASE_PATH), without
 * a trailing slash, e.g. `https://stage.app.nepatec.de/flexprice`.
 *
 * Use this (or `appUrl`) instead of `window.location.origin` whenever an absolute link
 * into this app is built: behind the reverse proxy the app does not live at the origin's root.
 */
export function appRootUrl(origin: string = window.location.origin, basePath: string = import.meta.env.BASE_URL): string {
	return `${origin}${basePath}`.replace(/\/+$/, '');
}

/** Absolute URL of an app route, e.g. `appUrl('/login?sso=x')` → `https://host/flexprice/login?sso=x`. */
export function appUrl(path: string, rootUrl: string = appRootUrl()): string {
	const root = rootUrl.replace(/\/+$/, '');
	if (!path) return root;
	if (path.startsWith('?') || path.startsWith('#')) return `${root}/${path}`;
	return `${root}${path.startsWith('/') ? path : `/${path}`}`;
}
