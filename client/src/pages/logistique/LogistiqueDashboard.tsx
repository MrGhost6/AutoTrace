import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { dashboardApi } from '../../services/api';
import StatisticsGrid from '../../components/dashboard/StatisticsGrid';
import QuickActions from '../../components/dashboard/QuickActions';
import DashboardError from '../../components/dashboard/DashboardError';
import RecentNotifications from '../../components/dashboard/RecentNotifications';
import type { LogistiqueDashboardData } from '../../types';
import type { DashboardStat } from '../../components/dashboard/DashboardCard';
import type { QuickAction } from '../../components/dashboard/QuickActions';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function LogistiqueDashboard() {
  const [data, setData] = useState<LogistiqueDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await dashboardApi.getDashboard() as LogistiqueDashboardData;
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stats: DashboardStat[] = data ? [
    {
      title: 'Nombre total de véhicules',
      value: data.totalVehicles.toLocaleString(),
      icon: 'local_shipping',
      color: '#131b2e',
    },
    {
      title: 'Véhicules localisés',
      value: data.locatedVehicles.toLocaleString(),
      icon: 'location_on',
      color: '#10B981',
    },
    {
      title: 'Véhicules sans emplacement',
      value: data.vehiclesWithoutLocation.toLocaleString(),
      icon: 'location_off',
      color: '#ba1a1a',
    },
    {
      title: 'Dernier import',
      value: data.lastImport ? format(new Date(data.lastImport.uploaded_at), 'dd/MM/yyyy', { locale: fr }) : 'Aucun import',
      icon: 'description',
      color: '#515f74',
      subtitle: data.lastImport
        ? `${data.lastImport.file_name} • ${data.lastImport.rows_imported.toLocaleString()} lignes`
        : undefined,
    },
  ] : [];

  const quickActions: QuickAction[] = [
    { label: 'Importer ACHAT', icon: 'upload', route: '/importer' },
    { label: 'Importer MVT FIAT', icon: 'upload', route: '/importer' },
    { label: 'Recherche VIN', icon: 'search', route: '/recherche' },
  ];

  if (error) {
    return (
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>Tableau de bord</Typography>
        <Typography variant="body1" sx={{ color: '#45464d', mb: 4 }}>Gestion logistique.</Typography>
        <DashboardError message={error} onRetry={fetchData} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>
        Tableau de bord
      </Typography>
      <Typography variant="body1" sx={{ color: '#45464d', mb: 4 }}>
        Gestion logistique.
      </Typography>
      <StatisticsGrid stats={stats} loading={loading} />
      <RecentNotifications />
      <QuickActions title="Actions rapides" actions={quickActions} />
    </Box>
  );
}
