import { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Alert from '@mui/material/Alert';
import DropzoneCard from '../components/ui/DropzoneCard';
import ImportHistoryTable from '../components/ui/ImportHistoryTable';
import { useImport } from '../hooks/useImport';
import Icon from '../components/ui/Icon';

const typeLabels: Record<string, string> = {
  ACHAT: 'Achat',
  MVT_FIAT: 'MVT FIAT',
  STOCK: 'Stock',
};

export default function Importer() {
  const { upload, uploading } = useImport();

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error' | 'validating'>('idle');
  const [uploadMsg, setUploadMsg] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleFile = useCallback(
    async (file: File) => {
      setUploadFile(file);
      setUploadStatus('validating');
      setUploadMsg('Importation en cours...');
      try {
        const result = await upload(file);
        setUploadStatus('success');
        const typeLabel = typeLabels[result.file_type] || result.file_type;
        setUploadMsg(`Type détecté : ${typeLabel} — ${result.rows_imported} lignes importées`);
        setRefreshKey((k) => k + 1);
      } catch (err) {
        setUploadStatus('error');
        setUploadMsg(err instanceof Error ? err.message : "Erreur d'importation");
      }
    },
    [upload],
  );

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>
        Importer les fichiers
      </Typography>
      <Typography variant="body1" sx={{ color: '#45464d', mb: 4 }}>
        Importez un fichier Excel. Le type (Achat, MVT FIAT ou Stock) est détecté automatiquement.
      </Typography>

      <Box sx={{ mb: 4 }}>
        <DropzoneCard
          title="Fichier Excel"
          subtitle="Déposez un fichier Achat, MVT FIAT ou Stock"
          acceptedFile={uploadFile}
          uploading={uploading}
          uploadProgress={0}
          status={uploadStatus}
          statusMessage={uploadMsg}
          onFileSelect={handleFile}
        />
      </Box>

      <Alert
        icon={<Icon name="info" size={20} />}
        severity="info"
        sx={{ mb: 4, '& .MuiAlert-message': { fontSize: '0.875rem' } }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
          Import automatique
        </Typography>
        <Typography variant="body2" sx={{ color: '#45464d' }}>
          Le système détecte automatiquement le type de fichier (Achat, MVT FIAT ou Stock)
          et importe les données en conséquence. Les fichiers Stock mettent à jour les
          informations opérationnelles des véhicules sans créer d'historique de mouvement.
        </Typography>
      </Alert>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1b1b1d', mb: 2 }}>
            Historique des importations
          </Typography>
          <ImportHistoryTable refreshKey={refreshKey} />
        </CardContent>
      </Card>
    </Box>
  );
}
