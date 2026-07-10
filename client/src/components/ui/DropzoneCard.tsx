import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Icon from './Icon';
import StatusBadge from './StatusBadge';

interface DropzoneCardProps {
  title: string;
  subtitle: string;
  acceptedFile: File | null;
  uploading: boolean;
  uploadProgress: number;
  status: 'idle' | 'success' | 'error' | 'validating';
  statusMessage: string;
  onFileSelect: (file: File) => void;
}

export default function DropzoneCard({
  title,
  subtitle,
  acceptedFile,
  uploading,
  uploadProgress,
  status,
  statusMessage,
  onFileSelect,
}: DropzoneCardProps) {
  const onDrop = useCallback(
    (files: File[]) => {
      if (files.length > 0) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    multiple: false,
    disabled: uploading,
  });

  return (
    <Card
      sx={{
        p: 2,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.08)' },
        opacity: uploading ? 0.7 : 1,
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              bgcolor: '#EEF2FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="description" size={22} color="#1E40AF" />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1b1b1d' }}>
              {title}
            </Typography>
            <Typography variant="body2" sx={{ color: '#515f74' }}>
              {subtitle}
            </Typography>
          </Box>
        </Box>

        <Box
          {...getRootProps()}
          sx={{
            border: '2px dashed',
            borderColor: isDragActive ? '#000000' : '#c6c6cd',
            borderRadius: 3,
            p: 4,
            textAlign: 'center',
            cursor: uploading ? 'not-allowed' : 'pointer',
            bgcolor: isDragActive ? '#EEF2FF' : '#fcf8fa',
            transition: 'all 0.2s',
            '&:hover': {
              borderColor: '#000000',
              bgcolor: '#EEF2FF',
            },
          }}
        >
          <input {...getInputProps()} />
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              bgcolor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            <Icon name="upload" size={24} color="#1E40AF" />
          </Box>
          <Typography variant="body1" sx={{ fontWeight: 600, color: '#1F2937', mb: 0.5 }}>
            {isDragActive
              ? 'Déposez le fichier ici'
              : 'Déposez le fichier Excel ici ou cliquez pour sélectionner'}
          </Typography>
          <Typography variant="body2" sx={{ color: '#76777d' }}>
            Formats supportés : .xlsx, .xls
          </Typography>
        </Box>

        {acceptedFile && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              bgcolor: '#fcf8fa',
              border: '1px solid #c6c6cd',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Icon name="description" size={20} color="#1E40AF" />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>
                  {acceptedFile.name}
                </Typography>
                <Typography variant="caption" sx={{ color: '#76777d' }}>
                  {(acceptedFile.size / 1024).toFixed(1)} KB
                </Typography>
              </Box>
            </Box>
            <StatusBadge status={statusMessage || (status === 'success' ? 'Valide' : 'Prêt')} />
          </Box>
        )}

        {uploading && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress
              variant="determinate"
              value={uploadProgress}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: '#c6c6cd',
                '& .MuiLinearProgress-bar': { bgcolor: '#000000', borderRadius: 3 },
              }}
            />
            <Typography variant="caption" sx={{ color: '#515f74', mt: 0.5, display: 'block' }}>
              Importation en cours... {uploadProgress}%
            </Typography>
          </Box>
        )}

        {status === 'success' && (
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1, color: '#10B981' }}>
            <Icon name="check_circle" size={18} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {statusMessage || 'Importé avec succès'}
            </Typography>
          </Box>
        )}

        {status === 'error' && (
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1, color: '#DC2626' }}>
            <Icon name="error" size={18} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {statusMessage || 'Erreur lors de l\'importation'}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
