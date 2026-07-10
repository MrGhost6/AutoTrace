import { useState, useEffect } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Icon from './Icon';
import { importsApi } from '../../services/api';
import type { ImportLog, ImportDataRow } from '../../types';
import StatusBadge from './StatusBadge';
import { TableSkeleton } from './LoadingSkeleton';
import EmptyState from './EmptyState';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ImportHistoryTableProps {
  refreshKey: number;
}

export default function ImportHistoryTable({ refreshKey }: ImportHistoryTableProps) {
  const [data, setData] = useState<ImportLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedImport, setSelectedImport] = useState<ImportLog | null>(null);
  const [detailRows, setDetailRows] = useState<ImportDataRow[]>([]);
  const [detailTotal, setDetailTotal] = useState(0);
  const [detailPage, setDetailPage] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSheets, setDetailSheets] = useState<{ name: string; rows: number }[]>([]);
  const [detailSheetFilter, setDetailSheetFilter] = useState<string | undefined>();

  useEffect(() => {
    setLoading(true);
    importsApi
      .getHistory(page + 1, rowsPerPage)
      .then((res) => {
        setData(res.items);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, rowsPerPage, refreshKey]);

  const openDetail = async (imp: ImportLog) => {
    setSelectedImport(imp);
    setDetailOpen(true);
    setDetailPage(0);
    setDetailSheetFilter(undefined);
    await loadDetailData(imp.id, 1, undefined);
  };

  const loadDetailData = async (id: number, p: number, sheet?: string) => {
    setDetailLoading(true);
    try {
      const res = await importsApi.getImportData(id, p, 100, sheet);
      setDetailRows(res.items);
      setDetailTotal(res.total);
      setDetailSheets(res.sheets);
    } catch {}
    setDetailLoading(false);
  };

  const handleDetailPageChange = (_: unknown, newPage: number) => {
    if (!selectedImport) return;
    setDetailPage(newPage);
    loadDetailData(selectedImport.id, newPage + 1, detailSheetFilter);
  };

  const handleSheetFilter = (sheet?: string) => {
    if (!selectedImport) return;
    setDetailSheetFilter(sheet);
    setDetailPage(0);
    loadDetailData(selectedImport.id, 1, sheet);
  };

  const closeDetail = () => {
    setDetailOpen(false);
    setSelectedImport(null);
    setDetailRows([]);
    setDetailTotal(0);
  };

  if (loading) {
    return <TableSkeleton rows={5} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon="schedule"
        title="Aucune importation"
        description="Les fichiers importés apparaîtront ici."
      />
    );
  }

  return (
    <Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.8125rem' }}>
                Fichier
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.8125rem' }}>
                Type
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.8125rem' }}>
                Statut
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.8125rem' }}>
                Lignes
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.8125rem' }}>
                Date
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row) => (
              <TableRow
                key={row.id}
                hover
                onClick={() => openDetail(row)}
                sx={{ cursor: 'pointer', '&:last-of-type td': { border: 0 } }}
              >
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {row.file_name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ color: '#515f74' }}>
                    {row.file_type}
                  </Typography>
                </TableCell>
                <TableCell>
                  <StatusBadge status={row.status} />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {row.rows_imported.toLocaleString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ color: '#515f74' }}>
                    {format(new Date(row.uploaded_at), 'dd/MM/yyyy HH:mm', { locale: fr })}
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

      <Dialog
        open={detailOpen}
        onClose={closeDetail}
        maxWidth="xl"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {selectedImport?.file_name}
            </Typography>
            <Typography variant="body2" sx={{ color: '#515f74', mt: 0.5 }}>
              {detailTotal.toLocaleString()} lignes importées
            </Typography>
          </Box>
          <Button onClick={closeDetail} size="small" sx={{ minWidth: 32, p: 0.5 }}>
            <Icon name="close" size={20} />
          </Button>
        </DialogTitle>
        <DialogContent>
          {detailSheets.length > 0 && (
            <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                key="all"
                label="Toutes les feuilles"
                size="small"
                variant={!detailSheetFilter ? 'filled' : 'outlined'}
                color={!detailSheetFilter ? 'primary' : 'default'}
                onClick={() => handleSheetFilter(undefined)}
              />
              {detailSheets.map((s) => (
                <Chip
                  key={s.name}
                  label={`${s.name} (${s.rows.toLocaleString()})`}
                  size="small"
                  variant={detailSheetFilter === s.name ? 'filled' : 'outlined'}
                  color={detailSheetFilter === s.name ? 'primary' : 'default'}
                  onClick={() => handleSheetFilter(s.name)}
                />
              ))}
            </Box>
          )}

          {detailLoading ? (
            <TableSkeleton rows={5} />
          ) : detailRows.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#515f74', py: 4, textAlign: 'center' }}>
              Aucune donnée
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.75rem' }}>
                      Feuille
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.75rem' }}>
                      Ligne
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#515f74', fontSize: '0.75rem' }}>
                      VIN
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {detailRows.map((r) => (
                    <TableRow key={r.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                          {r.sheet_name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: '#515f74', fontSize: '0.8125rem' }}>
                          {r.row_number}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontFamily: 'monospace', fontSize: '0.8125rem', fontWeight: 500 }}
                        >
                          {r.vin || '—'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', px: 3, pb: 2 }}>
          <TablePagination
            component="div"
            count={detailTotal}
            page={detailPage}
            onPageChange={handleDetailPageChange}
            rowsPerPage={100}
            rowsPerPageOptions={[100]}
            labelRowsPerPage=""
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </DialogActions>
      </Dialog>
    </Box>
  );
}
