
import { useMemo, useState } from "react"
import {
  Search,
  Plus,
  MoreHorizontal,
  Users,
  UserRound,
  Pencil,
  Trash2,
} from "lucide-react"

type Patient = {
  name: string
  id: string
  date: string
  gender: string
  age: number
  initials: string
  color: string
}

type PatientsPageProps = {
  patients: Patient[]
  onAdd: () => void
  onEdit: (patient: Patient) => void
  onDelete: (patientId: string) => void
}

export default function PatientsPage({
  patients,
  onAdd,
  onEdit,
  onDelete,
}: PatientsPageProps) {
  const [search, setSearch] = useState("")
  const [genderFilter, setGenderFilter] = useState("All")
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const matchesSearch =
        patient.name.toLowerCase().includes(search.toLowerCase()) ||
        patient.id.toLowerCase().includes(search.toLowerCase())

      const matchesGender =
        genderFilter === "All" || patient.gender === genderFilter

      return matchesSearch && matchesGender
    })
  }, [patients, search, genderFilter])

  return (
    <div className="patients-page">
      <div className="page-heading">
        <div>
          <h1>Patients</h1>
          <p>Manage patient information and registration records.</p>
        </div>

        <button className="primary-button" onClick={onAdd}>
          <Plus size={18} />
          Add New Patient
        </button>
      </div>

      <div className="patient-summary-grid">
        <div className="patient-summary-card">
          <div className="summary-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Patients</span>
            <strong>{patients.length.toLocaleString()}</strong>
          </div>
        </div>

        <div className="patient-summary-card">
          <div className="summary-icon purple">
            <UserRound size={21} />
          </div>
          <div>
            <span>Female Patients</span>
            <strong>
              {patients.filter((patient) => patient.gender === "Female").length}
            </strong>
          </div>
        </div>

        <div className="patient-summary-card">
          <div className="summary-icon green">
            <UserRound size={21} />
          </div>
          <div>
            <span>Male Patients</span>
            <strong>
              {patients.filter((patient) => patient.gender === "Male").length}
            </strong>
          </div>
        </div>
      </div>

      <section className="card patients-management-card">
        <div className="patients-toolbar">
          <div>
            <h3>All Patients</h3>
            <p>{filteredPatients.length} records found</p>
          </div>

          <div className="patients-controls">
            <div className="patients-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or patient ID"
              />
            </div>

            <select
              value={genderFilter}
              onChange={(event) => setGenderFilter(event.target.value)}
              className="patients-filter"
            >
              <option value="All">All genders</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="patients-management-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Patient ID</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Registration Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient.id}>
                  <td>
                    <div className="table-person">
                      <div className={`avatar avatar-${patient.color}`}>
                        {patient.initials}
                      </div>
                      <strong>{patient.name}</strong>
                    </div>
                  </td>

                  <td>{patient.id}</td>
                  <td>{patient.age}</td>
                  <td>{patient.gender}</td>
                  <td>{patient.date}</td>

                  <td>
                    <div className="patient-action-wrapper">
                      <button
                        className="more-button"
                        onClick={() =>
                          setOpenMenu(
                            openMenu === patient.id ? null : patient.id,
                          )
                        }
                      >
                        <MoreHorizontal size={20} />
                      </button>

                      {openMenu === patient.id && (
                        <div className="patient-action-menu">
                          <button
                            onClick={() => {
                              onEdit(patient)
                              setOpenMenu(null)
                            }}
                          >
                            <Pencil size={15} />
                            Edit patient
                          </button>

                          <button
                            className="delete-action"
                            onClick={() => {
                              onDelete(patient.id)
                              setOpenMenu(null)
                            }}
                          >
                            <Trash2 size={15} />
                            Delete patient
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="patients-empty">
                      <Users size={28} />
                      <strong>No patients found</strong>
                      <span>Try changing your search or filter.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
