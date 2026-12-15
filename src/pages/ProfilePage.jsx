import { useState } from 'react';
import { KeyRound, Save, UserCog } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Badge from '../components/UI/Badge.jsx';

export default function ProfilePage() {
  const { user, refreshUser, isStudent, isTeacher } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.full_name || '',
    phone: user?.phone || '',
    qualification: user?.qualification || '',
    address: user?.address || '',
    guardianName: user?.guardian_name || '',
    guardianPhone: user?.guardian_phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim() || profileForm.fullName.trim().length < 2) {
      toast.error('Full name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      await apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(profileForm) });
      await refreshUser();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!pwForm.currentPassword || pwForm.newPassword.length < 6) {
      toast.error('Provide current password and a new password (min. 6 characters).');
      return;
    }
    setSavingPw(true);
    try {
      await apiRequest('/auth/password', { method: 'PATCH', body: JSON.stringify(pwForm) });
      toast.success('Password updated successfully.');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Account & Profile</h1>
          <p className="page-subtitle">Manage your personal details and security credentials.</p>
        </div>
        <Badge>{user?.role}</Badge>
      </div>

      <div className="two-col-grid">
        <div className="card card-padded">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <UserCog size={20} color="var(--primary-500)" />
            <h3 className="card-title">Personal Information</h3>
          </div>
          <form onSubmit={handleProfileSubmit} className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                className="form-input"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prof-email">Email</label>
              <input id="prof-email" className="form-input" value={user?.email || ''} disabled />
            </div>

            {isTeacher && (
              <>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-phone">Phone</label>
                  <input
                    id="prof-phone"
                    className="form-input"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-qual">Qualification</label>
                  <input
                    id="prof-qual"
                    className="form-input"
                    value={profileForm.qualification}
                    onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })}
                  />
                </div>
              </>
            )}

            {isStudent && (
              <>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-gname">Guardian Name</label>
                  <input
                    id="prof-gname"
                    className="form-input"
                    value={profileForm.guardianName}
                    onChange={(e) => setProfileForm({ ...profileForm, guardianName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-gphone">Guardian Phone</label>
                  <input
                    id="prof-gphone"
                    className="form-input"
                    value={profileForm.guardianPhone}
                    onChange={(e) => setProfileForm({ ...profileForm, guardianPhone: e.target.value })}
                  />
                </div>
                <div className="form-field full-span">
                  <label className="form-label" htmlFor="prof-addr">Address</label>
                  <input
                    id="prof-addr"
                    className="form-input"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="form-field full-span" style={{ alignItems: 'flex-start' }}>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                <Save size={16} /> {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        <div className="card card-padded">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <KeyRound size={20} color="var(--primary-500)" />
            <h3 className="card-title">Change Password</h3>
          </div>
          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="pw-curr">Current Password</label>
              <input
                id="pw-curr"
                type="password"
                className="form-input"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="pw-new">New Password</label>
              <input
                id="pw-new"
                type="password"
                className="form-input"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              />
            </div>
            <div>
              <button type="submit" className="btn btn-secondary" disabled={savingPw}>
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
