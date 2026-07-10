import { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Button, IconButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, CircularProgress,
} from '@mui/material';
import Icon from '../ui/Icon';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { documentsApi } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import type { ReservationDocument } from '../../types';

interface Props {
  reservationId: number;
  reservationOwnerId: number;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export default function ReservationDocumentsSection({ reservationId, reservationOwnerId }: Props) {
  const { employee } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [docs, setDocs] = useState<ReservationDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const role = employee?.role;
  const canUpload = role === 'CHEF_COMMERCIAL';
  const canDelete = role === 'LOGISTIQUE' || role === 'ADMIN';

  useEffect(() => {
    if (!reservationId) return;
    setLoading(true);
    documentsApi.list(reservationId).then(setDocs).catch(() => toast.error('Erreur chargement justificatifs'))
      .finally(() => setLoading(false));
  }, [reservationId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const doc = await documentsApi.upload(reservationId, file);
      setDocs((prev) => [doc, ...prev]);
      toast.success('Justificatif déposé');
    } catch {
      toast.error('Erreur lors du dépôt');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleDelete = async (docId: number) => {
    if (!confirm('Supprimer ce justificatif ?')) return;
    try {
      await documentsApi.remove(reservationId, docId);
      setDocs((prev) => prev.filter((d) => d.id !== docId));
      toast.success('Justificatif supprimé');
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
        Justificatifs
      </Typography>

      {loading ? (
        <CircularProgress size={24} />
      ) : docs.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Aucun justificatif déposé.
        </Typography>
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Fichier</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Taille</TableCell>
                <TableCell>Déposé le</TableCell>
                <TableCell>Déposé par</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {docs.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Icon name="description" size={14} />
                    {doc.original_name}
                  </TableCell>
                  <TableCell>{doc.document_type || '—'}</TableCell>
                  <TableCell>{formatFileSize(doc.file_size)}</TableCell>
                  <TableCell>{format(new Date(doc.created_at), 'dd/MM/yyyy HH:mm', { locale: fr })}</TableCell>
                  <TableCell>{doc.uploader?.full_name || '—'}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={async () => {
                        try {
                          await documentsApi.download(reservationId, doc.id, doc.original_name);
                        } catch {
                          toast.error('Impossible de télécharger le fichier');
                        }
                      }}
                      title="Télécharger"
                    >
                      <Icon name="download" size={16} />
                    </IconButton>
                    {canDelete && (
                      <IconButton size="small" onClick={() => handleDelete(doc.id)} title="Supprimer" color="error">
                        <Icon name="delete" size={16} />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {canUpload && (
        <>
          <input type="file" hidden ref={fileRef} accept=".pdf,.png,.jpg,.jpeg" onChange={handleUpload} />
          <Button
            variant="outlined"
            size="small"
            startIcon={uploading ? <CircularProgress size={14} /> : <Icon name="upload" size={14} />}
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? 'Dépôt en cours...' : 'Déposer un justificatif'}
          </Button>
        </>
      )}
    </Box>
  );
}
