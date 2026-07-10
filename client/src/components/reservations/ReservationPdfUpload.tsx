import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Icon from '../ui/Icon';

interface PdfFile {
  file: File;
  name: string;
  size: number;
}

interface ReservationPdfUploadProps {
  value: PdfFile | null;
  onChange: (file: PdfFile | null) => void;
}

const MAX_SIZE = 10 * 1024 * 1024;

export default function ReservationPdfUpload({ value, onChange }: ReservationPdfUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | null | undefined) => {
    setError(null);
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Seuls les fichiers PDF sont acceptés.');
      return;
    }

    if (file.size > MAX_SIZE) {
      setError('Le fichier dépasse la taille maximale de 10 Mo.');
      return;
    }

    onChange({ file, name: file.name, size: file.size });
  };

  const handleRemove = () => {
    onChange(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  };

  return (
    <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#515f74', mb: 1 }}>
        Document justificatif (Optionnel)
      </Typography>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        onChange={(e) => handleFile(e.target.files?.[0])}
        style={{ display: 'none' }}
      />

      {!value ? (
        <Box
          onClick={() => inputRef.current?.click()}
          sx={{
            border: '1px dashed #c6c6cd',
            borderRadius: 2,
            p: 2,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: '#fcf8fa',
            '&:hover': { borderColor: '#76777d', bgcolor: '#f6f3f5' },
            transition: 'all 0.2s',
          }}
        >
          <Icon name="upload" size={24} color="#76777d" style={{ marginBottom: 8 }} />
          <Typography variant="body2" sx={{ color: '#515f74', fontWeight: 500 }}>
            Choisir un fichier
          </Typography>
          <Typography variant="caption" sx={{ color: '#76777d' }}>
            PDF uniquement — 10 Mo max
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            p: 1.5,
            borderRadius: 2,
            bgcolor: '#F0FDF4',
            border: '1px solid #BBF7D0',
          }}
        >
          <Icon name="check_circle" size={20} color="#22C55E" />
          <Icon name="description" size={18} color="#515f74" />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#166534', truncate: true }}>
              {value.name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#515f74' }}>
              {formatSize(value.size)} — Prêt
            </Typography>
          </Box>
          <Button
            size="small"
            variant="text"
            color="error"
            onClick={handleRemove}
            sx={{ minWidth: 32, p: 0.5 }}
          >
            <Icon name="close" size={16} />
          </Button>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 1, py: 0, '& .MuiAlert-message': { py: 1 } }}>
          {error}
        </Alert>
      )}
    </Box>
  );
}
