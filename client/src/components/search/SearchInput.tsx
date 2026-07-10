import { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import Icon from '../ui/Icon';
import { validateSearch } from '../../validators/search';

interface SearchInputProps {
  onSearch: (q: string, type: 'vin' | 'chassis') => void;
  loading: boolean;
}

export default function SearchInput({ onSearch, loading }: SearchInputProps) {
  const [searchType, setSearchType] = useState<'vin' | 'chassis'>('vin');
  const [term, setTerm] = useState('');
  const [error, setError] = useState('');

  const handleTypeChange = (
    _: React.MouseEvent<HTMLElement>,
    newType: 'vin' | 'chassis' | null,
  ) => {
    if (newType) {
      setSearchType(newType);
      setTerm('');
      setError('');
    }
  };

  const handleSearch = useCallback(() => {
    const result = validateSearch(term, searchType);
    if (!result.success) {
      const zodError = result.error;
      const firstIssue = zodError?.issues?.[0];
      setError(firstIssue?.message || 'Terme invalide');
      return;
    }
    setError('');
    onSearch(result.data, searchType);
  }, [term, searchType, onSearch]);

  const handleClear = () => {
    setTerm('');
    setError('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 700, mx: 'auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
        <ToggleButtonGroup
          value={searchType}
          exclusive
          onChange={handleTypeChange}
          size="small"
          sx={{
            bgcolor: '#FFFFFF',
            border: '1px solid #c6c6cd',
            borderRadius: 2,
            '& .MuiToggleButton-root': {
              px: 3,
              py: 1,
              borderRadius: '8px !important',
              border: 'none !important',
              textTransform: 'none',
              fontWeight: 500,
              color: '#515f74',
              '&.Mui-selected': {
                bgcolor: '#131b2e',
                color: '#FFFFFF',
                '&:hover': { bgcolor: '#1D4ED8' },
              },
            },
          }}
        >
          <ToggleButton value="vin">VIN (17 caractères)</ToggleButton>
          <ToggleButton value="chassis">Numéro de châssis (8 caractères)</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <TextField
          fullWidth
          placeholder={
            searchType === 'vin'
              ? 'Entrez le VIN (ex: VF1RFB00812345678)'
              : 'Entrez les 8 derniers caractères du VIN (ex: SJ552896)'
          }
          value={term}
          onChange={(e) => {
            const val = searchType === 'chassis' ? e.target.value.toUpperCase() : e.target.value;
            setTerm(val);
            if (error) setError('');
          }}
          onKeyDown={handleKeyDown}
          error={!!error}
          helperText={error}
          slotProps={{
            input: {
              sx: {
                fontSize: '1rem',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#c6c6cd' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#131b2e' },
              },
              endAdornment: term ? (
                <Box
                  component="button"
                  onClick={handleClear}
                  sx={{
                    border: 'none',
                    bgcolor: 'transparent',
                    cursor: 'pointer',
                    p: 0.5,
                    display: 'flex',
                  }}
                >
                  <Icon name="close" size={18} color="#94A3B8" />
                </Box>
              ) : undefined,
            },
          }}
        />
        <Button
          variant="contained"
          onClick={handleSearch}
          disabled={loading || !term.trim()}
          sx={{
            minWidth: 120,
            height: 56,
            gap: 1,
            fontSize: '0.9375rem',
          }}
        >
          <Icon name="search" size={20} />
          {loading ? '...' : 'Rechercher'}
        </Button>
      </Box>
    </Box>
  );
}
