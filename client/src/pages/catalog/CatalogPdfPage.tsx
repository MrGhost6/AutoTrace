import { useState, useEffect, useCallback, useMemo } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Icon from '../../components/ui/Icon';
import { pdf } from '@react-pdf/renderer';
import { catalogApi } from '../../services/catalog';
import { importsApi } from '../../services/api';
import { catalogCommercialApi } from '../../services/catalog-commercial';
import { preparePdfData } from '../../utils/pdf-data';
import { calculateCatalogLayout } from '../../utils/pdf-layout';
import CatalogFilters from '../../components/catalog/CatalogFilters';
import CatalogPdfOptions from '../../components/catalog-pdf/CatalogPdfOptions';
import CatalogPdfTemplate from '../../components/catalog-pdf/CatalogPdfTemplate';
import CommercialCatalogueDocument from '../../pdf/CommercialCatalogueDocument';
import type { CatalogItem, CatalogFilterValues } from '../../types/catalog';
import type { PdfOptions, PdfCatalogData } from '../../utils/pdf-data';

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const DEFAULT_OPTIONS: PdfOptions = {
  showImages: true,
  showColors: true,
  showLogo: true,
  selectedBrands: [],
};

export default function CatalogPdfPage() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalQuantity, setTotalQuantity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterValues, setFilterValues] = useState<CatalogFilterValues>({ brands: [], models: [], versions: [] });
  const [lastDynDate, setLastDynDate] = useState<string | null>(null);

  const [filters, setFilters] = useState({ search: '', brand: '', model: '', version: '' });
  const [options, setOptions] = useState<PdfOptions>(DEFAULT_OPTIONS);

  const [mergedData, setMergedData] = useState<PdfCatalogData | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    if (filterValues.brands.length > 0 && options.selectedBrands.length === 0) {
      setOptions((prev) => ({ ...prev, selectedBrands: [...filterValues.brands] }));
    }
  }, [filterValues.brands, options.selectedBrands.length]);

  const fetchFilters = useCallback(async () => {
    try {
      const data = await catalogApi.getFilters();
      setFilterValues(data);
    } catch {
      // non-critical
    }
  }, []);

  const fetchLastDynImport = useCallback(async () => {
    try {
      const history = await importsApi.getHistory(1, 50);
      const dynImport = history.items.find(
        (log) =>
          log.file_type === 'STOCK' &&
          log.details &&
          Object.keys(log.details).some((key) => key.toUpperCase().includes('DYN')),
      );
      if (dynImport) {
        setLastDynDate(dynImport.uploaded_at);
      }
    } catch {
      // non-critical
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApi.getAll({
        page: 1,
        limit: 1000,
        search: filters.search || undefined,
        brand: filters.brand || undefined,
        model: filters.model || undefined,
        version: filters.version || undefined,
        sortBy: 'brand',
        sortOrder: 'ASC',
      });
      setItems(data.items);
      setTotal(data.total);
      setTotalQuantity(data.items.reduce((sum, item) => sum + item.quantity, 0));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger le catalogue.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchFilters();
    fetchLastDynImport();
  }, [fetchFilters, fetchLastDynImport]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let cancelled = false;
    catalogCommercialApi.getCatalogue()
      .then((data) => {
        if (!cancelled) {
          setMergedData(data);
        }
      })
      .catch(() => {
        // background fetch failed — DYN data used as fallback
      });
    return () => { cancelled = true; };
  }, []);

  const handleFiltersChange = (newFilters: { search: string; brand: string; model: string; version: string }) => {
    setFilters(newFilters);
  };

  const currentData = useMemo((): PdfCatalogData => {
    if (mergedData && 'summary' in mergedData) {
      const data = mergedData as PdfCatalogData;
      if (options.selectedBrands.length === 0) return data;
      const filteredBrands = (data.brands ?? []).filter((b) => options.selectedBrands.includes(b.name));
      const filteredSummaries = (data.summary ?? []).filter((s) => options.selectedBrands.includes(s.brand));
      return {
        ...data,
        brands: filteredBrands,
        summary: filteredSummaries,
        cover: {
          ...data.cover,
          totalBrands: filteredBrands.length,
          totalModels: filteredBrands.reduce((s, b) => s + b.totalModels, 0),
          totalVersions: filteredBrands.reduce((s, b) => s + b.totalVersions, 0),
          totalQuantity: filteredBrands.reduce((s, b) => s + b.totalQuantity, 0),
        },
      };
    }
    return preparePdfData(items, options);
  }, [mergedData, items, options]);

  const handleDownloadPdf = async () => {
    setGenerating(true);
    setGenError(null);
    try {
      const catalogLayout = calculateCatalogLayout(currentData);
      const blob = await pdf(
        <CommercialCatalogueDocument data={currentData} options={options} layout={catalogLayout} />,
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const today = new Date().toISOString().slice(0, 10);
      link.download = `Catalogue_AUTO_TRACE_${today}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setGenError('Impossible de générer le PDF.');
      setSnackbarOpen(true);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 0.5, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d' }}>
            Catalogue PDF
          </Typography>
          <Typography variant="body1" sx={{ color: '#515f74' }}>
            Prévisualisation du catalogue commercial
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, justifyContent: 'flex-end' }}>
            {mergedData && (
              <Chip label="Catalogue DYN+STOCK" size="small" color="primary" variant="outlined" />
            )}
            <Button
              variant="contained"
              disabled={generating || (items.length === 0 && !mergedData)}
              startIcon={generating ? <CircularProgress size={16} color="inherit" /> : <Icon name="download" size={18} />}
              onClick={handleDownloadPdf}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5, px: 3 }}
            >
              {generating ? 'Génération...' : 'Générer le PDF'}
            </Button>
          </Box>
        </Box>
      </Box>

      <Card elevation={0} sx={{ border: '1px solid', borderColor: '#c6c6cd', borderRadius: 2, mb: 3, mt: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            divider={<Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />}
            spacing={{ xs: 2, sm: 0 }}
            sx={{ '& > *': { flex: 1, display: 'flex', alignItems: 'center', gap: 1.5, justifyContent: { sm: 'center' } } }}
          >
            <Box>
              <Icon name="calendar_today" size={20} color="#515f74" />
              <Box>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500, display: 'block' }}>
                  Dernier import DYN
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {lastDynDate ? formatDate(lastDynDate) : 'Aucun import DYN trouvé'}
                </Typography>
              </Box>
            </Box>
            <Box>
              <Icon name="inventory_2" size={20} color="#515f74" />
              <Box>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500, display: 'block' }}>
                  Entrées catalogue
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {total}
                </Typography>
              </Box>
            </Box>
            <Box>
              <Icon name="archive" size={20} color="#515f74" />
              <Box>
                <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500, display: 'block' }}>
                  Quantité totale disponible
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {totalQuantity}
                </Typography>
              </Box>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {!mergedData && (
        <CatalogFilters
          brands={filterValues.brands}
          models={filterValues.models}
          versions={filterValues.versions}
          filters={filters}
          onChange={handleFiltersChange}
        />
      )}

      <CatalogPdfOptions
        brands={filterValues.brands}
        options={options}
        onChange={setOptions}
      />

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

      {!loading && !error && items.length === 0 && !mergedData && (
        <Box sx={{ py: 12, textAlign: 'center' }}>
          <Icon name="description" size={48} color="#c6c6cd" style={{ marginBottom: 16 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#45464d', mb: 0.5 }}>
            Aucun catalogue disponible.
          </Typography>
          <Typography variant="body2" sx={{ color: '#76777d' }}>
            Veuillez importer un fichier DYN.
          </Typography>
        </Box>
      )}

      {currentData?.brands && currentData.brands.length > 0 && (
        <CatalogPdfTemplate items={items} options={options} catalogueData={currentData} />
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity="error" sx={{ width: '100%' }}>
          {genError || 'Impossible de générer le PDF.'}
        </Alert>
      </Snackbar>
    </Box>
  );
}
