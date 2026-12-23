import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPortal } from 'react-dom';
import { describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom';
import FlexpriceTable from './Table';

// Menus, dialogs and sheets are portaled to <body>, but their React events still bubble to the row that renders them.
describe('FlexpriceTable row and cell clicks', () => {
	const setup = () => {
		const onRowClick = vi.fn();
		const onCellClick = vi.fn();
		const overlay = (text: string) => createPortal(<div>{text}</div>, document.body);
		render(
			<FlexpriceTable
				data={[{ id: 'row-1' }]}
				onRowClick={onRowClick}
				columns={[
					{ title: 'ID', fieldName: 'id' },
					{ title: 'Menu', render: () => overlay('row overlay') },
					{ title: 'Cell', onCellClick, render: () => <>cell{overlay('cell overlay')}</> },
				]}
			/>,
		);
		return { onRowClick, onCellClick };
	};

	it('ignores clicks in overlays opened from the row', async () => {
		const { onRowClick, onCellClick } = setup();
		await userEvent.click(screen.getByText('row overlay'));
		await userEvent.click(screen.getByText('cell overlay'));
		expect(onRowClick).not.toHaveBeenCalled();
		expect(onCellClick).not.toHaveBeenCalled();
	});

	it('still handles clicks inside the row', async () => {
		const { onRowClick, onCellClick } = setup();
		await userEvent.click(screen.getByText('row-1'));
		expect(onRowClick).toHaveBeenCalledTimes(1);
		await userEvent.click(screen.getByText('cell'));
		expect(onCellClick).toHaveBeenCalledTimes(1);
		expect(onRowClick).toHaveBeenCalledTimes(1);
	});
});
