import { useState } from 'react';
import Swal from 'sweetalert2';
import { api } from '../services/api';

interface TestimonioFormProps {
  churches?: any[];
  editingId?: number | null;
  initialData?: {
    title: string;
    description: string;
    type: string;
    author_name: string;
    youtube_url?: string;
    thumbnail_url?: string;
  };
  churchId?: number;
  onSave: () => void;
  onCancel: () => void;
  submitLabel?: string;
}

export default function TestimonioForm({
  churches,
  editingId,
  initialData,
  churchId = 1,
  onSave,
  onCancel,
  submitLabel = 'Guardar',
}: TestimonioFormProps) {
  const [formData, setFormData] = useState(
    initialData || {
      title: '',
      description: '',
      type: 'Testimonio',
      author_name: '',
      youtube_url: '',
      thumbnail_url: '',
    }
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      Swal.fire('Error', 'Completa título y descripción', 'error');
      return;
    }

    setLoading(true);
    try {
      if (editingId) {
        await api.updateTestimonio(editingId, formData);
        Swal.fire('Éxito', 'Testimonio actualizado', 'success');
      } else {
        await api.createTestimonio({
          ...formData,
          church_id: churchId,
        });
        Swal.fire('Éxito', 'Testimonio creado', 'success');
      }
      onSave();
    } catch (err) {
      Swal.fire('Error', 'No se pudo guardar', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <h2>{editingId ? 'Editar' : 'Nuevo'} Testimonio</h2>

      <input
        type="text"
        placeholder="Título"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        required
      />

      <textarea
        placeholder="Descripción"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        rows={4}
        required
      />

      <select
        value={formData.type}
        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
      >
        <option>Testimonio</option>
        <option>Prédica</option>
        <option>Canción</option>
        <option>Oración</option>
        <option>Bautismo</option>
        <option>Evento</option>
      </select>

      {churches && churches.length > 0 && (
        <select
          value={churchId}
          onChange={(e) => setFormData({ ...formData })}
        >
          {churches.map((church) => (
            <option key={church.id} value={church.id}>
              {church.name}
            </option>
          ))}
        </select>
      )}

      <input
        type="text"
        placeholder="Autor"
        value={formData.author_name}
        onChange={(e) => setFormData({ ...formData, author_name: e.target.value })}
      />

      <input
        type="text"
        placeholder="URL YouTube (opcional)"
        value={formData.youtube_url}
        onChange={(e) => setFormData({ ...formData, youtube_url: e.target.value })}
      />

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Guardando...' : submitLabel}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
