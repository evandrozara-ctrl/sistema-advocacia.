import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Bell, 
  DollarSign, 
  Search, 
  Plus, 
  ChevronRight,
  LogOut,
  Menu,
  X,
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Printer,
  Trash2,
  Edit2,
  Save,
  ArrowLeft,
  Phone,
  MapPin,
  UserPlus,
  FilePlus,
  CreditCard,
  MoreVertical,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Client, Contract, Installment, DashboardStats } from './types';
import { formatCurrency, formatDateBR, formatDateISO, validateCPF } from './utils';

// --- COMPONENTS ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      active 
        ? 'bg-accent text-white shadow-lg shadow-accent/20' 
        : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ label, value, icon: Icon, color, subValue }: { label: string, value: string | number, icon: any, color: string, subValue?: string }) => (
  <div className="card p-6 flex items-start justify-between">
    <div>
      <p className="label">{label}</p>
      <h3 className="text-2xl font-bold mt-1">{value}</h3>
      {subValue && <p className="text-sm text-slate-500 mt-1">{subValue}</p>}
    </div>
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
  </div>
);

// --- MAIN APP ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'contracts' | 'payments'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null);
  const [payments, setPayments] = useState<{ dueToday: Installment[], late: Installment[], recentlyPaid: Installment[] }>({ dueToday: [], late: [], recentlyPaid: [] });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchClients();
    fetchPayments();
  }, []);

  const fetchStats = async () => {
    const res = await fetch('/api/stats');
    const data = await res.json();
    setStats(data);
  };

  const fetchClients = async () => {
    const res = await fetch('/api/clients');
    const data = await res.json();
    setClients(data);
    setLoading(false);
  };

  const fetchPayments = async () => {
    const res = await fetch('/api/payments');
    const data = await res.json();
    setPayments(data);
  };

  const handleSaveClient = async (clientData: any) => {
    const method = clientData.id ? 'PUT' : 'POST';
    const url = clientData.id ? `/api/clients/${clientData.id}` : '/api/clients';
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clientData),
    });
    
    if (res.ok) {
      fetchClients();
      setIsClientModalOpen(false);
      setSelectedClient(null);
    }
  };

  const handleDeleteClient = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este cliente?')) return;
    
    const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchClients();
    } else {
      const data = await res.json();
      alert(data.error);
    }
  };

  const handleSaveContract = async (contractData: any) => {
    const res = await fetch('/api/contracts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contractData),
    });
    
    if (res.ok) {
      fetchStats();
      fetchPayments();
      setIsContractModalOpen(false);
      if (selectedClient) {
        // Refresh client details if needed
      }
    }
  };

  const handleUpdateInstallment = async (installmentData: any) => {
    const res = await fetch(`/api/installments/${installmentData.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(installmentData),
    });
    
    if (res.ok) {
      fetchStats();
      fetchPayments();
      setIsInstallmentModalOpen(false);
      if (selectedContract) {
        const cRes = await fetch(`/api/contracts/${selectedContract.id}`);
        const cData = await cRes.json();
        setSelectedContract(cData);
      }
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.cpf?.includes(searchTerm) ||
    c.prison_id?.includes(searchTerm)
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-2 text-accent">
          <FileText size={20} />
          <span className="font-bold text-primary">Carletto Advocacia</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col z-50 transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6">
          <div className="hidden lg:flex items-center gap-3 text-accent mb-8">
            <div className="bg-accent p-2 rounded-lg text-white">
              <FileText size={24} />
            </div>
            <h1 className="text-xl font-bold text-primary tracking-tight">Carletto<br/><span className="text-sm font-medium opacity-70">Advocacia</span></h1>
          </div>
          
          <nav className="space-y-2 mt-12 lg:mt-0">
            <SidebarItem 
              icon={LayoutDashboard} 
              label="Dashboard" 
              active={activeTab === 'dashboard'} 
              onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Users} 
              label="Clientes" 
              active={activeTab === 'clients'} 
              onClick={() => { setActiveTab('clients'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={DollarSign} 
              label="Pagamentos" 
              active={activeTab === 'payments'} 
              onClick={() => { setActiveTab('payments'); setIsSidebarOpen(false); }} 
            />
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-slate-100">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-white font-bold">
              A
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">Administrador</p>
              <p className="text-xs text-slate-500 truncate">admin@carletto.adv.br</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 lg:p-8 pt-20 lg:pt-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-3xl font-bold text-primary">Bem-vindo de volta</h2>
                  <p className="text-slate-500 mt-1">Aqui está o que está acontecendo no seu escritório hoje.</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => { setSelectedClient(null); setIsClientModalOpen(true); }} className="btn-primary flex items-center gap-2">
                    <UserPlus size={18} />
                    Novo Cliente
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  label="Clientes Ativos" 
                  value={stats?.activeClients || 0} 
                  icon={Users} 
                  color="bg-blue-500" 
                />
                <StatCard 
                  label="Contratos Ativos" 
                  value={stats?.ongoingContracts || 0} 
                  icon={FileText} 
                  color="bg-emerald-500" 
                />
                <StatCard 
                  label="Vencem Hoje" 
                  value={formatCurrency(stats?.dueToday.total || 0)} 
                  subValue={`${stats?.dueToday.count || 0} parcelas`}
                  icon={Calendar} 
                  color="bg-amber-500" 
                />
                <StatCard 
                  label="Em Atraso" 
                  value={formatCurrency(stats?.late.total || 0)} 
                  subValue={`${stats?.late.count || 0} parcelas`}
                  icon={AlertCircle} 
                  color="bg-rose-500" 
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold flex items-center gap-2">
                      <Clock size={18} className="text-amber-500" />
                      Vencimentos de Hoje
                    </h3>
                    <button onClick={() => setActiveTab('payments')} className="text-sm text-accent font-medium hover:underline">Ver todos</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {payments.dueToday.length > 0 ? payments.dueToday.map(alert => (
                      <div key={alert.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div>
                          <p className="font-semibold text-sm">{alert.client_name}</p>
                          <p className="text-xs text-slate-500">{alert.service_type}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm">{formatCurrency(alert.value)}</p>
                          <p className="text-xs text-slate-400">Parcela {alert.number}</p>
                        </div>
                      </div>
                    )) : (
                      <div className="p-8 text-center text-slate-400 italic">Nenhum vencimento para hoje.</div>
                    )}
                  </div>
                </div>

                <div className="card">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold flex items-center gap-2">
                      <AlertCircle size={18} className="text-rose-500" />
                      Maiores Atrasos
                    </h3>
                    <button onClick={() => setActiveTab('payments')} className="text-sm text-accent font-medium hover:underline">Ver todos</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {payments.late.length > 0 ? payments.late.slice(0, 5).map(alert => (
                      <div key={alert.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div>
                          <p className="font-semibold text-sm">{alert.client_name}</p>
                          <p className="text-xs text-rose-500 font-medium">{Math.floor(alert.days_late || 0)} dias em atraso</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm">{formatCurrency(alert.value)}</p>
                          <p className="text-xs text-slate-400">{formatDateBR(alert.due_date)}</p>
                        </div>
                      </div>
                    )) : (
                      <div className="p-8 text-center text-slate-400 italic">Nenhum atraso registrado.</div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'clients' && (
            <motion.div
              key="clients"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Clientes</h2>
                <div className="flex gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Buscar por nome, CPF ou matrícula..." 
                      className="input-field pl-10 w-80"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <button onClick={() => { setSelectedClient(null); setIsClientModalOpen(true); }} className="btn-primary flex items-center gap-2">
                    <Plus size={18} />
                    Novo Cliente
                  </button>
                </div>
              </div>

              <div className="card">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 label">Nome</th>
                      <th className="px-6 py-4 label">CPF / Matrícula</th>
                      <th className="px-6 py-4 label">Contato</th>
                      <th className="px-6 py-4 label">Status</th>
                      <th className="px-6 py-4 label text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredClients.map(client => (
                      <tr key={client.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
                              {client.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{client.name}</p>
                              {client.is_prisoner === 1 && (
                                <span className="text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded font-bold uppercase">Preso</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-600">{client.cpf || '-'}</p>
                          <p className="text-xs text-slate-400">{client.prison_id || ''}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone size={14} className="text-slate-400" />
                            {client.phone1}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            client.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {client.status === 'active' ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => { setSelectedClient(client); setIsClientModalOpen(true); }}
                              className="p-2 text-slate-400 hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={async () => {
                                const res = await fetch(`/api/clients/${client.id}/contracts`);
                                const contracts = await res.json();
                                setSelectedClient(client);
                                setSelectedContract(null); // Clear previous
                                setActiveTab('contracts');
                              }}
                              className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Ver Contratos"
                            >
                              <FileText size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteClient(client.id!)}
                              className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Excluir"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'payments' && (
            <motion.div
              key="payments"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="text-2xl font-bold">Situação Financeira / Pagamentos</h2>
                <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-amber-600 bg-amber-50 rounded-md">
                    <Clock size={14} />
                    {payments.dueToday.length} Hoje
                  </div>
                  <div className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 rounded-md">
                    <AlertCircle size={14} />
                    {payments.late.length} Atrasados
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                {/* Alertas de Atraso - Destaque */}
                {payments.late.length > 0 && (
                  <section className="animate-pulse">
                    <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center gap-4 text-rose-800">
                      <div className="bg-rose-500 p-2 rounded-lg text-white">
                        <AlertCircle size={20} />
                      </div>
                      <div>
                        <p className="font-bold">Atenção: Existem {payments.late.length} pagamentos em atraso!</p>
                        <p className="text-sm opacity-80">Verifique a lista abaixo e realize as cobranças necessárias.</p>
                      </div>
                    </div>
                  </section>
                )}

                <section>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Calendar size={20} className="text-amber-500" />
                    Vencimentos de Hoje
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {payments.dueToday.length > 0 ? payments.dueToday.map(alert => (
                      <div key={alert.id} className="card p-5 border-l-4 border-l-amber-500">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-bold text-lg">{alert.client_name}</h4>
                            <p className="text-sm text-slate-500">{alert.service_type}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-amber-600">{formatCurrency(alert.value)}</p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Parcela {alert.number}/{alert.installments_count}</p>
                            <p className="text-[10px] text-slate-500 mt-1">Total: {formatCurrency(alert.total_value || 0)}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                          <a 
                            href={`https://wa.me/55${alert.phone1?.replace(/\D/g, '')}?text=Olá ${alert.client_name}, passando para lembrar do vencimento da sua parcela hoje no valor de ${formatCurrency(alert.value)}.`}
                            target="_blank"
                            className="text-xs font-bold text-emerald-600 flex items-center gap-1 hover:underline"
                          >
                            <Phone size={14} />
                            WhatsApp
                          </a>
                          <button 
                            onClick={() => { setSelectedInstallment(alert); setIsInstallmentModalOpen(true); }}
                            className="text-xs font-bold text-accent hover:underline"
                          >
                            Baixar Pagamento
                          </button>
                        </div>
                      </div>
                    )) : (
                      <div className="col-span-full p-8 text-center text-slate-400 italic bg-white rounded-xl border border-dashed border-slate-200">
                        Nenhum vencimento para hoje.
                      </div>
                    )}
                  </div>
                </section>

                <section>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <AlertCircle size={20} className="text-rose-500" />
                    Pagamentos em Atraso
                  </h3>
                  <div className="card overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="px-6 py-4 label">Cliente</th>
                          <th className="px-6 py-4 label">Contrato (Total)</th>
                          <th className="px-6 py-4 label">Parcela</th>
                          <th className="px-6 py-4 label">Vencimento</th>
                          <th className="px-6 py-4 label">Valor Parcela</th>
                          <th className="px-6 py-4 label">Atraso</th>
                          <th className="px-6 py-4 label text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {payments.late.length > 0 ? payments.late.map(alert => (
                          <tr key={alert.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-sm">{alert.client_name}</p>
                              <p className="text-xs text-slate-500">{alert.service_type}</p>
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-600">
                              {formatCurrency(alert.total_value || 0)}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              {alert.number}/{alert.installments_count}
                            </td>
                            <td className="px-6 py-4 text-sm">{formatDateBR(alert.due_date)}</td>
                            <td className="px-6 py-4 font-bold text-sm">{formatCurrency(alert.value)}</td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded">
                                {Math.floor(alert.days_late || 0)} dias
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button 
                                onClick={() => { setSelectedInstallment(alert); setIsInstallmentModalOpen(true); }}
                                className="text-xs font-bold text-accent hover:underline"
                              >
                                Baixar
                              </button>
                            </td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">Nenhum pagamento em atraso.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <CheckCircle2 size={20} className="text-emerald-500" />
                    Pagamentos Recebidos (Recentes)
                  </h3>
                  <div className="card overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="px-6 py-4 label">Cliente</th>
                          <th className="px-6 py-4 label">Contrato (Total)</th>
                          <th className="px-6 py-4 label">Parcela</th>
                          <th className="px-6 py-4 label">Data Pagto</th>
                          <th className="px-6 py-4 label">Valor Pago</th>
                          <th className="px-6 py-4 label">Método</th>
                          <th className="px-6 py-4 label text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {payments.recentlyPaid.length > 0 ? payments.recentlyPaid.map(pay => (
                          <tr key={pay.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-sm">{pay.client_name}</p>
                              <p className="text-xs text-slate-500">{pay.service_type}</p>
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-600">
                              {formatCurrency(pay.total_value || 0)}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              {pay.number}/{pay.installments_count}
                            </td>
                            <td className="px-6 py-4 text-sm">{formatDateBR(pay.payment_date || '')}</td>
                            <td className="px-6 py-4 font-bold text-sm text-emerald-600">{formatCurrency(pay.paid_value)}</td>
                            <td className="px-6 py-4 text-sm text-slate-500">{pay.payment_method}</td>
                            <td className="px-6 py-4 text-right">
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                                Pago
                              </span>
                            </td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">Nenhum pagamento recebido recentemente.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            </motion.div>
          )}

          {activeTab === 'contracts' && selectedClient && (
            <motion.div
              key="contracts"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveTab('clients')} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <h2 className="text-2xl font-bold">Contratos de {selectedClient.name}</h2>
                  <p className="text-sm text-slate-500">CPF: {selectedClient.cpf || '-'}</p>
                </div>
                <button 
                  onClick={() => setIsContractModalOpen(true)}
                  className="ml-auto btn-primary flex items-center gap-2"
                >
                  <FilePlus size={18} />
                  Novo Contrato
                </button>
              </div>

              <ClientContractsList 
                clientId={selectedClient.id!} 
                onViewContract={(contract) => setSelectedContract(contract)} 
              />

              {selectedContract && (
                <div className="card mt-8">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-lg">{selectedContract.service_type}</h3>
                        {selectedContract.contract_number && (
                          <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-mono">
                            #{selectedContract.contract_number}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">Contratado em {formatDateBR(selectedContract.date)}</p>
                    </div>
                    <div className="text-right flex gap-6">
                      <div>
                        <p className="label">Valor Total</p>
                        <p className="text-2xl font-bold text-primary">{formatCurrency(selectedContract.total_value)}</p>
                      </div>
                      <div>
                        <p className="label">Total Recebido</p>
                        <p className="text-2xl font-bold text-emerald-600">{formatCurrency(selectedContract.total_received || 0)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h4 className="label mb-4">Parcelas e Recebimentos</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {selectedContract.installments?.map(inst => (
                        <div 
                          key={inst.id} 
                          className={`p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                            inst.status === 'paid' ? 'bg-emerald-50 border-emerald-100' : 
                            inst.status === 'late' ? 'bg-rose-50 border-rose-100' : 'bg-white border-slate-100'
                          }`}
                          onClick={() => { setSelectedInstallment(inst); setIsInstallmentModalOpen(true); }}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-bold uppercase text-slate-400">Parcela {inst.number}</span>
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                              inst.status === 'paid' ? 'bg-emerald-200 text-emerald-800' : 
                              inst.status === 'late' ? 'bg-rose-200 text-rose-800' : 'bg-slate-200 text-slate-700'
                            }`}>
                              {inst.status === 'paid' ? 'Pago' : inst.status === 'late' ? 'Atrasado' : 'Pendente'}
                            </span>
                          </div>
                          <p className="text-lg font-bold">{formatCurrency(inst.value)}</p>
                          <p className="text-xs text-slate-500 mt-1">Vencimento: {formatDateBR(inst.due_date)}</p>
                          {inst.payment_date && (
                            <p className="text-[10px] text-emerald-600 font-medium mt-2">Pago em: {formatDateBR(inst.payment_date)}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      {isClientModalOpen && (
        <ClientModal 
          client={selectedClient} 
          onClose={() => setIsClientModalOpen(false)} 
          onSave={handleSaveClient} 
        />
      )}

      {isContractModalOpen && selectedClient && (
        <ContractModal 
          clientId={selectedClient.id!} 
          onClose={() => setIsContractModalOpen(false)} 
          onSave={handleSaveContract} 
        />
      )}

      {isInstallmentModalOpen && selectedInstallment && (
        <InstallmentModal 
          installment={selectedInstallment} 
          onClose={() => setIsInstallmentModalOpen(false)} 
          onSave={handleUpdateInstallment} 
        />
      )}
    </div>
  );
}

// --- SUB-COMPONENTS ---

function ClientContractsList({ clientId, onViewContract }: { clientId: number, onViewContract: (c: Contract) => void }) {
  const [contracts, setContracts] = useState<Contract[]>([]);

  useEffect(() => {
    fetch(`/api/clients/${clientId}/contracts`)
      .then(res => res.json())
      .then(setContracts);
  }, [clientId]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {contracts.map(contract => (
        <div key={contract.id} className="card p-6 hover:border-accent transition-all cursor-pointer group" onClick={() => {
          fetch(`/api/contracts/${contract.id}`)
            .then(res => res.json())
            .then(onViewContract);
        }}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-slate-100 rounded-lg text-slate-500 group-hover:bg-accent group-hover:text-white transition-colors">
              <FileText size={20} />
            </div>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
              contract.status === 'ongoing' ? 'bg-blue-100 text-blue-700' : 
              contract.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
            }`}>
              {contract.status === 'ongoing' ? 'Em andamento' : contract.status === 'completed' ? 'Concluído' : 'Cancelado'}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold text-lg">{contract.service_type}</h4>
            {contract.contract_number && (
              <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                #{contract.contract_number}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 line-clamp-2 mb-4">{contract.description || 'Sem descrição'}</p>
          <div className="flex justify-between items-end pt-4 border-t border-slate-50">
            <div>
              <p className="label">Valor</p>
              <p className="font-bold">{formatCurrency(contract.total_value)}</p>
            </div>
            <ChevronRight size={20} className="text-slate-300 group-hover:text-accent transition-colors" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ClientModal({ client, onClose, onSave }: { client: Client | null, onClose: () => void, onSave: (data: any) => void }) {
  const [formData, setFormData] = useState<Partial<Client>>(client || {
    name: '',
    cpf: '',
    rg: '',
    birth_date: '',
    marital_status: '',
    profession: '',
    phone1: '',
    phone2: '',
    email: '',
    address_zip: '',
    address_street: '',
    address_number: '',
    address_complement: '',
    address_neighborhood: '',
    address_city: '',
    address_uf: '',
    indication_name: '',
    indication_phone: '',
    observations: '',
    status: 'active',
    is_prisoner: false,
    prison_unit: '',
    prison_city_uf: '',
    prison_id: '',
    prison_regime: '',
    prison_observations: ''
  });

  const [tab, setTab] = useState<'personal' | 'address' | 'prison' | 'other'>('personal');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as any;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? (e.target as any).checked : value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-bold">{client ? 'Editar Cliente' : 'Novo Cliente'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
        </div>

        <div className="flex border-b border-slate-100 bg-slate-50/50">
          <button onClick={() => setTab('personal')} className={`px-6 py-3 text-sm font-bold transition-all border-b-2 ${tab === 'personal' ? 'border-accent text-accent' : 'border-transparent text-slate-500'}`}>Dados Pessoais</button>
          <button onClick={() => setTab('address')} className={`px-6 py-3 text-sm font-bold transition-all border-b-2 ${tab === 'address' ? 'border-accent text-accent' : 'border-transparent text-slate-500'}`}>Endereço</button>
          <button onClick={() => setTab('prison')} className={`px-6 py-3 text-sm font-bold transition-all border-b-2 ${tab === 'prison' ? 'border-accent text-accent' : 'border-transparent text-slate-500'}`}>Situação Prisional</button>
          <button onClick={() => setTab('other')} className={`px-6 py-3 text-sm font-bold transition-all border-b-2 ${tab === 'other' ? 'border-accent text-accent' : 'border-transparent text-slate-500'}`}>Outros</button>
        </div>

        <div className="p-8 overflow-y-auto flex-1">
          {tab === 'personal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="label">Nome Completo *</label>
                <input name="name" value={formData.name} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="label">CPF</label>
                <input name="cpf" value={formData.cpf} onChange={handleChange} className="input-field" placeholder="000.000.000-00" />
              </div>
              <div>
                <label className="label">RG</label>
                <input name="rg" value={formData.rg} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Data de Nascimento</label>
                <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Telefone 1 (WhatsApp)</label>
                <input name="phone1" value={formData.phone1} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">E-mail</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="input-field">
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                </select>
              </div>
            </div>
          )}

          {tab === 'address' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="label">CEP</label>
                <input name="address_zip" value={formData.address_zip} onChange={handleChange} className="input-field" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Logradouro</label>
                <input name="address_street" value={formData.address_street} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Número</label>
                <input name="address_number" value={formData.address_number} onChange={handleChange} className="input-field" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Complemento</label>
                <input name="address_complement" value={formData.address_complement} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Bairro</label>
                <input name="address_neighborhood" value={formData.address_neighborhood} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Cidade</label>
                <input name="address_city" value={formData.address_city} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">UF</label>
                <input name="address_uf" value={formData.address_uf} onChange={handleChange} className="input-field" maxLength={2} />
              </div>
            </div>
          )}

          {tab === 'prison' && (
            <div className="space-y-6">
              <label className="flex items-center gap-3 cursor-pointer p-4 bg-slate-50 rounded-xl border border-slate-100">
                <input type="checkbox" name="is_prisoner" checked={formData.is_prisoner} onChange={handleChange} className="w-5 h-5 accent-accent" />
                <span className="font-bold text-slate-700">Este cliente está preso?</span>
              </label>
              
              {formData.is_prisoner && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2">
                  <div>
                    <label className="label">Unidade Prisional</label>
                    <input name="prison_unit" value={formData.prison_unit} onChange={handleChange} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Cidade/UF da Unidade</label>
                    <input name="prison_city_uf" value={formData.prison_city_uf} onChange={handleChange} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Matrícula do Reeducando</label>
                    <input name="prison_id" value={formData.prison_id} onChange={handleChange} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Regime</label>
                    <input name="prison_regime" value={formData.prison_regime} onChange={handleChange} className="input-field" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Observações Prisionais</label>
                    <textarea name="prison_observations" value={formData.prison_observations} onChange={handleChange} className="input-field h-24" />
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'other' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Indicação (Nome)</label>
                <input name="indication_name" value={formData.indication_name} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Indicação (Telefone)</label>
                <input name="indication_phone" value={formData.indication_phone} onChange={handleChange} className="input-field" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Observações Gerais</label>
                <textarea name="observations" value={formData.observations} onChange={handleChange} className="input-field h-32" />
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
          <button onClick={() => onSave(formData)} className="btn-primary flex items-center gap-2">
            <Save size={18} />
            Salvar Cliente
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function ContractModal({ clientId, onClose, onSave }: { clientId: number, onClose: () => void, onSave: (data: any) => void }) {
  const [formData, setFormData] = useState<Partial<Contract>>({
    client_id: clientId,
    contract_number: '',
    date: new Date().toISOString().split('T')[0],
    service_type: '',
    description: '',
    process_number: '',
    court: '',
    responsible: '',
    total_value: 0,
    payment_type: 'cash',
    down_payment: 0,
    installments_count: 1,
    status: 'ongoing',
    observations: ''
  });

  const [installments, setInstallments] = useState<any[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'total_value' || name === 'down_payment' || name === 'installments_count' ? Number(value) : value }));
  };

  const generateInstallments = () => {
    const count = formData.installments_count || 1;
    const total = formData.total_value || 0;
    const down = formData.down_payment || 0;
    const remaining = total - down;
    const instValue = remaining / count;
    
    const newInsts = [];
    
    // Add down payment as installment 0 if exists
    if (down > 0) {
      newInsts.push({
        number: 0,
        value: down,
        due_date: formData.date,
        status: 'paid' // Assuming down payment is paid at contract signing
      });
    }
    
    const startDate = new Date(formData.date!);
    for (let i = 1; i <= count; i++) {
      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + i);
      newInsts.push({
        number: i,
        value: instValue,
        due_date: dueDate.toISOString().split('T')[0],
        status: 'pending'
      });
    }
    
    setInstallments(newInsts);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-bold">Novo Contrato / Serviço</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h4 className="label">Informações do Serviço</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Tipo de Serviço *</label>
                <select name="service_type" value={formData.service_type} onChange={handleChange} className="input-field">
                  <option value="">Selecione...</option>
                  <option value="Execução Penal">Execução Penal</option>
                  <option value="Habeas Corpus">Habeas Corpus</option>
                  <option value="Revisão Criminal">Revisão Criminal</option>
                  <option value="Defesa Prévia">Defesa Prévia</option>
                  <option value="Recurso">Recurso</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="label">Nº do Contrato</label>
                <input name="contract_number" value={formData.contract_number} onChange={handleChange} className="input-field" placeholder="Ex: 2024/001" />
              </div>
              <div>
                <label className="label">Data de Contratação</label>
                <input type="date" name="date" value={formData.date} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Nº do Processo</label>
                <input name="process_number" value={formData.process_number} onChange={handleChange} className="input-field" />
              </div>
              <div className="col-span-2">
                <label className="label">Descrição Detalhada</label>
                <textarea name="description" value={formData.description} onChange={handleChange} className="input-field h-24" />
              </div>
            </div>

            <h4 className="label pt-4">Financeiro</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Valor Total *</label>
                <input type="number" name="total_value" value={formData.total_value} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Forma de Pagamento</label>
                <select name="payment_type" value={formData.payment_type} onChange={handleChange} className="input-field">
                  <option value="cash">À Vista</option>
                  <option value="installments">Parcelado</option>
                </select>
              </div>
              {formData.payment_type === 'installments' && (
                <>
                  <div>
                    <label className="label">Entrada</label>
                    <input type="number" name="down_payment" value={formData.down_payment} onChange={handleChange} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Qtd. Parcelas</label>
                    <input type="number" name="installments_count" value={formData.installments_count} onChange={handleChange} className="input-field" />
                  </div>
                </>
              )}
              <div className="col-span-2">
                <button onClick={generateInstallments} className="w-full btn-secondary flex items-center justify-center gap-2">
                  <CreditCard size={18} />
                  Gerar Plano de Parcelas
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="label">Plano de Parcelas</h4>
            <div className="card max-h-[400px] overflow-y-auto">
              {installments.length > 0 ? (
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 label">Nº</th>
                      <th className="px-4 py-2 label">Vencimento</th>
                      <th className="px-4 py-2 label">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {installments.map((inst, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2 font-medium">{inst.number === 0 ? 'Entrada' : inst.number}</td>
                        <td className="px-4 py-2">
                          <input 
                            type="date" 
                            value={inst.due_date} 
                            onChange={(e) => {
                              const newInsts = [...installments];
                              newInsts[idx].due_date = e.target.value;
                              setInstallments(newInsts);
                            }}
                            className="bg-transparent border-none focus:ring-0 p-0 text-sm"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input 
                            type="number" 
                            value={inst.value} 
                            onChange={(e) => {
                              const newInsts = [...installments];
                              newInsts[idx].value = Number(e.target.value);
                              setInstallments(newInsts);
                            }}
                            className="bg-transparent border-none focus:ring-0 p-0 text-sm w-20"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center text-slate-400 italic">
                  Preencha os dados financeiros e clique em "Gerar Plano" para visualizar as parcelas.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
          <button 
            onClick={() => onSave({ ...formData, installments })} 
            className="btn-primary flex items-center gap-2"
            disabled={installments.length === 0}
          >
            <Save size={18} />
            Salvar Contrato
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function InstallmentModal({ installment, onClose, onSave }: { installment: Installment, onClose: () => void, onSave: (data: any) => void }) {
  const [formData, setFormData] = useState<Partial<Installment>>({
    ...installment,
    payment_date: installment.payment_date || new Date().toISOString().split('T')[0],
    payment_method: installment.payment_method || 'Pix',
    paid_value: installment.paid_value || installment.value,
    status: installment.status === 'paid' ? 'paid' : 'paid' // Default to paid when opening this modal
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: name === 'paid_value' || name === 'value' ? Number(value) : value };
      
      // If status changed to 'paid', auto-fill payment_date and paid_value if not set
      if (name === 'status' && value === 'paid') {
        if (!newData.payment_date) newData.payment_date = new Date().toISOString().split('T')[0];
        if (!newData.paid_value) newData.paid_value = prev.value;
      }
      
      return newData;
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-bold">Baixar Pagamento</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <p className="label">Parcela {installment.number}</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(installment.value)}</p>
            <p className="text-sm text-slate-500">Vencimento: {formatDateBR(installment.due_date)}</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="label">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} className="input-field">
                <option value="pending">Pendente</option>
                <option value="paid">Pago</option>
                <option value="late">Atrasado</option>
                <option value="renegotiated">Renegociado</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
            
            {formData.status === 'paid' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Data de Pagamento</label>
                    <input type="date" name="payment_date" value={formData.payment_date} onChange={handleChange} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Valor Pago</label>
                    <input type="number" name="paid_value" value={formData.paid_value} onChange={handleChange} className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="label">Forma de Recebimento</label>
                  <select name="payment_method" value={formData.payment_method} onChange={handleChange} className="input-field">
                    <option value="Pix">Pix</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Cartão">Cartão</option>
                    <option value="Transferência">Transferência</option>
                    <option value="Boleto">Boleto</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="label">Vencimento (Ajustar)</label>
              <input type="date" name="due_date" value={formData.due_date} onChange={handleChange} className="input-field" />
            </div>

            <div>
              <label className="label">Observações</label>
              <textarea name="observations" value={formData.observations} onChange={handleChange} className="input-field h-20" />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
          <button onClick={() => onSave(formData)} className="btn-primary flex items-center gap-2">
            <CheckCircle2 size={18} />
            Confirmar
          </button>
        </div>
      </motion.div>
    </div>
  );
}
