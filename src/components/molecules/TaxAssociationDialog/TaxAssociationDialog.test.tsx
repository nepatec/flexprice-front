import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi } from 'vitest';
import { TAXRATE_ENTITY_TYPE } from '@/models/Tax';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
// Radix Select does not open reliably in jsdom; a native select keeps the test about the dialog.
vi.mock('@/components/atoms', async (importOriginal) => ({
	...(await importOriginal<typeof import('@/components/atoms')>()),
	Select: ({
		label,
		value,
		onChange,
		options,
	}: {
		label: string;
		value: string;
		onChange: (v: string) => void;
		options: { value: string; label: string }[];
	}) => (
		<label>
			{label}
			<select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
				<option value=''>-</option>
				{options.map((o) => (
					<option key={o.value} value={o.value}>
						{o.label}
					</option>
				))}
			</select>
		</label>
	),
}));
vi.mock('@/api/TaxApi', () => ({
	default: { listTaxRates: vi.fn().mockResolvedValue({ items: [{ id: '1', name: 'VAT', code: 'vat' }] }) },
}));

import TaxAssociationDialog from './TaxAssociationDialog';

const renderDialog = (entityType: TAXRATE_ENTITY_TYPE, onSave = vi.fn()) => {
	render(
		<QueryClientProvider client={new QueryClient()}>
			<TaxAssociationDialog open onOpenChange={vi.fn()} entityType={entityType} entityId='e1' onSave={onSave} onCancel={vi.fn()} />
		</QueryClientProvider>,
	);
	return onSave;
};

describe('TaxAssociationDialog currency', () => {
	it('shows the currency field for customers', () => {
		renderDialog(TAXRATE_ENTITY_TYPE.CUSTOMER);
		expect(screen.getByLabelText('taxAssociation.labelCurrency')).toBeTruthy();
	});

	it('hides the currency field for tenant defaults and omits currency on save', async () => {
		const onSave = renderDialog(TAXRATE_ENTITY_TYPE.TENANT);
		expect(screen.queryByLabelText('taxAssociation.labelCurrency')).toBeNull();
		fireEvent.change(await screen.findByRole('option', { name: /VAT/ }).then(() => screen.getByLabelText('taxAssociation.labelTaxRate')), {
			target: { value: 'vat' },
		});
		fireEvent.click(screen.getByText('taxAssociation.submitLink'));
		await waitFor(() => expect(onSave).toHaveBeenCalled());
		const payload = onSave.mock.calls[0][0];
		expect(payload.entity_type).toBe('tenant');
		expect(payload.currency).toBeUndefined();
	});
});
