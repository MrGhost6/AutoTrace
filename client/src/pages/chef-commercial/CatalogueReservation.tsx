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
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Icon from '../../components/ui/Icon';
import toast from 'react-hot-toast';
import { catalogueApi, reservationsApi } from '../../services/api';
import type { CatalogueVehicle, FilterValues } from '../../types';

type SortField = 'marque' | 'modele' | 'version' | 'couleur' | 'emplacement';

const SORT_OPTIONS: { field: SortField; label: string }[] = [
  { field: 'marque', label: 'Marque' },
  { field: 'modele', label: 'Modèle' },
  { field: 'version', label: 'Version' },
  { field: 'couleur', label: 'Couleur' },
  { field: 'emplacement', label: 'Emplacement' },
];

export default function CatalogueReservation() {
  const [vehicles, setVehicles] = useState<CatalogueVehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<FilterValues | null>(null);
  const [marqueFilter, setMarqueFilter] = useState('');
  const [modeleFilter, setModeleFilter] = useState('');
  const [versionFilter, setVersionFilter] = useState('');
  const [couleurFilter, setCouleurFilter] = useState('');
  const [emplacementFilter, setEmplacementFilter] = useState('');

  const [sortField, setSortField] = useState<SortField>('marque');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<CatalogueVehicle | null>(null);
  const [reserving, setReserving] = useState(false);

  const fetchFilters = useCallback(async () => {
    try {
      const f = await catalogueApi.getFilters();
      setFilters(f);
    } catch {}
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const result = await catalogueApi.getVehicles({
        page: page + 1,
        limit: rowsPerPage,
        search: search || undefined,
        marque: marqueFilter || undefined,
        modele: modeleFilter || undefined,
        version: versionFilter || undefined,
        couleur: couleurFilter || undefined,
        emplacement: emplacementFilter || undefined,
        sort_by: sortField,
        sort_order: sortOrder,
      });
      setVehicles(result.items);
      setTotal(result.total);
    } catch {
      toast.error('Impossible de charger le catalogue');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, marqueFilter, modeleFilter, versionFilter, couleurFilter, emplacementFilter, sortField, sortOrder]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((o) => (o === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortField(field);
      setSortOrder('ASC');
    }
    setPage(0);
  };

  const handleFilterReset = () => {
    setSearch('');
    setMarqueFilter('');
    setModeleFilter('');
    setVersionFilter('');
    setCouleurFilter('');
    setEmplacementFilter('');
    setPage(0);
  };

  const openReserveDialog = (v: CatalogueVehicle) => {
    setSelectedVehicle(v);
    setDialogOpen(true);
  };

  const handleReserve = async () => {
    if (!selectedVehicle) return;
    setReserving(true);
    try {
      await reservationsApi.create(selectedVehicle.id, 'Réservation catalogue');
      toast.success('Réservation créée avec succès.');
      setDialogOpen(false);
      await fetchVehicles();
    } catch (e: any) {
      toast.error(e?.message || 'Erreur lors de la création');
    } finally {
      setReserving(false);
    }
  };

  const hasActiveFilters = marqueFilter || modeleFilter || versionFilter || couleurFilter || emplacementFilter || search;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>Catalogue de réservation</Typography>
        <Typography variant="body2" sx={{ color: '#515f74', mt: 0.5 }}>
          Parcourez les véhicules disponibles et créez des réservations
        </Typography>
      </Box>

      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Recherche"
          placeholder="Marque, modèle ou version..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          size="small"
          sx={{ minWidth: 220, width: { xs: '100%', sm: 'auto' } }}
          slotProps={{ input: { startAdornment: <Icon name="search" size={16} style={{ marginRight: 8, color: '#76777d' }} /> } }}
        />

        <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Marque</InputLabel>
          <Select value={marqueFilter} label="Marque" onChange={(e) => { setMarqueFilter(e.target.value); setPage(0); }}>
            <MenuItem value="">Toutes</MenuItem>
            {filters?.marques.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Modèle</InputLabel>
          <Select value={modeleFilter} label="Modèle" onChange={(e) => { setModeleFilter(e.target.value); setPage(0); }}>
            <MenuItem value="">Tous</MenuItem>
            {filters?.modeles.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Version</InputLabel>
          <Select value={versionFilter} label="Version" onChange={(e) => { setVersionFilter(e.target.value); setPage(0); }}>
            <MenuItem value="">Toutes</MenuItem>
            {filters?.versions.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Couleur</InputLabel>
          <Select value={couleurFilter} label="Couleur" onChange={(e) => { setCouleurFilter(e.target.value); setPage(0); }}>
            <MenuItem value="">Toutes</MenuItem>
            {filters?.couleurs.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Emplacement</InputLabel>
          <Select value={emplacementFilter} label="Emplacement" onChange={(e) => { setEmplacementFilter(e.target.value); setPage(0); }}>
            <MenuItem value="">Tous</MenuItem>
            {filters?.emplacements.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
          </Select>
        </FormControl>

        <Button variant="text" startIcon={<Icon name="refresh" size={16} />} onClick={handleFilterReset} disabled={!hasActiveFilters} sx={{ whiteSpace: 'nowrap', width: { xs: '100%', sm: 'auto' } }}>
          Réinitialiser
        </Button>
      </Paper>

      <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              {SORT_OPTIONS.map((opt) => (
                <TableCell key={opt.field} sx={{ fontWeight: 600 }}>
                  <TableSortLabel
                    active={sortField === opt.field}
                    direction={sortField === opt.field ? (sortOrder === 'ASC' ? 'asc' : 'desc') : 'asc'}
                    onClick={() => handleSort(opt.field)}
                  >
                    {opt.label}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell sx={{ fontWeight: 600 }} align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}><Skeleton variant="rounded" height={24} /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : vehicles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" sx={{ color: '#76777d' }}>
                    Aucun véhicule trouvé
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              vehicles.map((v, idx) => (
                <TableRow key={idx} hover>
                  <TableCell>{v.marque || '—'}</TableCell>
                  <TableCell>{v.modele || '—'}</TableCell>
                  <TableCell>{v.version || '—'}</TableCell>
                  <TableCell>{v.couleur || '—'}</TableCell>
                  <TableCell>{v.emplacement_actuel || '—'}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="contained"
                      color="primary"
                      startIcon={<Icon name="directions_car" size={14} />}
                      onClick={() => openReserveDialog(v)}
                      sx={{ fontSize: '0.8125rem' }}
                    >
                      Réserver
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
          rowsPerPageOptions={[20, 50, 100]}
          labelRowsPerPage="Lignes par page"
        />
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => { if (!reserving) setDialogOpen(false); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1b1b1d', pb: 1 }}>
          Nouvelle réservation
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#515f74' }}>Récapitulatif du véhicule</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, p: 2, borderRadius: 2, bgcolor: '#fcf8fa', border: '1px solid #c6c6cd' }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Marque</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{selectedVehicle?.marque || '—'}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Modèle</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{selectedVehicle?.modele || '—'}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Version</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{selectedVehicle?.version || '—'}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Couleur</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{selectedVehicle?.couleur || '—'}</Typography>
              </Box>
              <Box sx={{ gridColumn: 'span 2' }}>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Emplacement actuel</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{selectedVehicle?.emplacement_actuel || 'Non localisé'}</Typography>
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={reserving} sx={{ color: '#515f74' }}>
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handleReserve}
            disabled={reserving}
            startIcon={reserving ? <CircularProgress size={18} /> : <Icon name="directions_car" size={18} />}
          >
            {reserving ? 'Création...' : 'Confirmer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
