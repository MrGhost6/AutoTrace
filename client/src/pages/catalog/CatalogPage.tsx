import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { catalogApi } from '../../services/catalog';
import CatalogFilters from '../../components/catalog/CatalogFilters';
import CatalogTable from '../../components/catalog/CatalogTable';
import CatalogGrid from '../../components/catalog/CatalogGrid';
import CatalogViewToggle from '../../components/catalog/CatalogViewToggle';
import { useAuth } from '../../hooks/useAuth';
import Icon from '../../components/ui/Icon';
import type { CatalogItem, CatalogFilterValues } from '../../types/catalog';
import type { CatalogView } from '../../components/catalog/CatalogViewToggle';

export default function CatalogPage() {
  const { employee } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterValues, setFilterValues] = useState<CatalogFilterValues>({ brands: [], models: [], versions: [] });
  const [view, setView] = useState<CatalogView>('catalog');

  const [filters, setFilters] = useState({ search: '', brand: '', model: '', version: '' });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortBy, setSortBy] = useState('brand');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  const fetchFilters = useCallback(async () => {
    try {
      const data = await catalogApi.getFilters();
      setFilterValues(data);
    } catch {
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApi.getAll({
        page: page + 1,
        limit: pageSize,
        search: filters.search || undefined,
        brand: filters.brand || undefined,
        model: filters.model || undefined,
        version: filters.version || undefined,
        sortBy,
        sortOrder,
      });
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger le catalogue.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters, sortBy, sortOrder]);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFiltersChange = (newFilters: { search: string; brand: string; model: string; version: string }) => {
    setFilters(newFilters);
    setPage(0);
  };

  const handleSortChange = (newSortBy: string, newSortOrder: 'ASC' | 'DESC') => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 0.5, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d' }}>
            Catalogue Véhicules
          </Typography>
          <Typography variant="body1" sx={{ color: '#45464d' }}>
            Liste des véhicules disponibles
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {employee?.role === 'LOGISTIQUE' && (
            <Button
              variant="contained"
              size="small"
              startIcon={<Icon name="add" size={16} />}
              onClick={() => navigate('/importer')}
            >
              Ajouter un véhicule
            </Button>
          )}
          <CatalogViewToggle value={view} onChange={setView} />
        </Box>
      </Box>

      <CatalogFilters
        brands={filterValues.brands}
        models={filterValues.models}
        versions={filterValues.versions}
        filters={filters}
        onChange={handleFiltersChange}
      />

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<Icon name="refresh" size={16} />}
              onClick={fetchData}
            >
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {view === 'table' ? (
        <CatalogTable
          items={items}
          total={total}
          page={page}
          pageSize={pageSize}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onSortChange={handleSortChange}
        />
      ) : (
        <CatalogGrid items={items} />
      )}
    </Box>
  );
}
