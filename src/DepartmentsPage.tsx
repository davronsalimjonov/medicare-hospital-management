
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Building2,
  CheckCircle,
  CirclePause,
} from "lucide-react";

type Department = {
  id: string;
  name: string;
  description: string;
  status: string;
};

const STORAGE_KEY = "medicare_departments";

const initialDepartments: Department[] = [
  {
    id: "DEP-001",
    name: "Cardiology",
    description: "Heart and cardiovascular care",
    status: "Active",
  },
  {
    id: "DEP-002",
    name: "Neurology",
    description: "Brain and nervous system care",
    status: "Active",
  },
  {
    id: "DEP-003",
    name: "Orthopedics",
    description: "Bone and joint treatment",
    status: "Active",
  },
  {
    id: "DEP-004",
    name: "Pediatrics",
    description: "Healthcare for children",
    status: "Inactive",
  },
];

const emptyForm = {
  id: "",
  name: "",
  description: "",
  status: "Active",
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialDepartments;
  });

  const [form, setForm] = useState<Department>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(departments)
    );
  }, [departments]);

  function closeForm() {
    setForm(emptyForm);
    setShowForm(false);
  }

  function saveDepartment() {
    if (!form.name.trim()) return;

    const department = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      id: form.id || crypto.randomUUID(),
    };

    setDepartments(current =>
      form.id
        ? current.map(d => d.id === form.id ? department : d)
        : [department, ...current]
    );

    closeForm();
  }

  function deleteDepartment(id: string) {
    if (!window.confirm("Delete this department?")) return;

    setDepartments(current =>
      current.filter(d => d.id !== id)
    );

    if (form.id === id) closeForm();
  }

  const filtered = departments.filter(d =>
    `${d.name} ${d.description}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  const summary = [
    {
      title: "Total Departments",
      value: departments.length,
      icon: Building2,
      color: "blue",
    },
    {
      title: "Active Departments",
      value: departments.filter(d => d.status === "Active").length,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Inactive Departments",
      value: departments.filter(d => d.status === "Inactive").length,
      icon: CirclePause,
      color: "purple",
    },
  ];

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Departments</h1>
          <p>Manage hospital departments and their information.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setForm(emptyForm);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Department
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
                <strong>{item.value}</strong>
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
            saveDepartment();
          }}
        >
          <h3>
            {form.id ? "Edit Department" : "Add Department"}
          </h3>

          <div className="simple-form-fields">
            <label>
              Department Name
              <input
                required
                value={form.name}
                placeholder="Department name"
                onChange={e =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <label>
              Description
              <input
                required
                value={form.description}
                placeholder="Short description"
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={e =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </label>
          </div>

          <div className="simple-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={closeForm}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button">
              Save Department
            </button>
          </div>
        </form>
      )}

      <section className="card">
        <div className="patients-toolbar">
          <div>
            <h3>All Departments</h3>
            <p>{filtered.length} records found</p>
          </div>

          <div className="patients-search">
            <Search size={17} />
            <input
              placeholder="Search departments..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(department => (
                <tr key={department.id}>
                  <td>
                    <div className="table-person">
                      <div className="avatar avatar-blue">
                        <Building2 size={17} />
                      </div>
                      <strong>{department.name}</strong>
                    </div>
                  </td>

                  <td>{department.description}</td>

                  <td>
                    <span
                      className={`status ${
                        department.status === "Active"
                          ? "status-confirmed"
                          : "status-pending"
                      }`}
                    >
                      {department.status}
                    </span>
                  </td>

                  <td>
                    <div className="patient-actions">
                      <button
                        className="patient-edit-button"
                        title="Edit department"
                        aria-label="Edit department"
                        onClick={() => {
                          setForm(department);
                          setShowForm(true);
                        }}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="patient-delete-button"
                        title="Delete department"
                        aria-label="Delete department"
                        onClick={() =>
                          deleteDepartment(department.id)
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    No departments found.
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
