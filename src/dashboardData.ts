
type Doctor = {
  id: string;
  name: string;
  specialization: string;
  status: string;
};

type Appointment = {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: string;
};

type Department = {
  id: string;
  name: string;
  description: string;
  status: string;
};

type Bill = {
  id: string;
  patientId: string;
  amount: number;
  status: string;
};

export function readStorage<T>(
  key: string,
  fallback: T[] = []
): T[] {
  try {
    const saved = localStorage.getItem(key);

    if (saved === null) return fallback;

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function getDashboardData() {
  return {
    doctors: readStorage<Doctor>("medicare_doctors", [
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
    ]),
    appointments: readStorage<Appointment>("medicare_appointments"),
    departments: readStorage<Department>("medicare_departments", [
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
    ]),
    bills: readStorage<Bill>("medicare_bills"),
  };
}

export function formatMoney(amount: number) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
