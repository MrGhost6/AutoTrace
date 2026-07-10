import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Grid from '@mui/material/Grid';
import { DataGrid } from '@mui/x-data-grid';
import { reservationsApi } from '../../services/api';
import Icon from '../../components/ui/Icon';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import ReservationTimeline from '../../components/reservations/ReservationTimeline';
import ReservationDocumentsSection from '../../components/reservations/ReservationDocumentsSection';
import type { Reservation, ReservationStats, ReservationStatus as RS, TimelineEvent } from '../../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

function InfoItem({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <Box>
      <Typography variant="caption" sx={{ color: '#515f74', fontWeight: 500, display: 'block', mb: 0.25 }}>
        {label}
      </Typography>
      <Box sx={{ fontWeight: 600, color: '#1b1b1d', fontSize: '0.875rem', ...(mono ? { fontFamily: 'monospace', fontSize: '0.8125rem' } : {}) }}>
        {value}
      </Box>
    </Box>
  );
}

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  try {
    return format(new Date(d), 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return d;
  }
}

const STATUS_OPTIONS: { value: RS | ''; label: string }[] = [
  { value: '', label: 'Tous' },
  { value: 'PENDING' as RS, label: 'En attente' },
  { value: 'APPROVED' as RS, label: 'Approuvée' },
  { value: 'REJECTED' as RS, label: 'Refusée' },
  { value: 'COMPLETED' as RS, label: 'Terminée' },
  { value: 'EXPIRED' as RS, label: 'Expirée' },
];

export default function ReservationSupervision() {
  const [rows, setRows] = useState<Reservation[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [sortModel, setSortModel] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RS | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [stats, setStats] = useState<ReservationStats | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [timelineLoading, setTimelineLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const result = await reservationsApi.getStats();
      setStats(result);
    } catch { /* ignore */ }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const sortField = sortModel[0];
      const result = await reservationsApi.getAll({
        page: page + 1,
        limit: pageSize,
        search: search || undefined,
        status: statusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        sort_by: sortField?.field,
        sort_order: sortField?.sort?.toUpperCase() as 'ASC' | 'DESC' | undefined,
      });
      setRows(result.items);
      setTotal(result.total);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, search, statusFilter, dateFrom, dateTo]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleFilterReset = () => {
    setSearch('');
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setPage(0);
  };

  const openDetail = async (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setDetailOpen(true);
    setTimelineLoading(true);
    try {
      const events = await reservationsApi.getTimeline(reservation.id);
      setTimeline(events);
    } catch { setTimeline([]); }
    setTimelineLoading(false);
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 80,
      renderCell: (p: any) => <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>#{p.value}</Typography>,
    },
    { field: 'employeeName', headerName: 'Chef Commercial', width: 160,
      valueGetter: (_: any, r: Reservation) => r.employee?.full_name || '—',
    },
    { field: 'departmentName', headerName: 'Département', width: 140,
      valueGetter: (_: any, r: Reservation) => r.employee?.department?.display_name || r.employee?.department?.name || '—',
    },
    { field: 'marque', headerName: 'Marque', width: 120,
      valueGetter: (_: any, r: Reservation) => r.vehicle?.marque || '—',
    },
    { field: 'modele', headerName: 'Modèle', width: 130,
      valueGetter: (_: any, r: Reservation) => r.vehicle?.modele || '—',
    },
    { field: 'version', headerName: 'Version', width: 120,
      valueGetter: (_: any, r: Reservation) => r.vehicle?.version || '—',
    },
    { field: 'couleur', headerName: 'Couleur', width: 110,
      valueGetter: (_: any, r: Reservation) => r.vehicle?.couleur_ext || '—',
    },
    { field: 'emplacement', headerName: 'Emplacement actuel', width: 150,
      valueGetter: (_: any, r: Reservation) => r.vehicle?.current_emplacement || '—',
    },
    { field: 'status', headerName: 'Statut', width: 120,
      renderCell: (p: any) => <StatusBadge status={p.value as string} />,
    },
    { field: 'documentCount', headerName: 'Justif.', width: 80,
      renderCell: (p: any) => p.value > 0
        ? <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem', color: '#131b2e' }}>{p.value}</Typography>
        : <Typography sx={{ color: '#76777d', fontSize: '0.8125rem' }}>—</Typography>,
    },
    { field: 'createdAt', headerName: 'Date', width: 140,
      valueFormatter: (v: any) => formatDate(v as string),
    },
    { field: 'assignedLogistique', headerName: 'Assigné (Logistique)', width: 160,
      valueGetter: (_: any, r: Reservation) => r.approvedByEmployee?.full_name || 'En attente',
    },
    { field: 'currentStep', headerName: 'Étape', width: 200,
      valueGetter: (_: any, r: Reservation) => r.currentStep || '—',
      renderCell: (p: any) => (
        <Typography sx={{ fontSize: '0.8rem', color: p.value === 'Terminée' ? '#10B981' : p.value === 'Refusée' || p.value === 'Expirée' ? '#DC2626' : '#F59E0B' }}>
          {p.value}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      sortable: false,
      renderCell: (p: any) => (
        <Button size="small" variant="outlined" startIcon={<Icon name="visibility" size={14} />} onClick={() => openDetail(p.row)}>
          Voir
        </Button>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>Tableau de bord</Typography>
        <Typography variant="body1" sx={{ color: '#515f74', mb: 4 }}>Vue d'ensemble de l'application.</Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="schedule" label="Nombre total de véhicules" value={stats?.totalVehicles?.toLocaleString() || '—'} iconSize={20} loading={!stats} color="" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="group" label="Employés" value={stats?.employees || '—'} color="" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="business" label="Départements" value={stats?.departments || '—'} color="" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="description" label="Dernier import" value={stats?.lastImport ? format(new Date(stats.lastImport.uploaded_at), 'dd/MM/yyyy', { locale: fr }) : 'Aucun import'} iconSize={20} loading={!stats} color="" subtitle={stats?.lastImport ? `${stats.lastImport.file_name} • ${stats.lastImport.rows_imported.toLocaleString()} lignes` : undefined} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="person_check" label="Utilisateurs connectés" value={stats?.activeSessions || '—'} color="" loading={!stats} />
        </Grid>
      </Grid>

      <StatisticsGrid stats={stats} loading={loading} />
      {data && (
        <RecentActivityPreview activities={data.recentActivities} loading={loading} />
      )}
      <RecentReservations />
      <RecentNotifications />
      <QuickActions title="Actions rapides" actions={quickActions} />
    </Box>
  );
}
