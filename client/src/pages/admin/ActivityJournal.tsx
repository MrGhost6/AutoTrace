import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Skeleton from '@mui/material/Skeleton';
import Chip from '@mui/material/Chip';
import Icon from '../../components/ui/Icon';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import api from '../../services/api';
import type { ActivityItem } from '../../types';

const ACTION_LABELS: Record<string, string> = {
  LOGIN: 'Connexion',
  LOGOUT: 'Déconnexion',
  EMPLOYEE_CREATED: 'Création employé',
  EMPLOYEE_UPDATED: 'Modification employé',
  EMPLOYEE_ACTIVATED: 'Réactivation employé',
  EMPLOYEE_DEACTIVATED: 'Désactivation employé',
  DEPARTMENT_UPDATED: 'Modification département',
  PASSWORD_CHANGED: 'Changement mot de passe',
};

const ACTION_OPTIONS = Object.entries(ACTION_LABELS).map(([value, label]) => ({ value, label }));

interface PaginatedActivities {
  items: ActivityItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function ActivityJournal() {
  const [data, setData] = useState<PaginatedActivities | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page: page + 1,
        limit: rowsPerPage,
      };
      if (search) params.search = search;
      if (actionFilter) params.action = actionFilter;
      const res = await api.get<{ data: PaginatedActivities }>('/activity-logs', { params });
      setData(res.data.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, actionFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = () => {
    setPage(0);
    setSearch(searchInput);
  };

  const handleActionChange = (value: string) => {
    setPage(0);
    setActionFilter(value);
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>
        Journal d'activité
      </Typography>
      <Typography variant="body1" sx={{ color: '#45464d', mb: 4 }}>
        Historique complet des actions dans l'application.
      </Typography>

      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <TextField
              size="small"
              placeholder="Rechercher par action..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
              slotProps={{ input: { startAdornment: <Icon name="search" size={18} style={{ marginRight: 8, color: '#76777d' }} /> } }}
              sx={{ minWidth: 260, width: { xs: '100%', sm: 'auto' } }}
            />
            <FormControl size="small" sx={{ minWidth: 200, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel>Type d'action</InputLabel>
              <Select
                value={actionFilter}
                label="Type d'action"
                onChange={(e) => handleActionChange(e.target.value)}
              >
                <MenuItem value="">Toutes</MenuItem>
                {ACTION_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 600 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: '#1b1b1d' }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#1b1b1d' }}>Employé</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#1b1b1d' }}>Département</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#1b1b1d' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton width={140} /></TableCell>
                    <TableCell><Skeleton width={100} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={160} /></TableCell>
                  </TableRow>
                ))
              ) : data && data.items.length > 0 ? (
                data.items.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell sx={{ color: '#45464d', whiteSpace: 'nowrap' }}>
                      {format(new Date(item.created_at), 'dd/MM/yyyy HH:mm', { locale: fr })}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{item.employee_name}</TableCell>
                    <TableCell>{item.department_name}</TableCell>
                    <TableCell>
                      <Chip
                        label={ACTION_LABELS[item.action] || item.action}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6, color: '#76777d' }}>
                    Aucune activité trouvée.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {data && (
          <TablePagination
            component="div"
            count={data.total}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[10, 20, 50]}
            labelRowsPerPage="Lignes par page"
          />
        )}
      </Card>
    </Box>
  );
}
