// Dashboard View component - role-based dashboard
import { useAuth } from '../../../context/AuthContext';
import { useBusiness } from '../../../context/BusinessContext';
import GridContainer from '../../../components/grid/GridContainer';
import GridRow from '../../../components/grid/GridRow';
import GridColumn from '../../../components/grid/GridColumn';
import ClienteDashboard from './ClienteDashboard';
import VendedorDashboard from '../../vendedor/components/VendedorDashboard';
import AdminDashboard from '../../admin/components/AdminDashboard';

export default function DashboardView() {
  const { userRole } = useAuth();
  const { myBusiness } = useBusiness();

  return (
    <div className="dashboard-view p-4">
      <GridContainer>
        <GridRow>
          <GridColumn>
            {userRole === 'CLIENTE' && <ClienteDashboard />}
            {userRole === 'VENDEDOR' && (
              <VendedorDashboard selectedBusiness={myBusiness} />
            )}
            {userRole === 'ADMIN' && <AdminDashboard />}
          </GridColumn>
        </GridRow>
      </GridContainer>
    </div>
  );
}

