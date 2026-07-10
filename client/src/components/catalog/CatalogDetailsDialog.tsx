import { useMemo, useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Icon from '../ui/Icon';
import VehicleImage from './VehicleImage';
import ColorChips from './ColorChips';
import { getColorHex, getContrastText } from '../../utils/getColorHex';
import { catalogApi } from '../../services/catalog';
import type { CatalogItem } from '../../types/catalog';
import type { Vehicle } from '../../types';

interface CatalogDetailsDialogProps {
  item: CatalogItem;
  allItems: CatalogItem[];
  open: boolean;
  onClose: () => void;
}

export default function CatalogDetailsDialog({ item, allItems, open, onClose }: CatalogDetailsDialogProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [vehiclesError, setVehiclesError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoadingVehicles(true);
    setVehiclesError(null);
    catalogApi.getVehiclesByBrandModel(item.brand, item.model)
      .then(setVehicles)
      .catch((err) => setVehiclesError(err instanceof Error ? err.message : 'Erreur lors du chargement des véhicules'))
      .finally(() => setLoadingVehicles(false));
  }, [open, item.brand, item.model]);

  const modelItems = useMemo(() =>
    allItems.filter((i) => i.brand === item.brand && i.model === item.model),
    [allItems, item.brand, item.model],
  );

  const uniqueColors = useMemo(() => {
    const colorSet = new Set<string>();
    for (const mi of modelItems) {
      if (mi.colors) {
        for (const c of mi.colors) {
          colorSet.add(c);
        }
      }
    }
    return [...colorSet];
  }, [modelItems]);

  const totalQty = useMemo(() =>
    modelItems.reduce((s, i) => s + i.quantity, 0),
    [modelItems],
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Box>
          <Typography variant="caption" sx={{ color: '#515f74', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {item.brand}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            {item.model}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <Icon name="close" size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        {/* Summary section */}
        <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
          <Box sx={{ width: 200, borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: '#c6c6cd', flexShrink: 0 }}>
            <VehicleImage brand={item.brand} model={item.model} />
          </Box>

          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="caption" sx={{ color: '#515f74', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                {item.brand}
              </Typography>
              <Box sx={{ backgroundColor: '#22C55E', borderRadius: 1, px: 1.5, py: 0.5 }}>
                <Typography variant="caption" sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                  Disponible
                </Typography>
              </Box>
            </Box>

            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1.5 }}>
              {item.model}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 2 }}>
              <Typography variant="h3" sx={{ fontWeight: 800 }}>
                {totalQty}
              </Typography>
              <Typography variant="body1" sx={{ color: '#515f74' }}>
                véhicule{totalQty > 1 ? 's' : ''}
              </Typography>
            </Box>

            {uniqueColors.length > 0 && (
              <Box>
                <Typography variant="caption" sx={{ color: '#515f74', fontWeight: 600, display: 'block', mb: 0.5 }}>
                  Couleurs disponibles
                </Typography>
                <ColorChips colors={uniqueColors} />
              </Box>
            )}
          </Box>
        </Box>

        {/* Version × Color matrix */}
        {modelItems.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#515f74', textTransform: 'uppercase', letterSpacing: 1, mb: 1.5 }}>
              Disponibilité par version
            </Typography>

            <Table size="small" sx={{ border: '1px solid', borderColor: '#c6c6cd', borderRadius: 1, overflow: 'hidden' }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5 }}>
                    Version
                  </TableCell>
                  {uniqueColors.map((color) => {
                    const bgHex = getColorHex(color);
                    const textColor = getContrastText(bgHex);
                    return (
                      <TableCell
                        key={color}
                        align="center"
                        sx={{ fontWeight: 700, backgroundColor: bgHex, color: textColor, borderBottom: 'none', py: 1.5 }}
                      >
                        {color}
                      </TableCell>
                    );
                  })}
                  <TableCell align="center" sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5 }}>
                    Total
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {modelItems.map((mi, idx) => (
                  <TableRow
                    key={mi.id}
                    sx={{ backgroundColor: idx % 2 === 1 ? '#fcf8fa' : '#FFFFFF', '&:last-child td': { borderBottom: 'none' } }}
                  >
                    <TableCell sx={{ fontWeight: 600, borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {mi.version}
                    </TableCell>
                    {uniqueColors.map((color) => {
                      const hasColor = mi.colors?.includes(color);
                      return (
                        <TableCell key={color} align="center" sx={{ borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                          {hasColor ? (
                            <Box
                              sx={{
                                width: 14,
                                height: 14,
                                borderRadius: '50%',
                                backgroundColor: getColorHex(color),
                                border: '1px solid',
                                borderColor: '#c6c6cd',
                                display: 'inline-block',
                              }}
                            />
                          ) : (
                            <Typography variant="caption" sx={{ color: '#c6c6cd' }}>—</Typography>
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell align="center" sx={{ fontWeight: 700, borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {mi.quantity}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow sx={{ backgroundColor: '#2A2A2A' }}>
                  <TableCell sx={{ fontWeight: 700, color: '#FFFFFF', borderBottom: 'none', py: 1.5 }}>
                    Total
                  </TableCell>
                  {uniqueColors.map((color) => {
                    const count = modelItems.filter((mi) => mi.colors?.includes(color)).length;
                    return (
                      <TableCell key={color} align="center" sx={{ fontWeight: 700, color: '#FFFFFF', borderBottom: 'none', py: 1.5 }}>
                        {count}
                      </TableCell>
                    );
                  })}
                  <TableCell align="center" sx={{ fontWeight: 700, color: '#FFFFFF', borderBottom: 'none', py: 1.5 }}>
                    {totalQty}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Box>
        )}

        {/* Vehicle detail table */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#515f74', textTransform: 'uppercase', letterSpacing: 1, mb: 1.5 }}>
          Détail des véhicules
        </Typography>

        {loadingVehicles && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {vehiclesError && (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {vehiclesError}
          </Alert>
        )}

        {!loadingVehicles && !vehiclesError && vehicles.length === 0 && (
          <Typography variant="body2" sx={{ color: '#76777d', textAlign: 'center', py: 3 }}>
            Aucun véhicule trouvé pour ce modèle.
          </Typography>
        )}

        {!loadingVehicles && vehicles.length > 0 && (
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ border: '1px solid', borderColor: '#c6c6cd', borderRadius: 1, overflow: 'hidden' }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5, whiteSpace: 'nowrap' }}>
                    VIN
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5, whiteSpace: 'nowrap' }}>
                    Version
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5, whiteSpace: 'nowrap' }}>
                    Couleur ext.
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5, whiteSpace: 'nowrap' }}>
                    Emplacement
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5, whiteSpace: 'nowrap' }}>
                    Statut
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5, whiteSpace: 'nowrap' }}>
                    Entrée stock
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, backgroundColor: '#2A2A2A', color: '#FFFFFF', borderBottom: 'none', py: 1.5, whiteSpace: 'nowrap' }}>
                    Commande
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vehicles.map((v, idx) => (
                  <TableRow
                    key={v.id}
                    sx={{
                      backgroundColor: idx % 2 === 1 ? '#fcf8fa' : '#FFFFFF',
                      '&:last-child td': { borderBottom: 'none' },
                      '&:hover': { backgroundColor: '#f6f3f5' },
                    }}
                  >
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {v.vin}
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {v.version || '—'}
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {v.couleur_ext && (
                          <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: getColorHex(v.couleur_ext), border: '1px solid #c6c6cd', flexShrink: 0 }} />
                        )}
                        {v.couleur_ext || '—'}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {v.current_emplacement || '—'}
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {v.statut ? (
                        <Chip
                          label={v.statut}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            backgroundColor: v.statut === 'DISPONIBLE' || v.statut === 'STOCK' ? '#DCFCE7' : '#FEF3C7',
                            color: v.statut === 'DISPONIBLE' || v.statut === 'STOCK' ? '#166534' : '#92400E',
                          }}
                        />
                      ) : '—'}
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {v.entree_stock || '—'}
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #f6f3f5', py: 1.25 }}>
                      {v.commande || '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}