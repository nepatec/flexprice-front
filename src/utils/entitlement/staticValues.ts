/**
 * The static value of every entitlement behind a feature, e.g. "10, 5" for a plan and an add-on: Flexprice's
 * aggregate keeps the distinct values only and upstream shows the first. Kept in its own file to stay clear of
 * upstream changes.
 */
export const formatStaticValues = (sources: { static_value?: string | null }[] = []): string | undefined =>
	sources
		.map((source) => source.static_value)
		.filter(Boolean)
		.join(', ') || undefined;
