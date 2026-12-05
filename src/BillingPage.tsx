
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  Wallet,
  CheckCircle,
  Clock3,
} from "lucide-react";

type Bill = {
  id: string;
  patientId: string;
  description: string;
  amount: number;
  date: string;
  status: string;
};

type Patient = {
  id: string;
  name: string;
};

const STORAGE_KEY = "medicare_bills";

const emptyForm = {
  id: "",
  patientId: "",
  description: "",
  amount: "",
  date: "",
  status: "Pending",
};

function formatMoney(amount: number) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export default function BillingPage() {
  const patients: Patient[] = JSON.parse(
    localStorage.getItem("medicare_patients") || "[]"
  );

  const [bills, setBills] = useState<Bill[]>(() =>
    JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  );

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
  }, [bills]);

  function closeForm() {
    setForm(emptyForm);
    setShowForm(false);
  }

  function saveBill() {
    const amount = Number(form.amount);

    if (
      !patients.some(p => p.id === form.patientId) ||
      !form.description.trim() ||
      !form.date ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) return;

    const bill: Bill = {
      ...form,
      id: form.id || crypto.randomUUID(),
      description: form.description.trim(),
      amount: Math.round(amount * 100) / 100,
    };

    setBills(current =>
      form.id
        ? current.map(b => b.id === form.id ? bill : b)
        : [bill, ...current]
    );

    closeForm();
  }

  function deleteBill(id: string) {
    if (!window.confirm("Delete this bill?")) return;

    setBills(current =>
      current.filter(b => b.id !== id)
    );

    if (form.id === id) closeForm();
  }

  function markAsPaid(id: string) {
    setBills(current =>
      current.map(b =>
        b.id === id ? { ...b, status: "Paid" } : b
      )
    );

    if (form.id === id) {
      setForm(current => ({ ...current, status: "Paid" }));
    }
  }

  function getPatientName(id: string) {
    return patients.find(p => p.id === id)?.name
      ?? "Removed patient";
  }

  const filtered = bills.filter(b =>
    `${getPatientName(b.patientId)} ${b.description} ${b.status}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  const totalBilled = bills.reduce(
    (sum, b) => sum + b.amount, 0
  );

  const paidRevenue = bills
    .filter(b => b.status === "Paid")
    .reduce((sum, b) => sum + b.amount, 0);

  const pendingPayments = bills
    .filter(b => b.status === "Pending")
    .reduce((sum, b) => sum + b.amount, 0);

  const summary = [
    {
      title: "Total Billed",
      value: totalBilled,
      icon: Wallet,
      color: "blue",
    },
    {
      title: "Paid Revenue",
      value: paidRevenue,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Pending Payments",
      value: pendingPayments,
      icon: Clock3,
      color: "orange",
    },
  ];

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Billing</h1>
          <p>Manage patient invoices and payments.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setForm(emptyForm);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Create Bill
        </button>
      </div>

      <div className="patient-summary-grid">
        {summary.map(item => {
          const Icon = item.icon;

          return (
            <div
              className="patient-summary-card"
              key={item.title}
            >
              <div className={`summary-icon ${item.color}`}>
                <Icon size={21} />
              </div>

              <div>
                <span>{item.title}</span>
                <strong>{formatMoney(item.value)}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <form
          className="card simple-form"
          onSubmit={e => {
            e.preventDefault();
            saveBill();
          }}
        >
          <h3>{form.id ? "Edit Bill" : "Create Bill"}</h3>

          <div className="simple-form-fields">
            <label>
              Patient
              <select
                required
                value={form.patientId}
                onChange={e =>
                  setForm({ ...form, patientId: e.target.value })
                }
              >
                <option value="">Select patient</option>

                {form.patientId &&
                  !patients.some(p => p.id === form.patientId) && (
                    <option value={form.patientId} disabled>
                      Removed patient — select another
                    </option>
                  )}

                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Description
              <input
                required
                placeholder="Consultation, laboratory tests..."
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>

            <label>
              Amount ($)
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={e =>
                  setForm({ ...form, amount: e.target.value })
                }
              />
            </label>

            <label>
              Date
              <input
                required
                type="date"
                value={form.date}
                onChange={e =>
                  setForm({ ...form, date: e.target.value })
                }
              />
            </label>

            <label>
              Payment Status
              <select
                value={form.status}
                onChange={e =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option>Pending</option>
                <option>Paid</option>
              </select>
            </label>
          </div>

          {patients.length === 0 && (
            <p className="form-error">
              Register a patient before creating a bill.
            </p>
          )}

          <div className="simple-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={closeForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={!patients.some(p => p.id === form.patientId)}
            >
              Save Bill
            </button>
          </div>
        </form>
      )}

      <section className="card">
        <div className="patients-toolbar">
          <div>
            <h3>All Bills</h3>
            <p>{filtered.length} records found</p>
          </div>

          <div className="patients-search">
            <Search size={17} />
            <input
              placeholder="Search bills..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(bill => (
                <tr key={bill.id}>
                  <td>{getPatientName(bill.patientId)}</td>
                  <td>{bill.description}</td>
                  <td>
                    <strong>{formatMoney(bill.amount)}</strong>
                  </td>
                  <td>{bill.date}</td>

                  <td>
                    <span
                      className={`status ${
                        bill.status === "Paid"
                          ? "status-confirmed"
                          : "status-pending"
                      }`}
                    >
                      {bill.status}
                    </span>
                  </td>

                  <td>
                    <div className="patient-actions">
                      {bill.status === "Pending" && (
                        <button
                          className="bill-paid-button"
                          title="Mark as paid"
                          aria-label="Mark as paid"
                          onClick={() => markAsPaid(bill.id)}
                        >
                          <Check size={17} />
                        </button>
                      )}

                      <button
                        className="patient-edit-button"
                        title="Edit bill"
                        aria-label="Edit bill"
                        onClick={() => {
                          setForm({
                            ...bill,
                            amount: String(bill.amount),
                          });
                          setShowForm(true);
                        }}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="patient-delete-button"
                        title="Delete bill"
                        aria-label="Delete bill"
                        onClick={() => deleteBill(bill.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center" }}>
                    No bills found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
