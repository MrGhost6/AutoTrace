import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { reservationsApi } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import StatusBadge from '../../components/ui/StatusBadge';
import ReservationTimeline from '../../components/reservations/ReservationTimeline';
import ReservationDocumentsSection from '../../components/reservations/ReservationDocumentsSection';
import Icon from '../../components/ui/Icon';
import type { Reservation, TimelineEvent } from '../../types';

function tempsRestant(expiresAt: string | null, status: string): { text: string; color: string } | null {
  if (status !== 'PENDING' && status !== 'APPROVED') return null;
  if (!expiresAt) return null;
  const now = Date.now();
  const exp = new Date(expiresAt).getTime();
  if (isNaN(exp)) return null;
  const diff = exp - now;
  if (diff <= 0) return { text: 'Expiré', color: '#ba1a1a' };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return { text: `${days}j ${hours}h`, color: days <= 2 ? '#F59E0B' : '#10B981' };
  return { text: `${hours}h`, color: '#ba1a1a' };
}

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  try {
    return format(new Date(d), 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return d;
  }
}

export default function MyReservations() {
  const { employee } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [timelineLoading, setTimelineLoading] = useState(false);

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    try {
      const result = await reservationsApi.getAll({
        limit: 100,
        employee_id: employee?.id,
      });
      setReservations(result.items);
    } catch {
      toast.error('Impossible de charger vos réservations');
    } finally {
      setLoading(false);
    }
  }, [employee?.id]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  useEffect(() => {
    if (detailOpen && selectedReservation) {
      setTimelineLoading(true);
      reservationsApi.getTimeline(selectedReservation.id)
        .then(setTimelineEvents)
        .catch(() => setTimelineEvents([]))
        .finally(() => setTimelineLoading(false));
    } else {
      setTimelineEvents([]);
    }
  }, [detailOpen, selectedReservation]);

  const openDetail = (r: Reservation) => {
    setSelectedReservation(r);
    setSelectedFile(null);
    setUploadError('');
    setDetailOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['pdf', 'png', 'jpg', 'jpeg'];
    if (!ext || !allowed.includes(ext)) {
      setUploadError('Le fichier doit être un PDF ou une image (PNG, JPG)');
      setSelectedFile(null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Le fichier dépasse la taille maximale de 10 Mo');
      setSelectedFile(null);
      return;
    }
    setUploadError('');
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedReservation || !selectedFile) return;
    setUploading(true);
    try {
      await reservationsApi.uploadPdf(selectedReservation.id, selectedFile);
      toast.success('Document envoyé avec succès.');
      setSelectedFile(null);
      setUploadError('');
      await fetchReservations();
    } catch (e: any) {
      toast.error(e?.message || 'Une erreur est survenue');
    } finally {
      setUploading(false);
    }
  };

  const canUploadPdf = (r: Reservation) =>
    r.status === 'APPROVED' && (r.pdfValidationStatus === 'NONE' || r.pdfValidationStatus === 'REJECTED');

  const downloadPdf = async (r: Reservation) => {
    try {
      await reservationsApi.downloadPdf(r.id, r.pdfFileName || 'affectation.pdf');
    } catch {
      toast.error('Impossible de télécharger le document');
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>Mes réservations</Typography>
        <Typography variant="body2" sx={{ color: '#45464d', mt: 0.5 }}>
          Gérez vos demandes de réservation et téléversez les documents d'affectation
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ '& > *': { mb: 1 } }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={52} />
          ))}
        </Box>
      ) : reservations.length === 0 ? (
        <Alert severity="info">Aucune réservation trouvée</Alert>
      ) : (
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Marque</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Modèle</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date création</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Temps restant</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Justif.</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Doc.</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reservations.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell>{r.id}</TableCell>
                  <TableCell>{r.vehicle?.marque || '—'}</TableCell>
                  <TableCell>{r.vehicle?.modele || '—'}</TableCell>
                  <TableCell>{formatDate(r.createdAt)}</TableCell>
                  <TableCell><StatusBadge status={r.status} /></TableCell>
                  <TableCell>
                    {(() => {
                      const tr = tempsRestant(r.expiresAt, r.status);
                      return tr
                        ? <Typography sx={{ color: tr.color, fontWeight: 600, fontSize: '0.8125rem' }}>{tr.text}</Typography>
                        : <Typography sx={{ color: '#76777d', fontSize: '0.8125rem' }}>—</Typography>;
                    })()}
                  </TableCell>
                  <TableCell>
                    {r.documentCount > 0
                      ? <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem', color: '#131b2e' }}>{r.documentCount}</Typography>
                      : <Typography sx={{ color: '#76777d', fontSize: '0.8125rem' }}>—</Typography>
                    }
                  </TableCell>
                  <TableCell>
                    {r.pdfFileName
                      ? <Typography sx={{ fontSize: '0.8125rem', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.pdfFileName}</Typography>
                      : <Typography sx={{ color: '#76777d', fontSize: '0.8125rem' }}>—</Typography>
                    }
                  </TableCell>
                  <TableCell align="right">
                    {r.status !== 'REJECTED' && (
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        <Button size="small" variant="outlined" startIcon={<Icon name="visibility" size={14} />}
                          onClick={() => openDetail(r)}>
                          Voir
                        </Button>
                        <Button size="small" variant="contained" startIcon={<Icon name="upload" size={14} />}
                          onClick={() => openDetail(r)}>
                          PDF
                        </Button>
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1b1b1d', pb: 1 }}>
          Réservation #{selectedReservation?.id}
        </DialogTitle>
        <DialogContent>
          {selectedReservation && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, p: 2, borderRadius: 1, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                <InfoItem label="VIN" value={selectedReservation.vehicle?.vin || '—'} mono />
                <InfoItem label="Marque" value={selectedReservation.vehicle?.marque || '—'} />
                <InfoItem label="Modèle" value={selectedReservation.vehicle?.modele || '—'} />
                <InfoItem label="Emplacement" value={selectedReservation.vehicle?.current_emplacement || '—'} />
                <InfoItem label="Statut réservation" value={<StatusBadge status={selectedReservation.status} />} />
                <InfoItem label="Statut PDF" value={<StatusBadge status={selectedReservation.pdfValidationStatus} />} />
                <Box sx={{ gridColumn: 'span 2' }}>
                  <InfoItem label="Date création" value={formatDate(selectedReservation.createdAt)} />
                </Box>
                <Box sx={{ gridColumn: 'span 2' }}>
                  <InfoItem label="Date expiration" value={formatDate(selectedReservation.expiresAt)} />
                </Box>
                {selectedReservation.status === 'EXPIRED' && (
                  <Box sx={{ gridColumn: 'span 2' }}>
                    <Typography variant="body2" sx={{ color: '#76777d', fontWeight: 600, py: 0.5, px: 1.5, borderRadius: 0.5, bgcolor: '#f0edef', textAlign: 'center' }}>
                      Expirée le {formatDate(selectedReservation.expiredAt)} — Aucune action possible
                    </Typography>
                  </Box>
                )}
                {selectedReservation.remarks && (
                  <Box sx={{ gridColumn: 'span 2' }}>
                    <InfoItem label="Remarques" value={selectedReservation.remarks} />
                  </Box>
                )}
              </Box>

              <ReservationDocumentsSection
                reservationId={selectedReservation.id}
                reservationOwnerId={selectedReservation.employeeId}
              />

              {selectedReservation.pdfFileName && (
                <Box sx={{ p: 2, borderRadius: 1, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                  <Typography sx={{ fontWeight: 600, color: '#45464d', mb: 1, fontSize: '0.8125rem' }}>
                    Document d'affectation
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#1b1b1d', mb: 1 }}>
                    {selectedReservation.pdfFileName}
                  </Typography>
                  {selectedReservation.pdfUploadedAt && (
                    <Typography variant="caption" sx={{ color: '#76777d', display: 'block', mb: 1 }}>
                      Téléversé le {formatDate(selectedReservation.pdfUploadedAt)}
                    </Typography>
                  )}
                  {selectedReservation.pdfValidationStatus === 'PENDING' && (
                    <Typography variant="body2" sx={{ color: '#F59E0B', fontWeight: 600 }}>
                      En attente de validation par la logistique
                    </Typography>
                  )}
                  {selectedReservation.pdfValidationStatus === 'REJECTED' && (
                    <Box>
                      <Typography variant="body2" sx={{ color: '#ba1a1a', fontWeight: 600, mb: 0.5 }}>
                        Document refusé
                      </Typography>
                      {selectedReservation.pdfRejectionReason && (
                        <Typography variant="body2" sx={{ color: '#45464d' }}>
                          Raison : {selectedReservation.pdfRejectionReason}
                        </Typography>
                      )}
                      {canUploadPdf(selectedReservation) && (
                        <Typography variant="body2" sx={{ color: '#131b2e', fontWeight: 500, mt: 1 }}>
                          Utilisez la section ci-dessous pour téléverser un nouveau document.
                        </Typography>
                      )}
                    </Box>
                  )}
                  <Box sx={{ mt: 1 }}>
                    <Button size="small" variant="text" startIcon={<Icon name="download" size={14} />}
                      onClick={() => downloadPdf(selectedReservation)}>
                      Télécharger
                    </Button>
                  </Box>
                </Box>
              )}

              {canUploadPdf(selectedReservation) && (
                <Box sx={{ p: 2, borderRadius: 1, bgcolor: '#f6f3f5', border: '1px solid #c6c6cd' }}>
                  <Typography sx={{ fontWeight: 600, color: '#45464d', mb: 1.5, fontSize: '0.8125rem' }}>
                    Envoyer le document d'affectation à la logistique
                  </Typography>
                  <Box
                    sx={{
                      border: '2px dashed #c6c6cd',
                      borderRadius: 1,
                      p: 3,
                      textAlign: 'center',
                      bgcolor: '#ffffff',
                      cursor: 'pointer',
                      '&:hover': { borderColor: '#000000', bgcolor: '#f6f3f5' },
                    }}
                    onClick={() => document.getElementById('cc-pdf-upload-input')?.click()}
                  >
                    <Icon name="file_upload" size={28} color="#76777d" style={{ margin: '0 auto 6px' }} />
                    <Typography variant="body2" sx={{ color: '#45464d', fontWeight: 500, mb: 0.25 }}>
                      Cliquez pour sélectionner
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#76777d' }}>
                      PDF, PNG ou JPG — 10 Mo maximum
                    </Typography>
                    <input
                      id="cc-pdf-upload-input"
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                      hidden
                      onChange={handleFileSelect}
                    />
                  </Box>
                  {selectedFile && (
                    <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 1, bgcolor: '#F0FDF4', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#10B981' }}>
                          {selectedFile.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#76777d' }}>
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} Mo
                        </Typography>
                      </Box>
                      <Button size="small" variant="contained" onClick={handleUpload} disabled={uploading}
                        startIcon={uploading ? <CircularProgress size={16} /> : <Icon name="file_upload" size={16} />}>
                        {uploading ? 'Envoi...' : 'Envoyer'}
                      </Button>
                    </Box>
                  )}
                  {uploadError && (
                    <Typography variant="body2" sx={{ color: '#ba1a1a', mt: 1, fontWeight: 500 }}>
                      {uploadError}
                    </Typography>
                  )}
                </Box>
              )}

              <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #c6c6cd' }}>
                <ReservationTimeline
                  events={timelineEvents}
                  loading={timelineLoading}
                  reservationId={selectedReservation.id}
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setDetailOpen(false)} sx={{ color: '#45464d' }}>Fermer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function InfoItem({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.75rem', color: '#76777d', fontWeight: 500, display: 'block', mb: 0.25 }}>{label}</Typography>
      <Box sx={{ fontWeight: 600, color: '#1b1b1d', fontSize: '0.875rem', ...(mono ? { fontFamily: 'monospace', fontSize: '0.8125rem' } : {}) }}>
        {value}
      </Box>
    </Box>
  );
}
