import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Avatar from '@mui/material/Avatar';
import { catalogImagesApi } from '../../services/catalog-images';
import Icon from '../../components/ui/Icon';
import type { CatalogImage } from '../../types/catalog-images';

export default function CatalogImages() {
  const [images, setImages] = useState<CatalogImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CatalogImage | null>(null);
  const [form, setForm] = useState({ brand: '', model: '', version: '' });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await catalogImagesApi.getAll();
      setImages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les images.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ brand: '', model: '', version: '' });
    setFile(null);
    setDialogOpen(true);
  };

  const openEdit = (img: CatalogImage) => {
    setEditing(img);
    setForm({ brand: img.brand, model: img.model, version: img.version ?? '' });
    setFile(null);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.brand || !form.model) return;
    if (!editing && !file) return;
    setSaving(true);
    try {
      if (editing) {
        await catalogImagesApi.update(editing.id, form.brand, form.model, form.version || undefined, file ?? undefined);
      } else {
        await catalogImagesApi.create(form.brand, form.model, form.version || undefined, file!);
      }
      setDialogOpen(false);
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Supprimer cette image ?')) return;
    try {
      await catalogImagesApi.remove(id);
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression.');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d' }}>
            Images Catalogue
          </Typography>
          <Typography variant="body1" sx={{ color: '#45464d' }}>
            Gérez les images des véhicules du catalogue commercial
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Icon name="add" size={18} />}
          onClick={openCreate}
        >
          Ajouter une image
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}
          action={<Button color="inherit" size="small" startIcon={<Icon name="refresh" size={16} />} onClick={fetchData}>Réessayer</Button>}
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ '& > *': { mb: 1 } }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
              <Skeleton variant="rounded" width={64} height={48} />
              <Box sx={{ flex: 1 }}><Skeleton variant="rounded" height={20} /></Box>
              <Box sx={{ flex: 1 }}><Skeleton variant="rounded" height={20} /></Box>
              <Box sx={{ flex: 0.5 }}><Skeleton variant="rounded" height={20} /></Box>
            </Box>
          ))}
        </Box>
      ) : images.length === 0 ? (
        <Box sx={{ py: 12, textAlign: 'center' }}>
          <Icon name="image" size={48} color="#c6c6cd" style={{ marginBottom: 16 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#45464d', mb: 0.5 }}>
            Aucune image
          </Typography>
          <Typography variant="body2" sx={{ color: '#76777d' }}>
            Ajoutez des images pour les associer aux véhicules du catalogue.
          </Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Image</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Marque</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Modèle</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Version</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Dernière mise à jour</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {images.map((img) => (
                <TableRow key={img.id} hover>
                  <TableCell>
                    <Avatar
                      src={catalogImagesApi.getImageUrl(img.image_path)}
                      alt={`${img.brand} ${img.model}`}
                      variant="rounded"
                      sx={{ width: 64, height: 48 }}
                    >
                      <Icon name="directions_car" size={24} />
                    </Avatar>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>{img.brand}</TableCell>
                  <TableCell>{img.model}</TableCell>
                  <TableCell>{img.version ?? '—'}</TableCell>
                  <TableCell sx={{ color: '#45464d', fontSize: '0.85rem' }}>
                    {new Date(img.updated_at).toLocaleDateString('fr-FR')}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Modifier">
                      <IconButton size="small" onClick={() => openEdit(img)}><Icon name="edit" size={16} /></IconButton>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <IconButton size="small" color="error" onClick={() => handleDelete(img.id)}><Icon name="delete" size={16} /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editing ? "Modifier l'image" : 'Ajouter une image'}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField
            label="Marque *"
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            size="small"
            required
          />
          <TextField
            label="Modèle *"
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
            size="small"
            required
          />
          <TextField
            label="Version (optionnelle)"
            value={form.version}
            onChange={(e) => setForm({ ...form, version: e.target.value })}
            size="small"
          />
          <Button variant="outlined" component="label" sx={{ textTransform: 'none', fontWeight: 500, justifyContent: 'flex-start' }}>
            {file ? file.name : 'Choisir une image...'}
            <input type="file" hidden accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </Button>
          {!editing && !file && (
            <Typography variant="caption" sx={{ color: '#ba1a1a' }}>L'image est requise.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!form.brand || !form.model || (!editing && !file) || saving}
          >
            {saving ? <CircularProgress size={20} /> : editing ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
