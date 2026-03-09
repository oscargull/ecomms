// Dashboard for VENDEDOR role - Split Screen Layout
import NegocioControlCenter from './NegocioControlCenter';
import VendedorDashboardTabs from './VendedorDashboardTabs';
import NegocioSelector from './NegocioSelector';

export default function VendedorDashboard({ selectedBusiness }) {
  if (!selectedBusiness) {
    return <NegocioSelector />;
  }

  return (
    <div className="h-100 d-flex" style={{ overflow: 'hidden' }}>
      {/* Left Panel: Negocio Control Center (40-50% width) */}
      <NegocioControlCenter selectedBusiness={selectedBusiness} />
      
      {/* Right Panel: Context-Sensitive Dashboard (50-60% width) */}
      <VendedorDashboardTabs selectedBusiness={selectedBusiness} />
    </div>
  );
}

