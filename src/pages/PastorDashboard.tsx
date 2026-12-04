import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import TestimonioForm from '../components/TestimonioForm';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';
import './Dashboard.css';

interface Testimonio {
  id: number;
  title: string;
  description: string;
  type: string;
  church_id: number;
  author_name: string;
  created_at: string;
  likes?: number;
}

export default function PastorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [testimonios, setTestimonios] = useState<Testimonio[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingData, setEditingData] = useState<any>(null);

  useEffect(() => {
    if (!user || (user.role !== 'pastor' && user.role !== 'admin')) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user, navigate]);

  async function loadData() {
    try {
      const res = await api.getMyTestimonios(user?.church_id || undefined);
      setTestimonios(res.content || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    const result = await Swal.fire({
      title: '¿Eliminar?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
    });

    if (result.isConfirmed) {
      try {
        await api.deleteTestimonio(id);
        Swal.fire('Eliminado', 'Testimonio removido', 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', 'No se pudo eliminar', 'error');
      }
    }
  }

  function handleEdit(testimonio: Testimonio) {
    setEditingData({
      title: testimonio.title,
      description: testimonio.description,
      type: testimonio.type,
      author_name: testimonio.author_name,
      youtube_url: '',
      thumbnail_url: '',
    });
    setEditingId(testimonio.id);
    setShowForm(true);
  }

  if (loading) return <div className="loading">Cargando...</div>;
  if (!user || (user.role !== 'pastor' && user.role !== 'admin')) return null;

  return (
    <div className="dashboard-container">
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Mi Centro de Contenido</h1>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancelar' : '+ Publicar Contenido'}
          </button>
        </div>

        {showForm && (
          <TestimonioForm
            editingId={editingId}
            initialData={editingData}
            churchId={user?.church_id || 1}
            onSave={() => {
              setShowForm(false);
              setEditingId(null);
              setEditingData(null);
              loadData();
            }}
            onCancel={() => {
              setShowForm(false);
              setEditingId(null);
              setEditingData(null);
            }}
            submitLabel={editingId ? 'Actualizar' : 'Publicar'}
          />
        )}

        <div className="testimonios-list">
          <h2>Mi Contenido ({testimonios.length})</h2>
          {testimonios.length === 0 ? (
            <p>Sin contenido publicado aún</p>
          ) : (
            testimonios.map((t) => (
              <div key={t.id} className="testimonio-item">
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.description}</p>
                  <small>{t.type} · Publicado: {new Date(t.created_at).toLocaleDateString()}</small>
                </div>
                <div className="actions">
                  <button className="btn-edit" onClick={() => handleEdit(t)}>Editar</button>
                  <button className="btn-delete" onClick={() => handleDelete(t.id)}>Eliminar</button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
