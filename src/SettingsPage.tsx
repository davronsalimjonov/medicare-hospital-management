
import { useState } from "react";
import { Save } from "lucide-react";

export type Profile = {
  name: string;
  email: string;
  phone: string;
  role: string;
};

type SettingsPageProps = {
  profile: Profile;
  onSave: (profile: Profile) => void;
};

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map(word => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function SettingsPage({
  profile,
  onSave,
}: SettingsPageProps) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);

  function updateField(key: keyof Profile, value: string) {
    setForm(current => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your profile and account preferences.</p>
        </div>
      </div>

      <form
        className="card simple-form"
        onSubmit={e => {
          e.preventDefault();

          if (!form.name.trim() || !form.role.trim()) return;

          const updated = {
            ...form,
            name: form.name.trim(),
            role: form.role.trim(),
          };

          onSave(updated);
          setForm(updated);
          setSaved(true);
        }}
      >
        <h3>Profile Information</h3>

        <div className="settings-profile">
          <div className="avatar avatar-blue settings-avatar">
            {getInitials(profile.name)}
          </div>

          <div>
            <h3>{profile.name}</h3>
            <p>{profile.role}</p>
          </div>
        </div>

        <div className="simple-form-fields settings-fields">
          <label>
            Full Name
            <input
              required
              value={form.name}
              onChange={e =>
                updateField("name", e.target.value)
              }
            />
          </label>

          <label>
            Email Address
            <input
              required
              type="email"
              value={form.email}
              onChange={e =>
                updateField("email", e.target.value)
              }
            />
          </label>

          <label>
            Phone Number
            <input
              type="tel"
              value={form.phone}
              onChange={e =>
                updateField("phone", e.target.value)
              }
            />
          </label>

          <label>
            Role
            <input
              required
              value={form.role}
              onChange={e =>
                updateField("role", e.target.value)
              }
            />
          </label>
        </div>

        {saved && (
          <div className="settings-success">
            Profile updated successfully.
          </div>
        )}

        <div className="simple-form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setForm(profile);
              setSaved(false);
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
