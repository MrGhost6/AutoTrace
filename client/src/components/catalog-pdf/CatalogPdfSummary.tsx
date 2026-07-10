import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import type { PdfBrandSummary } from '../../utils/pdf-data';

interface CatalogPdfSummaryProps {
  summary: PdfBrandSummary[];
  onBrandClick?: (brand: string) => void;
}

export default function CatalogPdfSummary({ summary, onBrandClick }: CatalogPdfSummaryProps) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>
        Résumé par marque
      </Typography>
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: '#E2E8F0', borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#F8FAFC' }}>
              <TableCell sx={{ fontWeight: 700, color: '#0F172A' }}>Marque</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, color: '#0F172A' }}>Modèles</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, color: '#0F172A' }}>Versions</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, color: '#0F172A' }}>Quantité</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {summary.map((row) => (
              <TableRow
                key={row.brand}
                sx={{
                  '&:last-child td': { border: 0 },
                  ...(onBrandClick ? {
                    cursor: 'pointer',
                    '&:hover': { bgcolor: '#F1F5F9' },
                  } : {}),
                }}
                onClick={() => onBrandClick?.(row.brand)}
              >
                <TableCell sx={{ fontWeight: 600, color: onBrandClick ? '#1E40AF' : '#0F172A' }}>
                  {row.brand}
                </TableCell>
                <TableCell align="center">{row.modelCount}</TableCell>
                <TableCell align="center">{row.versionCount}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>{row.totalQuantity}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
