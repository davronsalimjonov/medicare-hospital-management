
import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

type Doctor = {
  id: string;
  name: string;
  specialization: string;
  status: string;
};

const initialDoctors: Doctor[] = [
  {
    id: "DR-001",
    name: "Dr. James Wilson",
    specialization: "Cardiology",
    status: "Available",
  },
  {
    id: "DR-002",
    name: "Dr. Sarah Chen",
    specialization: "Neurology",
    status: "Busy",
  },
  {
    id: "DR-003",
    name: "Dr. Michael Brown",
    specialization: "Orthopedics",
    status: "Available",
  },
  {
    id: "DR-004",
    name: "Dr. Emily Davis",
    specialization: "Pediatrics",
    status: "Off Duty",
  },
];

const STORAGE_KEY = "medicare_doctors";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialDoctors;
  });

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [specialization, setSpecialization] = useState("Cardiology");
  const [status, setStatus] = useState("Available");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(doctors));
  }, [doctors]);

  function resetForm() {
    setName("");
    setSpecialization("Cardiology");
    setStatus("Available");
    setEditingId(null);
    setShowForm(false);
  }

  function saveDoctor() {
    if (!name.trim()) return;

    const doctor: Doctor = {
      id: editingId ?? crypto.randomUUID(),
      name: name.trim(),
      specialization,
      status,
    };

    setDoctors((current) =>
      editingId
        ? current.map((item) =>
            item.id === editingId ? doctor : item
          )
        : [doctor, ...current]
    );

    resetForm();
  }

  function editDoctor(doctor: Doctor) {
    setEditingId(doctor.id);
    setName(doctor.name);
    setSpecialization(doctor.specialization);
    setStatus(doctor.status);
    setShowForm(true);
  }

  function deleteDoctor(id: string) {
    if (!window.confirm("Delete this doctor?")) return;

    setDoctors((current) =>
      current.filter((doctor) => doctor.id !== id)
    );

    if (editingId === id) resetForm();
  }

  const filteredDoctors = doctors.filter((doctor) =>
    `${doctor.name} ${doctor.specialization}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Doctors</h1>
          <p>Manage hospital doctors and their availability.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Doctor
        </button>
      </div>

      <div className="patient-summary-grid">
        <div className="patient-summary-card">
          <div>
            <span>Total Doctors</span>
            <strong>{doctors.length}</strong>
          </div>
        </div>

        <div className="patient-summary-card">
          <div>
            <span>Available</span>
            <strong>
              {doctors.filter(d => d.status === "Available").length}
            </strong>
          </div>
        </div>

        <div className="patient-summary-card">
          <div>
            <span>Busy</span>
            <strong>
              {doctors.filter(d => d.status === "Busy").length}
            </strong>
          </div>
        </div>
      </div>

      {showForm && (
        <form
          className="card simple-form"
          onSubmit={(event) => {
            event.preventDefault();
            saveDoctor();
          }}
        >
          <h3>{editingId ? "Edit Doctor" : "Add Doctor"}</h3>

          <div className="simple-form-fields">
            <label>
              Full Name
              <input
                placeholder="Doctor's name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

            <label>
              Specialization
              <select
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
              >
                <option>Cardiology</option>
                <option>Neurology</option>
                <option>Orthopedics</option>
                <option>Pediatrics</option>
                <option>General Medicine</option>
                <option>Dentistry</option>
              </select>
            </label>

            <label>
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option>Available</option>
                <option>Busy</option>
                <option>Off Duty</option>
              </select>
            </label>
          </div>

          <div className="simple-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button">
              Save Doctor
            </button>
          </div>
        </form>
      )}

      <section className="card">
        <div className="patients-toolbar">
          <div>
            <h3>All Doctors</h3>
            <p>{filteredDoctors.length} records found</p>
          </div>

          <div className="patients-search">
            <Search size={17} />
            <input
              placeholder="Search doctors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredDoctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td>{doctor.name}</td>
                  <td>{doctor.specialization}</td>
                  <td>
                    <span
                      className={`status ${
                        doctor.status === "Available"
                          ? "status-confirmed"
                          : doctor.status === "Busy"
                            ? "status-in-progress"
                            : "status-pending"
                      }`}
                    >
                      {doctor.status}
                    </span>
                  </td>

                  <td>
                    <div className="patient-actions">
                      <button
                        className="patient-edit-button"
                        title="Edit doctor"
                        aria-label="Edit doctor"
                        onClick={() => editDoctor(doctor)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="patient-delete-button"
                        title="Delete doctor"
                        aria-label="Delete doctor"
                        onClick={() => deleteDoctor(doctor.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredDoctors.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    No doctors found.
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
