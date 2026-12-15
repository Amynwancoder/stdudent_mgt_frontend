
import { useEffect, useState } from 'react';
import { KeyRound, Save, UserCog } from 'lucide-react';
import Badge from '../components/UI/Badge.jsx';
import ApiUrl from '../constants/ApiUrl.jsx';

export default function ProfilePage() {
  const userId = localStorage.getItem('userId');

  const [user, setUser] = useState({
    full_name: '',
    email: '',
    role: localStorage.getItem('userRole') || 'student',
    phone: '',
    qualification: '',
    department: '',
    address: '',
    guardian_name: '',
    guardian_phone: ''
  });

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    qualification: '',
    department: '',
    address: '',
    guardianName: '',
    guardianPhone: ''
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: ''
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isStudent = user.role === 'student';
  const isTeacher = user.role === 'teacher';

  // FETCH PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) {
        setError('User ID not found. Please log in again.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${ApiUrl.GET_PROFILE}/${userId}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load profile');
        }

        const profile = data.user;

        setUser(profile);

        setProfileForm({
          fullName: profile.full_name || '',
          phone: profile.phone || '',
          qualification: profile.qualification || '',
          department: profile.department || '',
          address: profile.address || '',
          guardianName: profile.guardian_name || '',
          guardianPhone: profile.guardian_phone || ''
        });

        localStorage.setItem('userName', profile.full_name);
        localStorage.setItem('userRole', profile.role);

      } catch (err) {
        setError(err.message || 'Unable to load profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  // UPDATE PROFILE
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    if (profileForm.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSavingProfile(true);

    try {
      const response = await fetch(
        `${ApiUrl.UPDATE_PROFILE}/${userId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fullName: profileForm.fullName.trim(),
            phone: profileForm.phone,
            qualification: profileForm.qualification,
            department: profileForm.department,
            address: profileForm.address,
            guardianName: profileForm.guardianName,
            guardianPhone: profileForm.guardianPhone
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to update profile');
      }

      // Update displayed profile with server response
      if (data.user) {
        setUser(data.user);
      } else {
        setUser(prev => ({
          ...prev,
          full_name: profileForm.fullName.trim(),
          phone: profileForm.phone,
          qualification: profileForm.qualification,
          department: profileForm.department,
          address: profileForm.address,
          guardian_name: profileForm.guardianName,
          guardian_phone: profileForm.guardianPhone
        }));
      }

      localStorage.setItem('userName', profileForm.fullName.trim());

      setMessage(data.message || 'Profile updated successfully.');

    } catch (err) {
      setError(err.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setError('Please enter your current and new passwords.');
      return;
    }

    if (pwForm.newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    setSavingPw(true);

    try {
      const response = await fetch(
        `${ApiUrl.CHANGE_PASSWORD}/${userId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            currentPassword: pwForm.currentPassword,
            newPassword: pwForm.newPassword
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to change password');
      }

      setMessage(data.message || 'Password changed successfully.');

      setPwForm({
        currentPassword: '',
        newPassword: ''
      });

    } catch (err) {
      setError(err.message || 'Unable to change password.');
    } finally {
      setSavingPw(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 30, textAlign: 'center' }}>
        Loading your profile...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Account & Profile</h1>
          <p className="page-subtitle">
            Manage your personal details and security credentials.
          </p>
        </div>

        <Badge>{user.role}</Badge>
      </div>

      {message && (
        <div style={{
          padding: 12,
          borderRadius: 8,
          background: '#dcfce7',
          color: '#166534'
        }}>
          {message}
        </div>
      )}

      {error && (
        <div style={{
          padding: 12,
          borderRadius: 8,
          background: '#fee2e2',
          color: '#b91c1c'
        }}>
          {error}
        </div>
      )}

      <div className="two-col-grid">

        {/* PERSONAL INFORMATION */}
        <div className="card card-padded">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 18
          }}>
            <UserCog size={20} color="var(--primary-500)" />
            <h3 className="card-title">Personal Information</h3>
          </div>

          <form onSubmit={handleProfileSubmit} className="form-grid">

            <div className="form-field">
              <label className="form-label" htmlFor="prof-name">
                Full Name
              </label>
              <input
                id="prof-name"
                className="form-input"
                value={profileForm.fullName}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    fullName: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prof-email">
                Email
              </label>
              <input
                id="prof-email"
                className="form-input"
                value={user.email || ''}
                disabled
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prof-phone">
                Phone
              </label>
              <input
                id="prof-phone"
                className="form-input"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    phone: e.target.value
                  })
                }
              />
            </div>

            {isTeacher && (
              <>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-department">
                    Department
                  </label>
                  <input
                    id="prof-department"
                    className="form-input"
                    value={profileForm.department}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        department: e.target.value
                      })
                    }
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="prof-qual">
                    Qualification
                  </label>
                  <input
                    id="prof-qual"
                    className="form-input"
                    value={profileForm.qualification}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        qualification: e.target.value
                      })
                    }
                  />
                </div>
              </>
            )}

            {isStudent && (
              <>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-gname">
                    Guardian Name
                  </label>
                  <input
                    id="prof-gname"
                    className="form-input"
                    value={profileForm.guardianName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        guardianName: e.target.value
                      })
                    }
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="prof-gphone">
                    Guardian Phone
                  </label>
                  <input
                    id="prof-gphone"
                    className="form-input"
                    value={profileForm.guardianPhone}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        guardianPhone: e.target.value
                      })
                    }
                  />
                </div>

                <div className="form-field full-span">
                  <label className="form-label" htmlFor="prof-addr">
                    Address
                  </label>
                  <input
                    id="prof-addr"
                    className="form-input"
                    value={profileForm.address}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        address: e.target.value
                      })
                    }
                  />
                </div>
              </>
            )}

            <div
              className="form-field full-span"
              style={{ alignItems: 'flex-start' }}
            >
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingProfile}
              >
                <Save size={16} />
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

          </form>
        </div>

        {/* CHANGE PASSWORD */}
        <div className="card card-padded">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 18
          }}>
            <KeyRound size={20} color="var(--primary-500)" />
            <h3 className="card-title">Change Password</h3>
          </div>

          <form
            onSubmit={handlePasswordSubmit}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14
            }}
          >
            <div className="form-field">
              <label className="form-label" htmlFor="pw-curr">
                Current Password
              </label>
              <input
                id="pw-curr"
                type="password"
                className="form-input"
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm({
                    ...pwForm,
                    currentPassword: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="pw-new">
                New Password
              </label>
              <input
                id="pw-new"
                type="password"
                className="form-input"
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm({
                    ...pwForm,
                    newPassword: e.target.value
                  })
                }
                minLength={8}
                required
              />
            </div>

            <div>
              <button
                type="submit"
                className="btn btn-secondary"
                disabled={savingPw}
              >
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
