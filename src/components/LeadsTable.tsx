import { useState } from 'react';
import Swal from 'sweetalert2';
import { api } from '../services/api';

interface Lead {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  interest_type?: string;
  message?: string;
  status?: string;
  created_at: string;
  church_name?: string;
}

interface LeadsTableProps {
  leads: Lead[];
  onStatusChange: () => void;
  loading?: boolean;
}

export default function LeadsTable({ leads, onStatusChange, loading = false }: LeadsTableProps) {
  const [updating, setUpdating] = useState<number | null>(null);

  const statuses = ['nuevo', 'contactado', 'convertido', 'descartado'];
  const statusColors: Record<string, string> = {
    nuevo: '#667eea',
    contactado: '#f59e0b',
    convertido: '#10b981',
    descartado: '#ef4444',
  };

  async function handleStatusChange(leadId: number, newStatus: string) {
    setUpdating(leadId);
    try {
      await api.updateLead(leadId, newStatus);
      Swal.fire('Éxito', 'Estado actualizado', 'success');
      onStatusChange();
    } catch (err) {
      Swal.fire('Error', 'No se pudo actualizar', 'error');
    } finally {
      setUpdating(null);
    }
  }

  if (loading) return <div className="loading">Cargando leads...</div>;

  if (leads.length === 0) {
    return (
      <div className="empty-state">
        <p>Sin leads aún</p>
      </div>
    );
  }

  return (
    <div className="leads-table-wrapper">
      <table className="leads-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Tipo</th>
            <th>Estado</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td className="font-semibold">{lead.full_name || 'Sin nombre'}</td>
              <td>{lead.email}</td>
              <td>{lead.phone || '-'}</td>
              <td>{lead.interest_type || '-'}</td>
              <td>
                <select
                  value={lead.status || 'nuevo'}
                  onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                  disabled={updating === lead.id}
                  className="status-select"
                  style={{
                    borderColor: statusColors[lead.status || 'nuevo'],
                    color: statusColors[lead.status || 'nuevo'],
                  }}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </td>
              <td className="text-sm text-gray-600">
                {new Date(lead.created_at).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
