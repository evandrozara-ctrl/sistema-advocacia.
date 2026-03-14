export interface Client {
  id?: number;
  name: string;
  cpf: string;
  rg: string;
  birth_date: string;
  marital_status: string;
  profession: string;
  phone1: string;
  phone2: string;
  email: string;
  address_zip: string;
  address_street: string;
  address_number: string;
  address_complement: string;
  address_neighborhood: string;
  address_city: string;
  address_uf: string;
  indication_name: string;
  indication_phone: string;
  observations: string;
  created_at?: string;
  status: 'active' | 'inactive';
  is_prisoner: boolean;
  prison_unit: string;
  prison_city_uf: string;
  prison_id: string;
  prison_regime: string;
  prison_observations: string;
}

export interface Contract {
  id?: number;
  client_id: number;
  contract_number: string;
  date: string;
  service_type: string;
  description: string;
  process_number: string;
  court: string;
  responsible: string;
  total_value: number;
  payment_type: 'cash' | 'installments';
  down_payment: number;
  installments_count: number;
  status: 'ongoing' | 'completed' | 'cancelled';
  observations: string;
  installments?: Installment[];
  total_received?: number;
}

export interface Installment {
  id?: number;
  contract_id?: number;
  number: number;
  value: number;
  due_date: string;
  payment_date?: string;
  payment_method?: string;
  status: 'pending' | 'paid' | 'late' | 'renegotiated' | 'cancelled';
  paid_value: number;
  observations?: string;
  client_name?: string;
  service_type?: string;
  phone1?: string;
  days_late?: number;
  total_value?: number;
  installments_count?: number;
}

export interface DashboardStats {
  activeClients: number;
  ongoingContracts: number;
  dueToday: { count: number; total: number };
  late: { count: number; total: number };
  receivedMonth: number;
}
