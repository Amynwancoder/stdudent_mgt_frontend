
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import ApiUrl from '../constants/ApiUrl';

const AuthContext = createContext(null);

async function apiFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

// SAVE USER SESSION
function saveUser(user, token = null) {
  localStorage.setItem('userId', user.id);
  localStorage.setItem('userName', user.full_name || 'User');
  localStorage.setItem('userEmail', user.email || '');
  localStorage.setItem('userRole', user.role);
  localStorage.setItem('user', JSON.stringify(user));

  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
}

// CLEAR USER SESSION
function clearUser() {
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userRole');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // LOAD EXISTING SESSION
  const loadCurrentUser = useCallback(async () => {
    try {
      const storedRole = localStorage.getItem('userRole');
      const storedUser = JSON.parse(
        localStorage.getItem('user') || 'null'
      );

      // ADMIN SESSION
      if (storedRole === 'admin' && storedUser) {
        const adminUser = {
          ...storedUser,
          role: 'admin',
        };

        setUser(adminUser);
        return;
      }

      // NORMAL STUDENT / TEACHER SESSION
      const userId = localStorage.getItem('userId');

      if (!userId) {
        setUser(null);
        return;
      }

      const res = await apiFetch(
        `${ApiUrl.GET_PROFILE}/${userId}`
      );

      const currentUser =
        res.user || res.data?.user || res.data;

      if (!currentUser) {
        throw new Error('Unable to retrieve user information.');
      }

      saveUser(currentUser, localStorage.getItem('token'));
      setUser(currentUser);
    } catch (error) {
      console.error('LOAD USER ERROR:', error);
      clearUser();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  // NORMAL STUDENT / TEACHER LOGIN
  const login = async (credentials) => {
    const res = await apiFetch(ApiUrl.LOGIN_USERS, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    const loggedInUser =
      res.user || res.data?.user || res.data;

    if (!loggedInUser) {
      throw new Error('User information was not returned by the server.');
    }

    const normalUser = {
      ...loggedInUser,
      role: loggedInUser.role,
    };

    saveUser(normalUser, res.token);
    setUser(normalUser);

    return normalUser;
  };

  // ADMIN LOGIN
  const loginAdmin = async (credentials) => {
    const res = await apiFetch(ApiUrl.ADMIN_LOGIN, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    const adminData =
      res.user ||
      res.data?.user ||
      res.admin ||
      res.data?.admin ||
      res.data;

    if (!adminData) {
      throw new Error('Administrator information was not returned by the server.');
    }

    // Ensure the role is always admin
    const adminUser = {
      ...adminData,
      role: 'admin',
    };

    saveUser(adminUser, res.token);
    setUser(adminUser);

    return adminUser;
  };

  // REGISTER NORMAL USER
  const register = async (payload) => {
    const res = await apiFetch(ApiUrl.REGISTER_USERS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    const registeredUser =
      res.user || res.data?.user || res.data;

    if (!registeredUser) {
      throw new Error('User information was not returned by the server.');
    }

    saveUser(registeredUser, res.token);
    setUser(registeredUser);

    return registeredUser;
  };

  // LOGOUT
  const logout = () => {
    clearUser();
    setUser(null);
  };

  // REFRESH USER
  const refreshUser = async () => {
    if (user?.role === 'admin') {
      return user;
    }

    const userId = localStorage.getItem('userId');

    if (!userId) {
      throw new Error('No logged-in user found.');
    }

    const res = await apiFetch(
      `${ApiUrl.GET_PROFILE}/${userId}`
    );

    const currentUser =
      res.user || res.data?.user || res.data;

    saveUser(currentUser, localStorage.getItem('token'));
    setUser(currentUser);

    return currentUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isTeacher: user?.role === 'teacher',
        isStudent: user?.role === 'student',
        login,
        loginAdmin,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}
