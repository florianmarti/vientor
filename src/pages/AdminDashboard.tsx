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
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [testimonios, setTestimonios] = useState<Testimonio[]>([]);
  const [churches, setChurches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingData, setEditingData] = useState<any>(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    loadData();
  }, [user, navigate]);

  async function loadData() {
    try {
      const [churchesRes, testRes] = await Promise.all([
        api.getChurches(),
        api.getMyTestimonios(),
      ]);
      setChurches(churchesRes.churches || []);
      setTestimonios(testRes.content || []);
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
  if (!user || user.role !== 'admin') return null;

  return (
    <div className="dashboard-container">
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Panel de Administración</h1>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancelar' : '+ Crear Testimonio'}
          </button>
        </div>

        {showForm && (
          <TestimonioForm
            churches={churches}
            editingId={editingId}
            initialData={editingData}
            churchId={1}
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
            submitLabel={editingId ? 'Actualizar' : 'Crear'}
          />
        )}

        <div className="testimonios-list">
          <h2>Testimonios ({testimonios.length})</h2>
          {testimonios.length === 0 ? (
            <p>Sin testimonios aún</p>
          ) : (
            testimonios.map((t) => (
              <div key={t.id} className="testimonio-item">
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.description}</p>
                  <small>{t.type} · {t.author_name}</small>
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
