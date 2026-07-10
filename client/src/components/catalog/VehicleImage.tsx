import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Icon from '../ui/Icon';
import { getVehicleImageUrl } from '../../utils/getVehicleImage';
import { catalogImagesApi } from '../../services/catalog-images';

interface VehicleImageProps {
  brand: string;
  model: string;
}

export default function VehicleImage({ brand, model }: VehicleImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [useStatic, setUseStatic] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setUseStatic(true);
    setImageUrl(getVehicleImageUrl(brand, model));
    return () => { cancelled = true; };
  }, [brand, model]);

  const handleStaticError = () => {
    if (useStatic) {
      setUseStatic(false);
      catalogImagesApi.getAll(brand, model).then((images) => {
        if (images.length > 0) {
          setImageUrl(catalogImagesApi.getImageUrl(images[0].image_path));
        } else {
          setImageUrl(null);
        }
        setLoading(false);
      }).catch(() => {
        setImageUrl(null);
        setLoading(false);
      });
    }
  };

  const handleImgLoad = () => {
    setLoading(false);
  };

  if (!imageUrl) {
    return (
      <Box
        sx={{
          width: '100%',
          height: 180,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#f6f3f5',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Icon name="directions_car" size={48} color="#94A3B8" />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        height: 180,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#FAFAFA',
        borderBottom: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
      }}
    >
      {loading && (
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="directions_car" size={48} color="#94A3B8" />
        </Box>
      )}
      <Box
        component="img"
        src={imageUrl}
        alt={`${brand} ${model}`}
        onError={handleStaticError}
        onLoad={handleImgLoad}
        sx={{
          maxWidth: '100%',
          maxHeight: '100%',
          objectFit: 'contain',
          p: 2,
        }}
      />
    </Box>
  );
}
