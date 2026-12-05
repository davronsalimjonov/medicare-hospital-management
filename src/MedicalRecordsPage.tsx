
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ClipboardList,
  Users,
} from "lucide-react";

type MedicalRecord = {
  id: string;
  patientId: string;
  diagnosis: string;
  treatment: string;
  date: string;
};

type Patient = {
  id: string;
  name: string;
};

const STORAGE_KEY = "medicare_medical_records";

const emptyForm: MedicalRecord = {
  id: "",
  patientId: "",
  diagnosis: "",
  treatment: "",
  date: "",
};

export default function MedicalRecordsPage() {
  const patients: Patient[] = JSON.parse(
    localStorage.getItem("medicare_patients") || "[]"
  );

  const [records, setRecords] = useState<MedicalRecord[]>(() =>
    JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
  );

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  function closeForm() {
    setForm(emptyForm);
    setShowForm(false);
  }

  function saveRecord() {
    if (
      !patients.some(p => p.id === form.patientId) ||
      !form.diagnosis.trim() ||
      !form.treatment.trim() ||
      !form.date
    ) return;

    const record: MedicalRecord = {
      ...form,
      diagnosis: form.diagnosis.trim(),
      treatment: form.treatment.trim(),
      id: form.id || crypto.randomUUID(),
    };

    setRecords(current =>
      form.id
        ? current.map(r => r.id === form.id ? record : r)
        : [record, ...current]
    );

    closeForm();
  }

  function deleteRecord(id: string) {
    if (!window.confirm("Delete this medical record?")) return;

    setRecords(current =>
      current.filter(record => record.id !== id)
    );

    if (form.id === id) closeForm();
  }

  function getPatientName(id: string) {
    return patients.find(p => p.id === id)?.name
      ?? "Removed patient";
  }

  const filtered = records.filter(record =>
    `${getPatientName(record.patientId)} ${record.diagnosis} ${record.treatment}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  const patientCount = new Set(
    records
      .filter(r => patients.some(p => p.id === r.patientId))
      .map(r => r.patientId)
  ).size;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Medical Records</h1>
          <p>Manage patient diagnoses and treatment history.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setForm(emptyForm);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Record
        </button>
      </div>

      <div className="patient-summary-grid">
        <div className="patient-summary-card">
          <div className="summary-icon blue">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Records</span>
            <strong>{records.length}</strong>
          </div>
        </div>

        <div className="patient-summary-card">
          <div className="summary-icon green">
            <Users size={21} />
          </div>
          <div>
            <span>Patients with Records</span>
            <strong>{patientCount}</strong>
          </div>
        </div>
      </div>

      {showForm && (
        <form
          className="card simple-form"
          onSubmit={e => {
            e.preventDefault();
            saveRecord();
          }}
        >
          <h3>
            {form.id ? "Edit Medical Record" : "Add Medical Record"}
          </h3>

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
              Diagnosis
              <input
                required
                placeholder="Enter diagnosis"
                value={form.diagnosis}
                onChange={e =>
                  setForm({ ...form, diagnosis: e.target.value })
                }
              />
            </label>

            <label>
              Treatment
              <input
                required
                placeholder="Enter treatment"
                value={form.treatment}
                onChange={e =>
                  setForm({ ...form, treatment: e.target.value })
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
          </div>

          {patients.length === 0 && (
            <p className="form-error">
              Register a patient before adding a medical record.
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
              disabled={
                !patients.some(p => p.id === form.patientId) ||
                !form.diagnosis.trim() ||
                !form.treatment.trim() ||
                !form.date
              }
            >
              Save Record
            </button>
          </div>
        </form>
      )}

      <section className="card">
        <div className="patients-toolbar">
          <div>
            <h3>All Medical Records</h3>
            <p>{filtered.length} records found</p>
          </div>

          <div className="patients-search">
            <Search size={17} />
            <input
              placeholder="Search records..."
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
                <th>Diagnosis</th>
                <th>Treatment</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(record => (
                <tr key={record.id}>
                  <td>{getPatientName(record.patientId)}</td>
                  <td>{record.diagnosis}</td>
                  <td>{record.treatment}</td>
                  <td>{record.date}</td>

                  <td>
                    <div className="patient-actions">
                      <button
                        className="patient-edit-button"
                        title="Edit record"
                        aria-label="Edit record"
                        onClick={() => {
                          setForm(record);
                          setShowForm(true);
                        }}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="patient-delete-button"
                        title="Delete record"
                        aria-label="Delete record"
                        onClick={() => deleteRecord(record.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    No medical records found.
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
