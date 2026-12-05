import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import PatientsPage from "./PatientsPage";
import DoctorsPage from "./DoctorsPage";
import AppointmentsPage from "./AppointmentsPage";
import DepartmentsPage from "./DepartmentsPage";
import MedicalRecordsPage from "./MedicalRecordsPage";
import BillingPage from "./BillingPage";
import SettingsPage, { getInitials } from "./SettingsPage";
import type { Profile } from "./SettingsPage";
import { getDashboardData, formatMoney, getToday } from "./dashboardData";

import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Stethoscope,
  Users,
  Wallet,
  Bell,
  HeartPulse,
  ArrowUpRight,
  CircleAlert,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import "./App.css";

const patients = [
  {
    name: "Emma Johnson",
    id: "PT-2045",
    date: "Dec 05, 2026",
    gender: "Female",
    age: 28,
    initials: "EJ",
    color: "pink",
  },
  {
    name: "William Smith",
    id: "PT-2046",
    date: "Dec 05, 2026",
    gender: "Male",
    age: 45,
    initials: "WS",
    color: "blue",
  },
  {
    name: "Ava Martinez",
    id: "PT-2047",
    date: "Dec 04, 2026",
    gender: "Female",
    age: 32,
    initials: "AM",
    color: "purple",
  },
];

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Appointments", icon: CalendarDays },
  { label: "Patients", icon: Users },
  { label: "Doctors", icon: Stethoscope },
  { label: "Departments", icon: ClipboardList },
  { label: "Medical Records", icon: HeartPulse },
  { label: "Billing", icon: Wallet },
];

type Patient = {
  name: string;
  id: string;
  date: string;
  gender: string;
  age: number;
  initials: string;
  color: string;
};

const PATIENT_STORAGE_KEY = "medicare_patients";

function loadPatients(): Patient[] {
  try {
    const stored = localStorage.getItem(PATIENT_STORAGE_KEY);

    if (stored === null) {
      return patients;
    }

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed) ? parsed : patients;
  } catch {
    return patients;
  }
}

function savePatients(patients: Patient[]) {
  localStorage.setItem(PATIENT_STORAGE_KEY, JSON.stringify(patients));
}

function Sidebar({
  currentPage,
  onNavigate,
  appointmentCount,
  profile,
}: {
  currentPage: string;
  onNavigate: (page: string) => void;
  appointmentCount: number;
  profile: Profile;
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <HeartPulse size={24} />
        </div>
        <div>
          <h2>MediCare</h2>
          <span>Hospital Management</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">MENU</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  currentPage === item.label ? "active" : ""
                }`}
                onClick={() => onNavigate(item.label)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>

                {item.label === "Appointments" && appointmentCount > 0 && (
                  <span className="nav-count">{appointmentCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">GENERAL</p>

        <nav className="navigation">
          <button
            className={`nav-item ${currentPage === "Settings" ? "active" : ""}`}
            onClick={() => onNavigate("Settings")}
          >
            <Settings size={19} strokeWidth={1.8} />
            <span>Settings</span>
          </button>
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="support-card">
          <div className="support-icon">
            <CircleAlert size={19} />
          </div>
          <h4>Need help?</h4>
          <p>Contact our support team for assistance.</p>
          <button className="support-button">Contact Support</button>
        </div>

        <div className="sidebar-user">
          <div className="avatar avatar-blue">{getInitials(profile.name)}</div>

          <div className="user-info">
            <strong>{profile.name}</strong>
            <span>{profile.role}</span>
          </div>

          <button
            className="more-button"
            aria-label="Profile settings"
            onClick={() => onNavigate("Settings")}
          >
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function Header({
  currentPage,
  profile,
  onNavigate,
}: {
  currentPage: string;
  profile: Profile;
  onNavigate: (page: string) => void;
}) {
  return (
    <header className="topbar">
      <div className="header-left">
        <button className="icon-button mobile-menu">
          <Menu size={21} />
        </button>

        <div className="breadcrumb">
          <span>Pages</span>
          <ChevronRight size={15} />
          <strong>{currentPage}</strong>
        </div>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search anything..." />
          <kbd>⌘ K</kbd>
        </div>

        <button className="icon-button notification-button">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <button
          className="header-profile"
          onClick={() => onNavigate("Settings")}
        >
          <div className="avatar avatar-blue">{getInitials(profile.name)}</div>

          <div className="header-profile-info">
            <strong>{profile.name.split(/\s+/)[0]}</strong>
            <span>{profile.role}</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

function StatCard({
  item,
}: {
  item: {
    title: string;
    value: string;
    icon: typeof Users;
    color: string;
    description: string;
  };
}) {
  const Icon = item.icon;

  return (
    <div className="stat-card">
      <div className="stat-top">
        <div className={`stat-icon ${item.color}`}>
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>

      <p className="stat-title">{item.title}</p>

      <h2 className="stat-value">{item.value}</h2>

      <div className="stat-footer">
        <span className="stat-description">{item.description}</span>
      </div>
    </div>
  );
}

function PatientChart({ patients }: { patients: Patient[] }) {
  const [year, setYear] = useState(new Date().getFullYear());

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const chartData = months.map((month, index) => ({
    month,
    patients: patients.filter((patient) => {
      const date = new Date(patient.date);

      return date.getFullYear() === year && date.getMonth() === index;
    }).length,
  }));

  const total = chartData.reduce((sum, item) => sum + item.patients, 0);

  return (
    <section className="card chart-card">
      <div className="card-header">
        <div>
          <h3>Patient Overview</h3>
          <p>Monthly patient registrations</p>
        </div>

        <select
          className="select-button"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
        >
          {[0, 1, 2, 3, 4].map((offset) => {
            const optionYear = new Date().getFullYear() - offset;

            return (
              <option key={optionYear} value={optionYear}>
                {optionYear}
              </option>
            );
          })}
        </select>
      </div>

      <div className="chart-legend">
        <span className="legend-dot" />
        <span>Registered Patients</span>
        <strong>{total}</strong>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="patientGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3978f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3978f6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#edf0f5"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b95a7", fontSize: 12 }}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b95a7", fontSize: 12 }}
            />

            <Tooltip />

            <Area
              type="monotone"
              dataKey="patients"
              stroke="#3978f6"
              strokeWidth={2.5}
              fill="url(#patientGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function AppointmentTable({
  patients,
  onViewAll,
}: {
  patients: Patient[];
  onViewAll: () => void;
}) {
  const { appointments, doctors } = getDashboardData();

  const todayAppointments = appointments
    .filter((a) => a.date === getToday() && a.status !== "Cancelled")
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <section className="card table-card">
      <div className="card-header">
        <div>
          <h3>Today's Appointments</h3>

          <p>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        <button className="text-button" onClick={onViewAll}>
          View All <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {todayAppointments.slice(0, 5).map((appointment) => {
              const patient = patients.find(
                (p) => p.id === appointment.patientId,
              );

              const doctor = doctors.find((d) => d.id === appointment.doctorId);

              return (
                <tr key={appointment.id}>
                  <td>
                    <div className="table-person">
                      <div
                        className={`avatar avatar-${patient?.color ?? "blue"}`}
                      >
                        {patient?.initials ?? "?"}
                      </div>

                      <div>
                        <strong>{patient?.name ?? "Removed patient"}</strong>
                        <span>{appointment.patientId}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="doctor-cell">
                      <strong>{doctor?.name ?? "Removed doctor"}</strong>
                      <span>{doctor?.specialization}</span>
                    </div>
                  </td>

                  <td>
                    <span className="appointment-time">
                      <Clock3 size={14} />
                      {appointment.time}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status ${
                        appointment.status === "Completed"
                          ? "status-confirmed"
                          : "status-in-progress"
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </td>
                </tr>
              );
            })}

            {todayAppointments.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    textAlign: "center",
                    padding: "30px",
                    color: "#929bad",
                  }}
                >
                  No appointments scheduled for today.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function RecentPatients({
  patients,
  onViewAll,
}: {
  patients: Patient[];
  onViewAll: () => void;
}) {
  return (
    <section className="card patients-card">
      <div className="card-header">
        <div>
          <h3>Recent Patients</h3>
          <p>Latest patient registrations</p>
        </div>

        <button className="more-button">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="patients-list">
        {patients.map((patient) => (
          <div className="patient-row" key={patient.id}>
            <div className={`avatar avatar-${patient.color}`}>
              {patient.initials}
            </div>

            <div className="patient-details">
              <strong>{patient.name}</strong>
              <span>{patient.id}</span>
            </div>

            <div className="patient-date">
              <strong>{patient.date}</strong>
              <span>
                {patient.age} years · {patient.gender}
              </span>
            </div>
          </div>
        ))}
      </div>

      <button className="full-width-button" onClick={onViewAll}>
        View All Patients
      </button>
    </section>
  );
}

function DepartmentCard({ onViewAll }: { onViewAll: () => void }) {
  const { departments, doctors } = getDashboardData();

  const colors = ["blue", "purple", "orange", "green"];

  return (
    <section className="card departments-card">
      <div className="card-header">
        <div>
          <h3>Departments</h3>
          <p>Doctors by department</p>
        </div>

        <button className="text-button" onClick={onViewAll}>
          View All <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="department-list">
        {departments.slice(0, 5).map((department, index) => {
          const count = doctors.filter(
            (doctor) =>
              doctor.specialization.trim().toLowerCase() ===
              department.name.trim().toLowerCase(),
          ).length;

          const percent = doctors.length ? (count / doctors.length) * 100 : 0;

          return (
            <div className="department-item" key={department.id}>
              <div className="department-info">
                <strong>{department.name}</strong>
                <span>{count} doctors</span>
              </div>

              <div className="department-progress">
                <div className="progress-track">
                  <div
                    className={`progress-fill ${colors[index % colors.length]}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}

        {departments.length === 0 && (
          <p style={{ color: "#929bad", fontSize: 13 }}>
            No departments registered.
          </p>
        )}
      </div>
    </section>
  );
}

function AddPatientModal({
  onClose,
  onSave,
  patient,
}: {
  onClose: () => void;
  onSave: (patient: Patient) => void;
  patient?: Patient | null;
}) {
  const [name, setName] = useState(patient?.name ?? "");
  const [age, setAge] = useState(patient ? String(patient.age) : "");
  const [gender, setGender] = useState(patient?.gender ?? "Female");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedAge = Number(age);

    if (!name.trim()) {
      setError("Please enter the patient's full name.");
      return;
    }

    if (!Number.isInteger(parsedAge) || parsedAge < 0 || parsedAge > 120) {
      setError("Please enter a valid age.");
      return;
    }

    const initials = name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const updatedPatient: Patient = {
      name: name.trim(),
      id: patient?.id ?? `PT-${Date.now()}`,
      date:
        patient?.date ??
        new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
      gender,
      age: parsedAge,
      initials,
      color: patient?.color ?? "blue",
    };

    onSave(updatedPatient);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="patient-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{patient ? "Edit Patient" : "Register New Patient"}</h2>
            <p>Enter the patient's basic information.</p>
          </div>

          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            Full Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter full name"
              required
            />
          </label>

          <label>
            Age
            <input
              type="number"
              min="0"
              max="120"
              value={age}
              onChange={(event) => setAge(event.target.value)}
              placeholder="Enter age"
              required
            />
          </label>

          <label>
            Gender
            <select
              value={gender}
              onChange={(event) => setGender(event.target.value)}
            >
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
              <option>Prefer not to say</option>
            </select>
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button className="primary-button">
              {patient ? "Save Changes" : "Register Patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [currentPage, setCurrentPage] = useState("Dashboard");

  const [allPatients, setAllPatients] = useState<Patient[]>(loadPatients);

  const [showPatientModal, setShowPatientModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  useEffect(() => {
    savePatients(allPatients);
  }, [allPatients]);

  function handleSavePatient(patient: Patient) {
    setAllPatients((current) => {
      const exists = current.some((item) => item.id === patient.id);

      if (exists) {
        return current.map((item) => (item.id === patient.id ? patient : item));
      }

      return [patient, ...current];
    });

    setShowPatientModal(false);
    setEditingPatient(null);
  }

  function handleDeletePatient(patientId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this patient?",
    );

    if (!confirmed) return;

    setAllPatients((current) =>
      current.filter((patient) => patient.id !== patientId),
    );
  }

  const [appointmentCount, setAppointmentCount] = useState(() => {
    const appointments = JSON.parse(
      localStorage.getItem("medicare_appointments") || "[]",
    );

    return appointments.filter(
      (a: { status: string }) => a.status === "Scheduled",
    ).length;
  });

  const [profile, setProfile] = useState<Profile>(() => {
    const saved = localStorage.getItem("medicare_profile");

    return saved
      ? JSON.parse(saved)
      : {
          name: "Davron Salimjonov",
          email: "admin@medicare.com",
          phone: "",
          role: "Administrator",
        };
  });

  const { doctors, appointments, bills } = getDashboardData();

  const dashboardStatistics = [
    {
      title: "Total Patients",
      value: allPatients.length.toLocaleString(),
      icon: Users,
      color: "blue",
      description: "Registered patients",
    },
    {
      title: "Appointments",
      value: appointments
        .filter((a) => a.status === "Scheduled")
        .length.toLocaleString(),
      icon: CalendarDays,
      color: "purple",
      description: "Scheduled appointments",
    },
    {
      title: "Available Doctors",
      value: doctors
        .filter((d) => d.status === "Available")
        .length.toLocaleString(),
      icon: Stethoscope,
      color: "green",
      description: "Currently available",
    },
    {
      title: "Total Revenue",
      value: formatMoney(
        bills
          .filter((b) => b.status === "Paid")
          .reduce((sum, b) => sum + b.amount, 0),
      ),
      icon: Wallet,
      color: "orange",
      description: "Received payments",
    },
  ];

  const hour = new Date().getHours();

  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    localStorage.setItem("medicare_profile", JSON.stringify(profile));
  }, [profile]);

  return (
    <div className="app-layout">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        appointmentCount={appointmentCount}
        profile={profile}
      />

      <main className="main-content">
        <Header
          currentPage={currentPage}
          profile={profile}
          onNavigate={setCurrentPage}
        />

        <div className="dashboard-content">
          {currentPage === "Dashboard" ? (
            <>
              <div className="page-heading">
                <div>
                  <h1>
                    {greeting}, {profile.name.split(/\s+/)[0]} <span>👋</span>
                  </h1>
                  <p>Here's what's happening at your hospital today.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setShowPatientModal(true)}
                >
                  <Plus size={18} />
                  Add New Patient
                </button>
              </div>

              <div className="stats-grid">
                {dashboardStatistics.map((item) => (
                  <StatCard key={item.title} item={item} />
                ))}
              </div>

              <div className="dashboard-grid">
                <PatientChart patients={allPatients} />
                <DepartmentCard
                  onViewAll={() => setCurrentPage("Departments")}
                />
              </div>

              <div className="dashboard-grid bottom-grid">
                <AppointmentTable
                  patients={allPatients}
                  onViewAll={() => setCurrentPage("Appointments")}
                />
                <RecentPatients
                  patients={allPatients.slice(0, 3)}
                  onViewAll={() => setCurrentPage("Patients")}
                />
              </div>

              <footer className="dashboard-footer">
                <span>© 2026 MediCare Hospital Management System</span>
                <span>Version 1.0.0</span>
              </footer>
            </>
          ) : currentPage === "Patients" ? (
            <PatientsPage
              patients={allPatients}
              onAdd={() => {
                setEditingPatient(null);
                setShowPatientModal(true);
              }}
              onEdit={(patient) => {
                setEditingPatient(patient);
                setShowPatientModal(true);
              }}
              onDelete={handleDeletePatient}
            />
          ) : currentPage === "Doctors" ? (
            <DoctorsPage />
          ) : currentPage === "Appointments" ? (
            <AppointmentsPage onCountChange={setAppointmentCount} />
          ) : currentPage === "Departments" ? (
            <DepartmentsPage />
          ) : currentPage === "Medical Records" ? (
            <MedicalRecordsPage />
          ) : currentPage === "Billing" ? (
            <BillingPage />
          ) : currentPage === "Settings" ? (
            <SettingsPage profile={profile} onSave={setProfile} />
          ) : (
            <div className="page-placeholder">
              <h1>{currentPage}</h1>
              <p>This module will be developed next.</p>
            </div>
          )}
        </div>
      </main>
      {showPatientModal && (
        <AddPatientModal
          patient={editingPatient}
          onClose={() => {
            setShowPatientModal(false);
            setEditingPatient(null);
          }}
          onSave={handleSavePatient}
        />
      )}
    </div>
  );
}

export default App;
