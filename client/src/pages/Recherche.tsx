import { useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SearchInput from '../components/search/SearchInput';
import ResultCard from '../components/search/ResultCard';
import { SearchResultSkeleton } from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import { useSearch } from '../hooks/useSearch';
import Icon from '../components/ui/Icon';

export default function Recherche() {
  const { result, loading, error, search, reset } = useSearch();

  const handleSearch = useCallback(
    (q: string, type: 'vin' | 'chassis') => {
      search(q, type);
    },
    [search],
  );

  const handleNewSearch = useCallback(() => {
    reset();
  }, [reset]);

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5, textAlign: 'center' }}
      >
        Recherche d'un véhicule
      </Typography>
      <Typography
        variant="body1"
        sx={{ color: '#45464d', mb: 4, textAlign: 'center' }}
      >
        Entrez un VIN (17 caractères) ou les 8 derniers caractères du VIN.
      </Typography>

      <Box sx={{ mb: 4 }}>
        <SearchInput onSearch={handleSearch} loading={loading} />
      </Box>

      {loading && <SearchResultSkeleton />}

      {error && !loading && (
        <EmptyState
          icon="search_off"
          title="Aucun résultat trouvé"
          description={error}
          actionLabel="Réessayer"
          onAction={reset}
        />
      )}

      {result && !loading && (
        <ResultCard result={result} onNewSearch={handleNewSearch} />
      )}

      {!result && !loading && !error && (
        <Box sx={{ mt: 6 }}>
          <Typography
            sx={{
              color: '#76777d',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              mb: 2,
              fontSize: '0.75rem',
              textAlign: 'center',
            }}
          >
            Exemples de recherche
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 4,
              flexWrap: 'wrap',
            }}
          >
            <Box
              onClick={() => handleSearch('VF1RFB00812345678', 'vin')}
              sx={{
                p: 2.5,
                borderRadius: 1,
                border: '1px solid #c6c6cd',
                bgcolor: '#ffffff',
                cursor: 'pointer',
                textAlign: 'center',
                minWidth: 200,
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: '#000000',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                },
              }}
            >
              <Typography sx={{ fontSize: '0.75rem', color: '#76777d', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                VIN
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d', mt: 0.5, fontFamily: 'monospace' }}>
                VF1RFB00812345678
              </Typography>
            </Box>
            <Box
              onClick={() => handleSearch('12345678', 'chassis')}
              sx={{
                p: 2.5,
                borderRadius: 1,
                border: '1px solid #c6c6cd',
                bgcolor: '#ffffff',
                cursor: 'pointer',
                textAlign: 'center',
                minWidth: 200,
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: '#000000',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                },
              }}
            >
              <Typography sx={{ fontSize: '0.75rem', color: '#76777d', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Châssis
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d', mt: 0.5, fontFamily: 'monospace' }}>
                12345678
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
