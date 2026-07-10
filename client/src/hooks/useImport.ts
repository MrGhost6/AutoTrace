import { useState, useCallback } from 'react';
import { importsApi } from '../services/api';
import toast from 'react-hot-toast';

export function useImport() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const upload = useCallback(async (file: File) => {
    setUploading(true);
    setProgress(0);
    try {
      const interval = setInterval(() => {
        setProgress((p) => Math.min(p + 10, 90));
      }, 200);
      const result = await importsApi.upload(file);
      clearInterval(interval);
      setProgress(100);
      toast.success(`${result.rows_imported} lignes importées avec succès`);
      return result;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur d'importation");
      throw err;
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 1000);
    }
  }, []);

  return { upload, uploading, progress };
}
