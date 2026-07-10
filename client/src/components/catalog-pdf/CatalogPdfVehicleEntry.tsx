import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Icon from '../ui/Icon';
import { getColorHex } from '../../utils/getColorHex';
import type { PdfModelBlock } from '../../utils/pdf-data';
import type { PdfOptions } from '../../utils/pdf-data';

interface CatalogPdfVehicleEntryProps {
  model: PdfModelBlock;
  options: PdfOptions;
}

export default function CatalogPdfVehicleEntry({ model, options }: CatalogPdfVehicleEntryProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: '#c6c6cd',
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        pageBreakInside: 'avoid',
        breakInside: 'avoid',
      }}
    >
      {options.showImages && (
        <Box
          sx={{
            width: '100%',
            height: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: imageFailed ? '#fcf8fa' : '#FAFAFA',
            borderBottom: '1px solid',
            borderColor: '#c6c6cd',
            overflow: 'hidden',
          }}
        >
          {imageFailed ? (
            <Icon name="directions_car" size={48} color="#CBD5E1" />
          ) : (
            <Box
              component="img"
              src={model.imageUrl}
              alt={`${model.brand} ${model.model}`}
              onError={() => setImageFailed(true)}
              sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', p: 2 }}
            />
          )}
        </Box>
      )}

      <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', textAlign: 'center' }}>
        <Typography variant="caption" sx={{ color: '#515f74', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, fontSize: '0.7rem' }}>
          {model.brand}
        </Typography>

        <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.15, mt: 0.25, mb: 1.5, color: '#1b1b1d' }}>
          {model.model}
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ color: '#515f74', fontWeight: 500 }}>
            Total Disponible
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1b1b1d', lineHeight: 1.1 }}>
            {model.totalQuantity}
          </Typography>
          <Typography variant="body2" sx={{ color: '#515f74', fontWeight: 500 }}>
            Véhicule{model.totalQuantity > 1 ? 's' : ''}
          </Typography>
        </Box>

        {options.showColors && model.colorCounts.length > 0 && (
          <>
            <Divider sx={{ my: 1.5 }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#76777d', textTransform: 'uppercase', letterSpacing: 1, mb: 1, display: 'block' }}>
              Couleurs disponibles
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 0.5 }}>
              {model.colorCounts.map((cc) => (
                <Box key={cc.color} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        bgcolor: getColorHex(cc.color),
                        border: '1px solid',
                        borderColor: '#c6c6cd',
                        flexShrink: 0,
                      }}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 500, color: '#334155' }}>
                      {cc.color}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#1b1b1d' }}>
                    {cc.quantity}
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        )}

        {model.versions.length > 0 && (
          <>
            <Divider sx={{ my: 1.5 }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#76777d', textTransform: 'uppercase', letterSpacing: 1, mb: 0.75, display: 'block' }}>
              Versions disponibles
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
              {model.versions.map((v) => (
                <Typography key={v.version} variant="body2" sx={{ fontWeight: 500, color: '#45464d' }}>
                  • {v.version}
                </Typography>
              ))}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
