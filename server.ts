import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("advocacia.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'standard'
  );

  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cpf TEXT UNIQUE,
    rg TEXT,
    birth_date TEXT,
    marital_status TEXT,
    profession TEXT,
    phone1 TEXT,
    phone2 TEXT,
    email TEXT,
    address_zip TEXT,
    address_street TEXT,
    address_number TEXT,
    address_complement TEXT,
    address_neighborhood TEXT,
    address_city TEXT,
    address_uf TEXT,
    indication_name TEXT,
    indication_phone TEXT,
    observations TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'active',
    is_prisoner INTEGER DEFAULT 0,
    prison_unit TEXT,
    prison_city_uf TEXT,
    prison_id TEXT,
    prison_regime TEXT,
    prison_observations TEXT
  );

  CREATE TABLE IF NOT EXISTS contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER NOT NULL,
    contract_number TEXT,
    date TEXT NOT NULL,
    service_type TEXT NOT NULL,
    description TEXT,
    process_number TEXT,
    court TEXT,
    responsible TEXT,
    total_value REAL NOT NULL,
    payment_type TEXT NOT NULL,
    down_payment REAL DEFAULT 0,
    installments_count INTEGER DEFAULT 1,
    status TEXT DEFAULT 'ongoing',
    observations TEXT,
    FOREIGN KEY (client_id) REFERENCES clients(id)
  );

  CREATE TABLE IF NOT EXISTS installments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contract_id INTEGER NOT NULL,
    number INTEGER NOT NULL,
    value REAL NOT NULL,
    due_date TEXT NOT NULL,
    payment_date TEXT,
    payment_method TEXT,
    status TEXT DEFAULT 'pending',
    paid_value REAL DEFAULT 0,
    observations TEXT,
    FOREIGN KEY (contract_id) REFERENCES contracts(id)
  );
`);

// Seed admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE email = ?").get("admin@carletto.adv.br");
if (!adminExists) {
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run(
    "Administrador",
    "admin@carletto.adv.br",
    "admin123",
    "admin"
  );
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- API ROUTES ---

  // Dashboard Stats
  app.get("/api/stats", (req, res) => {
    const activeClients = db.prepare("SELECT COUNT(*) as count FROM clients WHERE status = 'active'").get().count;
    const ongoingContracts = db.prepare("SELECT COUNT(*) as count FROM contracts WHERE status = 'ongoing'").get().count;
    
    const today = new Date().toISOString().split('T')[0];
    const dueToday = db.prepare("SELECT COUNT(*) as count, SUM(value) as total FROM installments WHERE due_date = ? AND status = 'pending'").get(today);
    const late = db.prepare("SELECT COUNT(*) as count, SUM(value) as total FROM installments WHERE due_date < ? AND status != 'paid'").get(today);
    
    const receivedMonth = db.prepare(`
      SELECT SUM(paid_value) as total 
      FROM installments 
      WHERE payment_date >= date('now', 'start of month')
    `).get().total || 0;

    res.json({
      activeClients,
      ongoingContracts,
      dueToday: { count: dueToday.count, total: dueToday.total || 0 },
      late: { count: late.count, total: late.total || 0 },
      receivedMonth
    });
  });

  // Clients CRUD
  app.get("/api/clients", (req, res) => {
    const clients = db.prepare("SELECT * FROM clients ORDER BY name ASC").all();
    res.json(clients);
  });

  app.post("/api/clients", (req, res) => {
    const { name, cpf, rg, birth_date, marital_status, profession, phone1, phone2, email, address_zip, address_street, address_number, address_complement, address_neighborhood, address_city, address_uf, indication_name, indication_phone, observations, is_prisoner, prison_unit, prison_city_uf, prison_id, prison_regime, prison_observations } = req.body;
    const result = db.prepare(`
      INSERT INTO clients (name, cpf, rg, birth_date, marital_status, profession, phone1, phone2, email, address_zip, address_street, address_number, address_complement, address_neighborhood, address_city, address_uf, indication_name, indication_phone, observations, is_prisoner, prison_unit, prison_city_uf, prison_id, prison_regime, prison_observations)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, cpf, rg, birth_date, marital_status, profession, phone1, phone2, email, address_zip, address_street, address_number, address_complement, address_neighborhood, address_city, address_uf, indication_name, indication_phone, observations, is_prisoner ? 1 : 0, prison_unit, prison_city_uf, prison_id, prison_regime, prison_observations);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/clients/:id", (req, res) => {
    const { id } = req.params;
    const { name, cpf, rg, birth_date, marital_status, profession, phone1, phone2, email, address_zip, address_street, address_number, address_complement, address_neighborhood, address_city, address_uf, indication_name, indication_phone, observations, is_prisoner, prison_unit, prison_city_uf, prison_id, prison_regime, prison_observations, status } = req.body;
    db.prepare(`
      UPDATE clients SET 
        name=?, cpf=?, rg=?, birth_date=?, marital_status=?, profession=?, phone1=?, phone2=?, email=?, address_zip=?, address_street=?, address_number=?, address_complement=?, address_neighborhood=?, address_city=?, address_uf=?, indication_name=?, indication_phone=?, observations=?, is_prisoner=?, prison_unit=?, prison_city_uf=?, prison_id=?, prison_regime=?, prison_observations=?, status=?
      WHERE id=?
    `).run(name, cpf, rg, birth_date, marital_status, profession, phone1, phone2, email, address_zip, address_street, address_number, address_complement, address_neighborhood, address_city, address_uf, indication_name, indication_phone, observations, is_prisoner ? 1 : 0, prison_unit, prison_city_uf, prison_id, prison_regime, prison_observations, status, id);
    res.json({ success: true });
  });

  app.delete("/api/clients/:id", (req, res) => {
    const { id } = req.params;
    // Check if has contracts
    const contracts = db.prepare("SELECT COUNT(*) as count FROM contracts WHERE client_id = ?").get(id);
    if (contracts.count > 0) {
      return res.status(400).json({ error: "Não é possível excluir um cliente que possui contratos. Tente inativá-lo." });
    }
    db.prepare("DELETE FROM clients WHERE id = ?").run(id);
    res.json({ success: true });
  });

  // Contracts CRUD
  app.get("/api/clients/:clientId/contracts", (req, res) => {
    const contracts = db.prepare("SELECT * FROM contracts WHERE client_id = ?").all(req.params.clientId);
    res.json(contracts);
  });

  app.post("/api/contracts", (req, res) => {
    const { client_id, contract_number, date, service_type, description, process_number, court, responsible, total_value, payment_type, down_payment, installments_count, observations, installments } = req.body;
    
    const transaction = db.transaction(() => {
      const result = db.prepare(`
        INSERT INTO contracts (client_id, contract_number, date, service_type, description, process_number, court, responsible, total_value, payment_type, down_payment, installments_count, observations)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(client_id, contract_number, date, service_type, description, process_number, court, responsible, total_value, payment_type, down_payment, installments_count, observations);
      
      const contractId = result.lastInsertRowid;
      
      const insertInstallment = db.prepare(`
        INSERT INTO installments (contract_id, number, value, due_date, status)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      for (const inst of installments) {
        insertInstallment.run(contractId, inst.number, inst.value, inst.due_date, inst.status || 'pending');
      }
      
      return contractId;
    });
    
    const contractId = transaction();
    res.json({ id: contractId });
  });

  app.get("/api/contracts/:id", (req, res) => {
    const contract = db.prepare("SELECT * FROM contracts WHERE id = ?").get(req.params.id);
    const installments = db.prepare("SELECT * FROM installments WHERE contract_id = ? ORDER BY number ASC").all(req.params.id);
    const total_received = installments.reduce((sum: number, inst: any) => sum + (inst.paid_value || 0), 0);
    res.json({ ...contract, installments, total_received });
  });

  // Installments
  app.put("/api/installments/:id", (req, res) => {
    const { id } = req.params;
    const { status, payment_date, payment_method, paid_value, observations, due_date, value } = req.body;
    
    const transaction = db.transaction(() => {
      db.prepare(`
        UPDATE installments SET 
          status=?, payment_date=?, payment_method=?, paid_value=?, observations=?, due_date=?, value=?
        WHERE id=?
      `).run(status, payment_date, payment_method, paid_value, observations, due_date, value, id);

      // Get contract_id for this installment
      const installment = db.prepare("SELECT contract_id FROM installments WHERE id = ?").get(id);
      if (installment) {
        // Recalculate total_value for the contract based on all its installments
        const totals = db.prepare("SELECT SUM(value) as total FROM installments WHERE contract_id = ?").get(installment.contract_id);
        db.prepare("UPDATE contracts SET total_value = ? WHERE id = ?").run(totals.total || 0, installment.contract_id);
      }
    });

    transaction();
    
    res.json({ success: true });
  });

  // Payments & Alerts
  app.get("/api/payments", (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    
    const dueToday = db.prepare(`
      SELECT i.*, c.name as client_name, ct.service_type, c.phone1, ct.total_value, ct.installments_count
      FROM installments i
      JOIN contracts ct ON i.contract_id = ct.id
      JOIN clients c ON ct.client_id = c.id
      WHERE i.due_date = ? AND i.status = 'pending'
    `).all(today);
    
    const late = db.prepare(`
      SELECT i.*, c.name as client_name, ct.service_type, c.phone1, ct.total_value, ct.installments_count,
             (julianday('now') - julianday(i.due_date)) as days_late
      FROM installments i
      JOIN contracts ct ON i.contract_id = ct.id
      JOIN clients c ON ct.client_id = c.id
      WHERE i.due_date < ? AND i.status != 'paid' AND i.status != 'cancelled'
      ORDER BY i.due_date ASC
    `).all(today);

    const recentlyPaid = db.prepare(`
      SELECT i.*, c.name as client_name, ct.service_type, c.phone1, ct.total_value, ct.installments_count
      FROM installments i
      JOIN contracts ct ON i.contract_id = ct.id
      JOIN clients c ON ct.client_id = c.id
      WHERE i.status = 'paid'
      ORDER BY i.payment_date DESC
      LIMIT 50
    `).all();
    
    res.json({ dueToday, late, recentlyPaid });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://localhost:3000");
  });
}

startServer();
