import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Icon from '../../components/ui/Icon';
import Button from '@mui/material/Button';
import ReservationSearch from '../../components/reservations/ReservationSearch';
import ReservationFilters from '../../components/reservations/ReservationFilters';
import ReservationCatalogGrid from '../../components/reservations/ReservationCatalogGrid';
import ReservationDialog from '../../components/reservations/ReservationDialog';
import { catalogueApi, reservationsApi } from '../../services/api';
import type { CatalogueVehicle } from '../../types';
import type { FilterState } from '../../components/reservations/ReservationFilters';
import type { VehicleCardEntry } from '../../components/reservations/ReservationVehicleCard';

interface VersionGroup {
  brand: string;
  model: string;
  version: string;
  colors: string[];
  quantity: number;
  vehicleIds: number[];
}

export default function ChefReservationPage() {
  const [vehicles, setVehicles] = useState<CatalogueVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const searchTimer = useRef<ReturnType<typeof setTimeout>>();
  const [filters, setFilters] = useState<FilterState>({ brand: '', model: '', version: '', color: '' });

  const [dialogEntry, setDialogEntry] = useState<VehicleCardEntry | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState<string | null>(null);
  const [snackbarError, setSnackbarError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await catalogueApi.getVehicles({ page: 1, limit: 1000 });
      setVehicles(result.items);
    } catch (e: any) {
      setError(e?.message || 'Impossible de charger le catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current); };
  }, [search]);

  const versionGroups = useMemo((): VersionGroup[] => {
    const map = new Map<string, VersionGroup>();
    for (const v of vehicles) {
      const key = `${v.marque}|${v.modele}|${v.version}`;
      const group = map.get(key);
      if (group) {
        group.quantity += 1;
        group.vehicleIds.push(v.id);
        if (v.couleur && !group.colors.includes(v.couleur)) {
          group.colors.push(v.couleur);
        }
      } else {
        map.set(key, {
          brand: v.marque ?? '',
          model: v.modele ?? '',
          version: v.version ?? '',
          colors: v.couleur ? [v.couleur] : [],
          quantity: 1,
          vehicleIds: [v.id],
        });
      }
    }
    return [...map.values()].sort((a, b) => a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model));
  }, [vehicles]);

  const filterBrands = useMemo(() => {
    const s = new Set(versionGroups.map((g) => g.brand));
    return [...s].sort();
  }, [versionGroups]);

  const filterModels = useMemo(() => {
    const s = new Set(versionGroups.map((g) => g.model));
    return [...s].sort();
  }, [versionGroups]);

  const filterVersions = useMemo(() => {
    const s = new Set(versionGroups.map((g) => g.version));
    return [...s].sort();
  }, [versionGroups]);

  const filterColors = useMemo(() => {
    const s = new Set<string>();
    for (const g of versionGroups) {
      for (const c of g.colors) s.add(c);
    }
    return [...s].sort();
  }, [versionGroups]);

  const filteredEntries = useMemo((): VehicleCardEntry[] => {
    let list = versionGroups;

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter(
        (g) =>
          g.brand.toLowerCase().includes(q) ||
          g.model.toLowerCase().includes(q) ||
          g.version.toLowerCase().includes(q),
      );
    }

    if (filters.brand) list = list.filter((g) => g.brand === filters.brand);
    if (filters.model) list = list.filter((g) => g.model === filters.model);
    if (filters.version) list = list.filter((g) => g.version === filters.version);
    if (filters.color) list = list.filter((g) => g.colors.includes(filters.color));

    return list.map((g) => ({
      brand: g.brand,
      model: g.model,
      version: g.version,
      quantity: g.quantity,
      modelName: g.model,
      modelData: {
        name: g.model,
        imageUrl: '',
        totalQuantity: g.quantity,
        availableColors: g.colors,
        versions: [],
      } as any,
      versionData: {
        name: g.version,
        quantity: g.quantity,
        colors: g.colors.map((c) => ({ name: c, quantity: 1 })),
      },
      vehicleIds: g.vehicleIds,
    }));
  }, [versionGroups, debouncedSearch, filters]);

  const handleOpenReserve = (entry: VehicleCardEntry) => {
    if (entry.vehicleIds && entry.vehicleIds.length > 0) {
      setDialogEntry(entry);
      setDialogOpen(true);
    }
  };

  const handleSubmitReservation = async (data: {
    quantity: number;
    comment: string;
    priority: 'normal' | 'urgent';
    pdfFile: File | null;
  }) => {
    if (!dialogEntry) return;

    const vehicleIds = dialogEntry.vehicleIds ?? [];

    const motif = `Réservation catalogue - ${data.priority === 'urgent' ? 'URGENT' : 'Normal'}`;
    const remarks = [data.comment, `Quantité souhaitée: ${data.quantity}`].filter(Boolean).join(' | ');

    const reservation = await reservationsApi.create(
      vehicleIds[0],
      motif,
      remarks || undefined,
    );

    if (data.pdfFile) {
      await reservationsApi.uploadPdf(reservation.id, data.pdfFile);
    }

    setDialogOpen(false);
    setDialogEntry(null);
    setSnackbarMsg('Réservation créée avec succès. En attente de validation logistique.');
    setSnackbarError(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 0.5, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d' }}>
            Réservation Véhicules
          </Typography>
          <Typography variant="body1" sx={{ color: '#515f74' }}>
            Créer une nouvelle demande de réservation
          </Typography>
        </Box>
        <Button
          variant="text"
          size="small"
          startIcon={<Icon name="refresh" size={16} />}
          onClick={fetchData}
          disabled={loading}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Actualiser
        </Button>
      </Box>

      <Box sx={{ mt: 3, mb: 2 }}>
        <ReservationSearch value={search} onChange={setSearch} />
      </Box>

      <Box sx={{ mb: 3 }}>
        <ReservationFilters
          values={filters}
          brands={filterBrands}
          models={filterModels}
          versions={filterVersions}
          colors={filterColors}
          onChange={setFilters}
          onReset={() => setFilters({ brand: '', model: '', version: '', color: '' })}
        />
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Button color="inherit" size="small" startIcon={<Icon name="refresh" size={16} />} onClick={fetchData}>
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <ReservationCatalogGrid
        entries={filteredEntries}
        onReserve={handleOpenReserve}
        loading={loading}
      />

      <ReservationDialog
        open={dialogOpen}
        entry={dialogEntry}
        onClose={() => { setDialogOpen(false); setDialogEntry(null); }}
        onSubmit={handleSubmitReservation}
      />

      <Snackbar
        open={!!snackbarMsg}
        autoHideDuration={6000}
        onClose={() => setSnackbarMsg(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarMsg(null)}
          severity={snackbarError ? 'error' : 'success'}
          sx={{ width: '100%' }}
        >
          {snackbarMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
