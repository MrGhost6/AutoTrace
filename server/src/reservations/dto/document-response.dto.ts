export class DocumentResponseDto {
  id: number;
  reservation_id: number;
  uploaded_by: number;
  original_name: string;
  mime_type: string;
  file_size: number;
  document_type: string | null;
  commentaire: string | null;
  created_at: Date;

  uploader?: {
    id: number;
    full_name: string;
  } | null;
}
