import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Chip from '@mui/material/Chip';
import { searchApi } from '../services/api';
import { TableSkeleton } from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { SearchHistoryItem } from '../types';

export default function Historique() {
  const [data, setData] = useState<SearchHistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    searchApi
      .getHistory(page + 1, rowsPerPage)
      .then((res) => {
        setData(res.items);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, rowsPerPage]);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>
        Historique
      </Typography>
      <Typography variant="body1" sx={{ color: '#45464d', mb: 4 }}>
        Historique des recherches effectuées.
      </Typography>

      <Card>
        <CardContent sx={{ p: 3 }}>
          {loading ? (
            <TableSkeleton rows={5} />
          ) : data.length === 0 ? (
            <EmptyState
              icon="history"
              title="Aucune recherche"
              description="L'historique des recherches apparaîtra ici."
            />
          ) : (
            <>
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table sx={{ minWidth: 500 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Terme</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Résultat</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.map((item, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                            {item.search_value}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={item.search_type === 'vin' ? 'VIN' : 'Châssis'}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.75rem', fontWeight: 500 }}
                          />
                        </TableCell>
                        <TableCell>
                          {item.result ? (
                            <Chip
                              icon={<Icon name="check_circle" size={14} color="#10B981" />}
                              label={item.result}
                              size="small"
                              color="success"
                              sx={{ fontSize: '0.75rem', fontWeight: 500 }}
                            />
                          ) : (
                            <Chip
                              icon={<Icon name="search_off" size={14} color="#ba1a1a" />}
                              label="Introuvable"
                              size="small"
                              color="error"
                              sx={{ fontSize: '0.75rem', fontWeight: 500 }}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: '#45464d' }}>
                            {format(new Date(item.searched_at), 'dd/MM/yyyy HH:mm', { locale: fr })}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                component="div"
                count={total}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                labelRowsPerPage="Lignes par page"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
              />
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
