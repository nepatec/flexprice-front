import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardHeader, AddButton, Loader, NoDataCard, ShortPagination, Tooltip } from '@/components/atoms';
import { useCurrentUserPermissions } from '@/hooks/useCurrentUserPermissions';
import { useExternalTaxEngine } from '@/hooks/useExternalTaxEngine';
import { ApiDocsContent } from '@/components/molecules';
import { API_DOCS_TAGS } from '@/constants/apiDocsTags';
import TaxApi from '@/api/TaxApi';
import EnvironmentApi from '@/api/EnvironmentApi';
import { ENTITY_STATUS, TAXRATE_ENTITY_TYPE, EXPAND } from '@/models';
import usePagination from '@/hooks/usePagination';
import toast from 'react-hot-toast';
import { TaxAssociationTable, TaxAssociationDialog } from '@/components/molecules';
import { CreateTaxAssociationRequest } from '@/types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TaxAssociationsCardProps {
	entityType: TAXRATE_ENTITY_TYPE;
	entityId: string;
	readOnly?: boolean;
	/** URL page-param prefix, for pages that show other paginated lists. */
	paginationPrefix?: string;
	title?: string;
	subtitle?: string;
	emptyTitle?: string;
	emptySubtitle?: string;
}

const TaxAssociationsCard = ({
	entityType,
	entityId,
	readOnly,
	paginationPrefix,
	title,
	subtitle,
	emptyTitle,
	emptySubtitle,
}: TaxAssociationsCardProps) => {
	const { t } = useTranslation('customers');
	const { limit, offset, page } = usePagination({ prefix: paginationPrefix });
	const [dialogOpen, setDialogOpen] = useState(false);
	const { can } = useCurrentUserPermissions();
	const canWriteTax = can('tax', 'write');
	// The backend rejects CreateTaxAssociation outright while an external engine is
	// in force, so the control is disabled rather than left to fail on submit.
	const { isExternal: isExternalTaxEngine, provider: taxProvider } = useExternalTaxEngine();

	const {
		data: taxAssociationsData,
		isLoading,
		isError,
		refetch,
	} = useQuery({
		// With the environment: the tenant id is the same in every environment
		queryKey: ['fetchTaxAssociations', EnvironmentApi.getActiveEnvironmentId(), entityType, entityId, page],
		queryFn: () =>
			TaxApi.listTaxAssociations({
				entity_type: entityType,
				entity_id: entityId,
				limit,
				offset,
				expand: EXPAND.TAX_RATE,
				status: ENTITY_STATUS.PUBLISHED,
			}),
		enabled: !!entityId,
	});

	const createTaxAssociationMutation = useMutation({
		mutationFn: (payload: CreateTaxAssociationRequest) => TaxApi.createTaxAssociation(payload),
		onSuccess: () => {
			toast.success('Tax association created successfully');
			setDialogOpen(false);
			refetch();
		},
		onError: (error: Error) => {
			toast.error(error.message || 'Failed to create tax association. Please try again.');
		},
	});

	if (isLoading) {
		return <Loader />;
	}

	if (isError) {
		toast.error('Error fetching tax associations');
	}

	const addDisabledReason = isExternalTaxEngine
		? t('tabPanels.tax.externalEngineTooltip', { provider: taxProvider })
		: !canWriteTax
			? t('tabPanels.tax.writeDeniedTooltip')
			: null;

	const addTaxAssociationCta =
		!readOnly &&
		(addDisabledReason ? (
			<Tooltip content={addDisabledReason}>
				<span tabIndex={0} className='inline-block'>
					<AddButton disabled />
				</span>
			</Tooltip>
		) : (
			<AddButton onClick={() => setDialogOpen(true)} disabled={false} />
		));

	const items = taxAssociationsData?.items ?? [];

	return (
		<div className='space-y-6'>
			<ApiDocsContent tags={API_DOCS_TAGS.TaxAssociations} />
			{items.length ? (
				<Card variant='notched'>
					<CardHeader title={title ?? t('tabPanels.tax.associationsTitle')} subtitle={subtitle} cta={addTaxAssociationCta} />
					<TaxAssociationTable data={items} showDelete={!readOnly && canWriteTax} />
					<ShortPagination
						prefix={paginationPrefix}
						unit={t('tabPanels.tax.associationsPaginationUnit')}
						totalItems={taxAssociationsData?.pagination.total ?? 0}
					/>
				</Card>
			) : (
				<NoDataCard
					title={emptyTitle ?? t('tabPanels.tax.emptyTitle')}
					subtitle={emptySubtitle ?? t('tabPanels.tax.emptySubtitle')}
					cta={addTaxAssociationCta}
				/>
			)}

			<TaxAssociationDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				entityType={entityType}
				entityId={entityId}
				onSave={(data) => createTaxAssociationMutation.mutate(data)}
				onCancel={() => setDialogOpen(false)}
			/>
		</div>
	);
};

export default TaxAssociationsCard;
