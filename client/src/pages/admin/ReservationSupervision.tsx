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
        <Typography variant="h5" sx={{ fontWeight: 700 }}>Supervision des réservations</Typography>
        <Typography variant="body2" sx={{ color: '#515f74', mt: 0.5 }}>Vue d'ensemble de toutes les réservations</Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard icon="schedule" label="En attente" value={stats?.pending ?? '—'} color="#F59E0B" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard icon="check_circle" label="Approuvées" value={stats?.approved ?? '—'} color="#10B981" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard icon="cancel" label="Refusées" value={stats?.rejected ?? '—'} color="#DC2626" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard icon="block" label="Expirées" value={stats?.expired ?? '—'} color="#94A3B8" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard icon="check_circle" label="Terminées" value={stats ? (stats as any).completed ?? '—' : '—'} color="#10B981" loading={!stats} />
        </Grid>
      </Grid>

      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Recherche"
          placeholder="CC, marque, modèle, version..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          size="small"
          sx={{ minWidth: 200, width: { xs: '100%', sm: 'auto' } }}
          slotProps={{ input: { startAdornment: <Icon name="search" size={16} style={{ marginRight: 8, color: '#76777d' }} /> } }}
        />
        <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Statut</InputLabel>
          <Select value={statusFilter} label="Statut" onChange={(e) => { setStatusFilter(e.target.value as RS | ''); setPage(0); }}>
            {STATUS_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label="Date début"
          type="date"
          value={dateFrom}
          onChange={(e) => { setDateFrom(e.target.value); setPage(0); }}
          size="small"
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ minWidth: 160, width: { xs: '100%', sm: 'auto' } }}
        />
        <TextField
          label="Date fin"
          type="date"
          value={dateTo}
          onChange={(e) => { setDateTo(e.target.value); setPage(0); }}
          size="small"
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ minWidth: 160, width: { xs: '100%', sm: 'auto' } }}
        />
        <Button variant="text" startIcon={<Icon name="refresh" size={16} />} onClick={handleFilterReset} sx={{ whiteSpace: 'nowrap', width: { xs: '100%', sm: 'auto' } }}>
          Réinitialiser
        </Button>
      </Paper>

      <Paper sx={{ height: { xs: 'auto', sm: 600 }, width: '100%', overflow: 'auto' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          paginationMode="server"
          sortingMode="server"
          rowCount={total}
          paginationModel={{ page, pageSize }}
          onPaginationModelChange={(m) => { setPage(m.page); setPageSize(m.pageSize); }}
          onSortModelChange={(m) => setSortModel(m)}
          loading={loading}
          pageSizeOptions={[20, 50, 100]}
          disableRowSelectionOnClick
          getRowId={(r) => r.id}
          autoHeight
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell:focus': { outline: 'none' },
            '& .MuiDataGrid-columnHeaders': { minWidth: 900 },
            '& .MuiDataGrid-virtualScroller': { overflow: { xs: 'auto', sm: 'overlay' } },
          }}
        />
      </Paper>

      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1b1b1d', pb: 1 }}>
          Détails de la réservation #{selectedReservation?.id}
        </DialogTitle>
        <DialogContent>
          {selectedReservation && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#515f74', mb: -1 }}>Informations véhicule</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, p: 2, borderRadius: 2, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                <InfoItem label="VIN" value={selectedReservation.vehicle?.vin || '—'} mono />
                <InfoItem label="Châssis" value={selectedReservation.vehicle?.id?.toString() || '—'} />
                <InfoItem label="Marque" value={selectedReservation.vehicle?.marque || '—'} />
                <InfoItem label="Modèle" value={selectedReservation.vehicle?.modele || '—'} />
                <InfoItem label="Version" value={selectedReservation.vehicle?.version || '—'} />
                <InfoItem label="Couleur" value={selectedReservation.vehicle?.couleur_ext || '—'} />
                <InfoItem label="Emplacement" value={selectedReservation.vehicle?.current_emplacement || '—'} />
                <InfoItem label="Date mouvement" value={formatDate(selectedReservation.vehicle?.current_movement_date)} />
              </Box>

              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#515f74', mb: -1 }}>Informations réservation</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, p: 2, borderRadius: 2, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                <InfoItem label="Chef Commercial" value={selectedReservation.employee?.full_name || '—'} />
                <InfoItem label="Département" value={selectedReservation.employee?.department?.display_name || selectedReservation.employee?.department?.name || '—'} />
                <InfoItem label="Date création" value={formatDate(selectedReservation.createdAt)} />
                <InfoItem label="Date expiration" value={formatDate(selectedReservation.expiresAt)} />
                <InfoItem label="Étape actuelle" value={selectedReservation.currentStep || '—'} />
                <InfoItem label="Assigné à" value={selectedReservation.approvedByEmployee?.full_name || 'En attente'} />
                <Box sx={{ gridColumn: 'span 2' }}>
                  <InfoItem label="Motif" value={selectedReservation.motif || '—'} />
                </Box>
                <Box sx={{ gridColumn: 'span 2' }}>
                  <InfoItem label="Remarques" value={selectedReservation.remarks || 'Aucune remarque'} />
                </Box>
                <InfoItem label="Statut" value={<StatusBadge status={selectedReservation.status} />} />
                {selectedReservation.pdfValidationStatus !== 'NONE' && (
                  <InfoItem label="Statut PDF" value={<StatusBadge status={selectedReservation.pdfValidationStatus} />} />
                )}
              </Box>

              {selectedReservation.pdfFileName && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#515f74', mb: 1 }}>Document d'affectation</Typography>
                  <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                      <InfoItem label="Fichier" value={selectedReservation.pdfFileName} />
                      <InfoItem label="Date téléversement" value={formatDate(selectedReservation.pdfUploadedAt)} />
                      <InfoItem label="Téléversé par" value={selectedReservation.pdfUploadedByEmployee?.full_name || '—'} />
                      <InfoItem label="Validé par" value={selectedReservation.pdfValidatedByEmployee?.full_name || '—'} />
                      {selectedReservation.pdfRejectionReason && (
                        <Box sx={{ gridColumn: 'span 2' }}>
                          <InfoItem label="Motif du refus" value={selectedReservation.pdfRejectionReason} />
                        </Box>
                      )}
                    </Box>
                    <Box sx={{ mt: 1 }}>
                      <Button size="small" variant="outlined" startIcon={<Icon name="download" size={14} />}
                        onClick={async () => {
                          if (selectedReservation.id) {
                            await reservationsApi.downloadPdf(selectedReservation.id, selectedReservation.pdfFileName || 'affectation.pdf');
                          }
                        }}>
                        Télécharger
                      </Button>
                    </Box>
                  </Box>
                </Box>
              )}

              <ReservationDocumentsSection
                reservationId={selectedReservation.id}
                reservationOwnerId={selectedReservation.employeeId}
              />

              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#515f74', mb: 1, mt: 1 }}>
                Historique de la réservation
              </Typography>
              <ReservationTimeline events={timeline} loading={timelineLoading} />
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
