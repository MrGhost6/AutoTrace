import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import DialogContentText from '@mui/material/DialogContentText';
import CircularProgress from '@mui/material/CircularProgress';
import { DataGrid, type GridColDef, type GridSortModel } from '@mui/x-data-grid';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { reservationsApi, catalogueApi } from '../../services/api';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import ReservationTimeline from '../../components/reservations/ReservationTimeline';
import ReservationDocumentsSection from '../../components/reservations/ReservationDocumentsSection';
import Icon from '../../components/ui/Icon';
import type { Reservation, ReservationStats, ReservationStatus as RS, TimelineEvent, FilterValues } from '../../types';

const STATUS_OPTIONS: { value: RS | ''; label: string }[] = [
  { value: '', label: 'Tous' },
  { value: 'PENDING', label: 'En attente' },
  { value: 'APPROVED', label: 'Approuvée' },
  { value: 'REJECTED', label: 'Refusée' },
  { value: 'EXPIRED', label: 'Expirée' },
  { value: 'COMPLETED', label: 'Terminée' },
];

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  try {
    return format(new Date(d), 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return d;
  }
}

function tempsRestant(expiresAt: string | null): { text: string; color: string } {
  if (!expiresAt) return { text: '—', color: '#76777d' };
  const now = new Date().getTime();
  const exp = new Date(expiresAt).getTime();
  if (isNaN(exp)) return { text: '—', color: '#76777d' };
  const diff = exp - now;
  if (diff <= 0) return { text: 'Expiré', color: '#ba1a1a' };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return { text: `${days}j ${hours}h`, color: days <= 2 ? '#F59E0B' : '#10B981' };
  return { text: `${hours}h`, color: '#ba1a1a' };
}

export default function ReservationsManagement() {
  const [rows, setRows] = useState<Reservation[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ReservationStats | null>(null);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RS | ''>('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [modelFilter, setModelFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterValues, setFilterValues] = useState<FilterValues | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const [approveConfirmOpen, setApproveConfirmOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [extendConfirmOpen, setExtendConfirmOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [validatePdfConfirmOpen, setValidatePdfConfirmOpen] = useState(false);
  const [rejectPdfDialogOpen, setRejectPdfDialogOpen] = useState(false);
  const [rejectPdfReason, setRejectPdfReason] = useState('');
  const [rejectPdfError, setRejectPdfError] = useState('');

  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [timelineLoading, setTimelineLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const sortField = sortModel[0];
      const result = await reservationsApi.getAll({
        page: page + 1,
        limit: pageSize,
        search: search || undefined,
        status: statusFilter || undefined,
        employee_id: undefined,
        brand: brandFilter || undefined,
        model: modelFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        sort_by: sortField?.field,
        sort_order: sortField?.sort?.toUpperCase() as 'ASC' | 'DESC' | undefined,
      });
      setRows(result.items);
      setTotal(result.total);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, search, statusFilter, brandFilter, modelFilter, dateFrom, dateTo]);

  const fetchStats = useCallback(async () => {
    try {
      const s = await reservationsApi.getStats();
      setStats(s);
    } catch {}
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    catalogueApi.getFilters().then(setFilterValues).catch(() => {});
  }, []);

  useEffect(() => {
    if (detailOpen && selectedReservation) {
      setTimelineLoading(true);
      reservationsApi.getTimeline(selectedReservation.id)
        .then(setTimelineEvents)
        .catch(() => setTimelineEvents([]))
        .finally(() => setTimelineLoading(false));
    } else {
      setTimelineEvents([]);
    }
  }, [detailOpen, selectedReservation]);

  const handleFilterReset = () => {
    setSearch('');
    setStatusFilter('');
    setEmployeeFilter('');
    setBrandFilter('');
    setModelFilter('');
    setDateFrom('');
    setDateTo('');
    setPage(0);
  };

  const openDetail = (r: Reservation) => {
    setSelectedReservation(r);
    setDetailOpen(true);
  };

  const handleApprove = async () => {
    if (!selectedReservation) return;
    setActionLoading(true);
    try {
      await reservationsApi.approve(selectedReservation.id);
      toast.success('Réservation acceptée.');
      setApproveConfirmOpen(false);
      setDetailOpen(false);
      await Promise.all([fetchData(), fetchStats()]);
    } catch (e: any) {
      toast.error(e?.message || 'Unable to process reservation.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedReservation) return;
    if (rejectReason.length < 10) {
      setRejectError('La raison doit contenir au moins 10 caractères');
      return;
    }
    if (rejectReason.length > 500) {
      setRejectError('La raison ne peut pas dépasser 500 caractères');
      return;
    }
    setActionLoading(true);
    try {
      await reservationsApi.reject(selectedReservation.id, rejectReason);
      toast.success('Réservation refusée.');
      setRejectDialogOpen(false);
      setDetailOpen(false);
      await Promise.all([fetchData(), fetchStats()]);
    } catch (e: any) {
      toast.error(e?.message || 'Unable to process reservation.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExtend = async () => {
    if (!selectedReservation) return;
    setActionLoading(true);
    try {
      await reservationsApi.extend(selectedReservation.id);
      toast.success('Réservation prolongée de 7 jours.');
      setExtendConfirmOpen(false);
      setDetailOpen(false);
      await Promise.all([fetchData(), fetchStats()]);
    } catch (e: any) {
      toast.error(e?.message || 'Unable to process reservation.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleValidatePdf = async () => {
    if (!selectedReservation) return;
    setActionLoading(true);
    try {
      await reservationsApi.validatePdf(selectedReservation.id);
      toast.success('Document validé avec succès.');
      setValidatePdfConfirmOpen(false);
      setDetailOpen(false);
      await Promise.all([fetchData(), fetchStats()]);
    } catch (e: any) {
      toast.error(e?.message || 'Unable to process reservation.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPdf = async () => {
    if (!selectedReservation) return;
    if (rejectPdfReason.length < 10) {
      setRejectPdfError('La raison doit contenir au moins 10 caractères');
      return;
    }
    if (rejectPdfReason.length > 500) {
      setRejectPdfError('La raison ne peut pas dépasser 500 caractères');
      return;
    }
    setActionLoading(true);
    try {
      await reservationsApi.rejectPdf(selectedReservation.id, rejectPdfReason);
      toast.success('Document refusé.');
      setRejectPdfDialogOpen(false);
      setDetailOpen(false);
      await Promise.all([fetchData(), fetchStats()]);
    } catch (e: any) {
      toast.error(e?.message || 'Unable to process reservation.');
    } finally {
      setActionLoading(false);
    }
  };

  const downloadPdf = async (r: Reservation) => {
    try {
      await reservationsApi.downloadPdf(r.id, r.pdfFileName || 'affectation.pdf');
    } catch {
      toast.error('Impossible de télécharger le document');
    }
  };

  const openRejectDialog = () => {
    setRejectReason('');
    setRejectError('');
    setRejectDialogOpen(true);
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'Réf.', width: 80,
      renderCell: (p) => <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>#{p.value}</Typography>,
    },
    { field: 'employeeName', headerName: 'Chef Commercial', width: 160,
      valueGetter: (_, r) => r.employee?.full_name || '—',
    },
    { field: 'marque', headerName: 'Marque', width: 120,
      valueGetter: (_, r) => r.vehicle?.marque || '—',
    },
    { field: 'modele', headerName: 'Modèle', width: 130,
      valueGetter: (_, r) => r.vehicle?.modele || '—',
    },
    { field: 'version', headerName: 'Version', width: 120,
      valueGetter: (_, r) => r.vehicle?.version || '—',
    },
    { field: 'couleur', headerName: 'Couleur', width: 110,
      valueGetter: (_, r) => r.vehicle?.couleur_ext || '—',
    },
    { field: 'emplacement', headerName: 'Emplacement', width: 140,
      valueGetter: (_, r) => r.vehicle?.current_emplacement || '—',
    },
    { field: 'createdAt', headerName: 'Date demande', width: 140,
      valueFormatter: (v) => formatDate(v as string),
    },
    { field: 'status', headerName: 'Statut', width: 120,
      renderCell: (p) => <StatusBadge status={p.value as string} />,
    },
    { field: 'documentCount', headerName: 'Justif.', width: 80,
      renderCell: (p) => p.value > 0
        ? <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem', color: '#131b2e' }}>{p.value}</Typography>
        : <Typography sx={{ color: '#76777d', fontSize: '0.8125rem' }}>—</Typography>,
    },
    { field: 'expiresAt', headerName: 'Temps restant', width: 120,
      renderCell: (p) => {
        const { text, color } = tempsRestant(p.value as string | null);
        return <Typography sx={{ color, fontWeight: 600, fontSize: '0.8125rem' }}>{text}</Typography>;
      },
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      sortable: false,
      renderCell: (p) => (
        <Button size="small" variant="outlined" startIcon={<Icon name="visibility" size={14} />} onClick={() => openDetail(p.row)}>
          Voir
        </Button>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>Réservations</Typography>
        <Typography variant="body2" sx={{ color: '#45464d', mt: 0.5 }}>Gestion des demandes de réservation</Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="schedule" label="En attente" value={stats?.pending ?? '—'} color="#F59E0B" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="check_circle" label="Acceptées" value={stats?.approved ?? '—'} color="#10B981" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="cancel" label="Refusées" value={stats?.rejected ?? '—'} color="#ba1a1a" loading={!stats} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="block" label="Expirées" value={stats?.expired ?? '—'} color="#76777d" loading={!stats} />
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
        <FormControl size="small" sx={{ minWidth: 140, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Marque</InputLabel>
          <Select value={brandFilter} label="Marque" onChange={(e) => { setBrandFilter(e.target.value); setPage(0); }}>
            <MenuItem value="">Toutes</MenuItem>
            {filterValues?.marques.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 140, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Modèle</InputLabel>
          <Select value={modelFilter} label="Modèle" onChange={(e) => { setModelFilter(e.target.value); setPage(0); }}>
            <MenuItem value="">Tous</MenuItem>
            {filterValues?.modeles.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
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
        <Button variant="text" startIcon={<Icon name="restart_alt" size={16} />} onClick={handleFilterReset} sx={{ whiteSpace: 'nowrap', width: { xs: '100%', sm: 'auto' } }}>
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

      <Dialog open={detailOpen} onClose={() => { if (!actionLoading) setDetailOpen(false); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1b1b1d', pb: 1 }}>
          Détails de la réservation #{selectedReservation?.id}
        </DialogTitle>
        <DialogContent>
          {selectedReservation && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <Typography sx={{ fontWeight: 600, color: '#45464d', mb: -1, fontSize: '0.8125rem' }}>Informations véhicule</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, p: 2, borderRadius: 1, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                <InfoItem label="Marque" value={selectedReservation.vehicle?.marque || '—'} />
                <InfoItem label="Modèle" value={selectedReservation.vehicle?.modele || '—'} />
                <InfoItem label="Version" value={selectedReservation.vehicle?.version || '—'} />
                <InfoItem label="Couleur" value={selectedReservation.vehicle?.couleur_ext || '—'} />
                <InfoItem label="Emplacement" value={selectedReservation.vehicle?.current_emplacement || '—'} />
                <InfoItem label="Date mouvement" value={formatDate(selectedReservation.vehicle?.current_movement_date)} />
              </Box>

              <Typography sx={{ fontWeight: 600, color: '#45464d', mb: -1, fontSize: '0.8125rem' }}>Informations réservation</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, p: 2, borderRadius: 1, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                <InfoItem label="Chef Commercial" value={selectedReservation.employee?.full_name || '—'} />
                <InfoItem label="Code employé" value={selectedReservation.employee?.code || '—'} />
                <InfoItem label="Date création" value={formatDate(selectedReservation.createdAt)} />
                <InfoItem label="Date expiration" value={formatDate(selectedReservation.expiresAt)} />
                <Box sx={{ gridColumn: 'span 2' }}>
                  <InfoItem label="Remarques" value={selectedReservation.remarks || 'Aucune remarque'} />
                </Box>
                <Box sx={{ gridColumn: 'span 2' }}>
                  <InfoItem label="Statut" value={<StatusBadge status={selectedReservation.status} />} />
                </Box>
                <Box sx={{ gridColumn: 'span 2' }}>
                  <InfoItem label="Statut PDF" value={<StatusBadge status={selectedReservation.pdfValidationStatus} />} />
                </Box>
                {selectedReservation.status === 'EXPIRED' && (
                  <Box sx={{ gridColumn: 'span 2' }}>
                    <Typography variant="body2" sx={{ color: '#76777d', fontWeight: 600, py: 0.5, px: 1.5, borderRadius: 0.5, bgcolor: '#f0edef', textAlign: 'center' }}>
                      Expirée le {formatDate(selectedReservation.expiredAt)} — Aucune action possible
                    </Typography>
                  </Box>
                )}
              </Box>

              <ReservationDocumentsSection
                reservationId={selectedReservation.id}
                reservationOwnerId={selectedReservation.employeeId}
              />

              {selectedReservation.pdfValidationStatus === 'PENDING' && (
                <Box>
                  <Typography sx={{ fontWeight: 600, color: '#45464d', mb: 1, fontSize: '0.8125rem' }}>Document d'affectation</Typography>
                  <Box sx={{ p: 2, borderRadius: 1, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                      <InfoItem label="Fichier" value={selectedReservation.pdfFileName || '—'} />
                      <InfoItem label="Taille" value={selectedReservation.pdfStoragePath ? '—' : '—'} />
                      <InfoItem label="Date téléversement" value={formatDate(selectedReservation.pdfUploadedAt)} />
                      <InfoItem label="Téléversé par" value={selectedReservation.pdfUploadedByEmployee?.full_name || '—'} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                      <Button size="small" variant="outlined" startIcon={<Icon name="download" size={14} />}
                        onClick={() => downloadPdf(selectedReservation)}>
                        Télécharger
                      </Button>
                      <Button size="small" variant="contained" color="success" startIcon={<Icon name="check_circle" size={14} />}
                        onClick={() => setValidatePdfConfirmOpen(true)} disabled={actionLoading}>
                        Valider
                      </Button>
                      <Button size="small" variant="contained" color="error" startIcon={<Icon name="cancel" size={14} />}
                        onClick={() => { setRejectPdfReason(''); setRejectPdfError(''); setRejectPdfDialogOpen(true); }} disabled={actionLoading}>
                        Refuser
                      </Button>
                    </Box>
                  </Box>
                </Box>
              )}

              {selectedReservation.pdfValidationStatus === 'APPROVED' && (
                <Box>
                  <Typography sx={{ fontWeight: 600, color: '#45464d', mb: 1, fontSize: '0.8125rem' }}>Document d'affectation</Typography>
                  <Box sx={{ p: 2, borderRadius: 1, bgcolor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                    <InfoItem label="Fichier" value={selectedReservation.pdfFileName || '—'} />
                    <InfoItem label="Validé par" value={selectedReservation.pdfValidatedByEmployee?.full_name || '—'} />
                    <InfoItem label="Validé le" value={formatDate(selectedReservation.pdfValidatedAt)} />
                    <Box sx={{ mt: 1 }}>
                      <Button size="small" variant="text" startIcon={<Icon name="download" size={14} />}
                        onClick={() => downloadPdf(selectedReservation)}>
                        Télécharger
                      </Button>
                    </Box>
                  </Box>
                </Box>
              )}

              {selectedReservation.pdfValidationStatus === 'REJECTED' && (
                <Box>
                  <Typography sx={{ fontWeight: 600, color: '#45464d', mb: 1, fontSize: '0.8125rem' }}>Document d'affectation</Typography>
                  <Box sx={{ p: 2, borderRadius: 1, bgcolor: '#ffdad6', border: '1px solid #f5b8b8' }}>
                    <InfoItem label="Fichier" value={selectedReservation.pdfFileName || '—'} />
                    <InfoItem label="Motif du refus" value={selectedReservation.pdfRejectionReason || '—'} />
                    <InfoItem label="Refusé par" value={selectedReservation.pdfValidatedByEmployee?.full_name || '—'} />
                    <InfoItem label="Refusé le" value={formatDate(selectedReservation.pdfValidatedAt)} />
                    <Box sx={{ mt: 1 }}>
                      <Button size="small" variant="text" startIcon={<Icon name="download" size={14} />}
                        onClick={() => downloadPdf(selectedReservation)}>
                        Télécharger
                      </Button>
                    </Box>
                  </Box>
                </Box>
              )}

              {selectedReservation.status === 'PENDING' && (
                <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 1 }}>
                  <Button variant="outlined" color="success" startIcon={<Icon name="thumb_up" size={16} />}
                    onClick={() => setApproveConfirmOpen(true)} disabled={actionLoading}>
                    Accepter
                  </Button>
                  <Button variant="outlined" color="error" startIcon={<Icon name="thumb_down" size={16} />}
                    onClick={openRejectDialog} disabled={actionLoading}>
                    Refuser
                  </Button>
                  <Button variant="outlined" startIcon={<Icon name="chevron_right" size={16} />}
                    onClick={() => setExtendConfirmOpen(true)} disabled={actionLoading}
                    sx={{ color: '#F59E0B', borderColor: '#F59E0B', '&:hover': { borderColor: '#D97706', bgcolor: '#FFFBEB' } }}>
                    Prolonger (+7 jours)
                  </Button>
                </Box>
              )}

              <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #c6c6cd' }}>
                <ReservationTimeline
                  events={timelineEvents}
                  loading={timelineLoading}
                  reservationId={selectedReservation.id}
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setDetailOpen(false)} disabled={actionLoading} sx={{ color: '#45464d' }}>Fermer</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={approveConfirmOpen} onClose={() => { if (!actionLoading) setApproveConfirmOpen(false); }} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Confirmer la réservation</DialogTitle>
        <DialogContent>
          <DialogContentText>Confirmez-vous l'acceptation de cette réservation ?</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setApproveConfirmOpen(false)} disabled={actionLoading} color="inherit">Annuler</Button>
          <Button onClick={handleApprove} variant="contained" color="success" disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={16} /> : undefined}>Confirmer</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={rejectDialogOpen} onClose={() => { if (!actionLoading) setRejectDialogOpen(false); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Refuser la réservation</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              label="Raison du refus"
              value={rejectReason}
              onChange={(e) => { setRejectReason(e.target.value); setRejectError(''); }}
              multiline
              rows={4}
              fullWidth
              error={!!rejectError}
              helperText={rejectError || `${rejectReason.length}/500 (10 minimum)`}
              disabled={actionLoading}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRejectDialogOpen(false)} disabled={actionLoading} color="inherit">Annuler</Button>
          <Button onClick={handleReject} variant="contained" color="error" disabled={actionLoading || rejectReason.length < 10}
            startIcon={actionLoading ? <CircularProgress size={16} /> : undefined}>Confirmer le refus</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={extendConfirmOpen} onClose={() => { if (!actionLoading) setExtendConfirmOpen(false); }} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Prolonger la réservation</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Voulez-vous prolonger cette réservation de 7 jours supplémentaires ?<br />
            La nouvelle date d'expiration sera le{' '}
            <strong>
              {selectedReservation?.expiresAt
                ? format(new Date(Math.max(new Date(selectedReservation.expiresAt).getTime(), Date.now()) + 7 * 24 * 60 * 60 * 1000), 'dd/MM/yyyy', { locale: fr })
                : format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'dd/MM/yyyy', { locale: fr })}
            </strong>.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setExtendConfirmOpen(false)} disabled={actionLoading} color="inherit">Annuler</Button>
          <Button onClick={handleExtend} variant="contained" disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={16} /> : undefined}
            sx={{ bgcolor: '#F59E0B', '&:hover': { bgcolor: '#D97706' } }}>
            Prolonger
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={validatePdfConfirmOpen} onClose={() => { if (!actionLoading) setValidatePdfConfirmOpen(false); }} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Valider le document</DialogTitle>
        <DialogContent>
          <DialogContentText>Confirmez-vous la validation du document d'affectation ?</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setValidatePdfConfirmOpen(false)} disabled={actionLoading} color="inherit">Annuler</Button>
          <Button onClick={handleValidatePdf} variant="contained" color="success" disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={16} /> : undefined}>Confirmer</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={rejectPdfDialogOpen} onClose={() => { if (!actionLoading) setRejectPdfDialogOpen(false); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Refuser le document</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              label="Raison du refus"
              value={rejectPdfReason}
              onChange={(e) => { setRejectPdfReason(e.target.value); setRejectPdfError(''); }}
              multiline
              rows={4}
              fullWidth
              error={!!rejectPdfError}
              helperText={rejectPdfError || `${rejectPdfReason.length}/500 (10 minimum)`}
              disabled={actionLoading}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRejectPdfDialogOpen(false)} disabled={actionLoading} color="inherit">Annuler</Button>
          <Button onClick={handleRejectPdf} variant="contained" color="error" disabled={actionLoading || rejectPdfReason.length < 10}
            startIcon={actionLoading ? <CircularProgress size={16} /> : undefined}>Confirmer le refus</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function InfoItem({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.75rem', color: '#76777d', fontWeight: 500, display: 'block', mb: 0.25 }}>{label}</Typography>
      <Box sx={{ fontWeight: 600, color: '#1b1b1d', fontSize: '0.875rem', ...(mono ? { fontFamily: 'monospace', fontSize: '0.8125rem' } : {}) }}>
        {value}
      </Box>
    </Box>
  );
}
