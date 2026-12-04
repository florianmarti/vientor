import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import LeadsTable from '../components/LeadsTable';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export default function AdminLeads() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'pastor')) {
      navigate('/login');
      return;
    }
    loadLeads();
  }, [user, navigate, filterStatus]);

  async function loadLeads() {
    try {
      const res = await api.getLeads(filterStatus ? { status: filterStatus } : undefined);
      setLeads(res.leads || []);
    } catch (err) {
      console.error('Error loading leads:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="loading">Cargando...</div>;
  if (!user || (user.role !== 'admin' && user.role !== 'pastor')) return null;

  return (
    <div className="dashboard-container">
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Gestión de Leads</h1>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="">Todos los estados</option>
            <option value="nuevo">Nuevo</option>
            <option value="contactado">Contactado</option>
            <option value="convertido">Convertido</option>
            <option value="descartado">Descartado</option>
          </select>
        </div>

        <LeadsTable leads={leads} onStatusChange={loadLeads} loading={loading} />

        <div className="leads-stats">
          <div className="stat-card">
            <div className="stat-value">{leads.length}</div>
            <div className="stat-label">Leads totales</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{leads.filter((l) => l.status === 'convertido').length}</div>
            <div className="stat-label">Convertidos</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{leads.filter((l) => l.status === 'nuevo').length}</div>
            <div className="stat-label">Nuevos</div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
