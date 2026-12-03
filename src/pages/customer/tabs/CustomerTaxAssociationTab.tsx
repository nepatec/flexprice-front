import { useParams, useOutletContext } from 'react-router';
import { TAXRATE_ENTITY_TYPE } from '@/models';
import TaxAssociationsCard from '@/components/molecules/TaxAssociationsCard';

type ContextType = {
	isArchived: boolean;
};

const CustomerTaxAssociationTab = () => {
	const { id: customerId } = useParams();
	const { isArchived } = useOutletContext<ContextType>();

	return <TaxAssociationsCard entityType={TAXRATE_ENTITY_TYPE.CUSTOMER} entityId={customerId!} readOnly={isArchived} />;
};

export default CustomerTaxAssociationTab;
