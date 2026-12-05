import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

type Appointment = {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: string;
};

type Person = {
  id: string;
  name: string;
};

const STORAGE_KEY = "medicare_appointments";

const emptyForm = {
  patientId: "",
  doctorId: "",
  date: "",
  time: "",
  status: "Scheduled",
};

export default function AppointmentsPage({
  onCountChange,
}: {
  onCountChange: (count: number) => void;
}) {
  const patients: Person[] = JSON.parse(
    localStorage.getItem("medicare_patients") || "[]",
  );

  const doctors: Person[] = JSON.parse(
    localStorage.getItem("medicare_doctors") || "[]",
  );

  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"),
  );

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));

    onCountChange(appointments.filter((a) => a.status === "Scheduled").length);
  }, [appointments, onCountChange]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function saveAppointment() {
    if (!form.patientId || !form.doctorId || !form.date || !form.time) {
      return;
    }

    const appointment: Appointment = {
      ...form,
      id: editingId ?? crypto.randomUUID(),
    };

    setAppointments((current) =>
      editingId
        ? current.map((item) => (item.id === editingId ? appointment : item))
        : [appointment, ...current],
    );

    resetForm();
  }

  function editAppointment(appointment: Appointment) {
    setForm({
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
    });

    setEditingId(appointment.id);
    setShowForm(true);
  }

  function deleteAppointment(id: string) {
    if (!window.confirm("Delete this appointment?")) return;

    setAppointments((current) => current.filter((item) => item.id !== id));

    if (editingId === id) resetForm();
  }

  function getPatientName(id: string) {
    return patients.find((p) => p.id === id)?.name ?? "Removed patient";
  }

  function getDoctorName(id: string) {
    return doctors.find((d) => d.id === id)?.name ?? "Removed doctor";
  }

  const filtered = appointments.filter((item) =>
    `${getPatientName(item.patientId)} ${getDoctorName(item.doctorId)} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Appointments</h1>
          <p>Schedule and manage patient appointments.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          New Appointment
        </button>
      </div>

      <div className="patient-summary-grid">
        {[
          {
            title: "Total Appointments",
            value: appointments.length,
          },
          {
            title: "Scheduled",
            value: appointments.filter((a) => a.status === "Scheduled").length,
          },
          {
            title: "Completed",
            value: appointments.filter((a) => a.status === "Completed").length,
          },
        ].map((item) => (
          <div className="patient-summary-card" key={item.title}>
            <div>
              <span>{item.title}</span>
              <strong>{item.value}</strong>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <form
          className="card simple-form"
          onSubmit={(e) => {
            e.preventDefault();
            saveAppointment();
          }}
        >
          <h3>{editingId ? "Edit Appointment" : "New Appointment"}</h3>

          <div className="simple-form-fields">
            <label>
              Patient
              <select
                required
                value={form.patientId}
                onChange={(e) =>
                  setForm({ ...form, patientId: e.target.value })
                }
              >
                <option value="">Select patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Doctor
              <select
                required
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              >
                <option value="">Select doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Date
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </label>

            <label>
              Time
              <input
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>Scheduled</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </label>
          </div>

          {(patients.length === 0 || doctors.length === 0) && (
            <p className="form-error">
              Register at least one patient and one doctor first.
            </p>
          )}

          <div className="simple-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button">
              Save Appointment
            </button>
          </div>
        </form>
      )}

      <section className="card">
        <div className="patients-toolbar">
          <div>
            <h3>All Appointments</h3>
            <p>{filtered.length} records found</p>
          </div>

          <div className="patients-search">
            <Search size={17} />
            <input
              placeholder="Search appointments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>{getPatientName(item.patientId)}</td>
                  <td>{getDoctorName(item.doctorId)}</td>
                  <td>{item.date}</td>
                  <td>{item.time}</td>
                  <td>
                    <span
                      className={`status ${
                        item.status === "Completed"
                          ? "status-confirmed"
                          : item.status === "Scheduled"
                            ? "status-in-progress"
                            : "status-cancelled"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="patient-actions">
                      <button
                        className="patient-edit-button"
                        title="Edit appointment"
                        aria-label="Edit appointment"
                        onClick={() => editAppointment(item)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="patient-delete-button"
                        title="Delete appointment"
                        aria-label="Delete appointment"
                        onClick={() => deleteAppointment(item.id)}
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
                    No appointments found.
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
