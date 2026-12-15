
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
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

function saveUser(user) {
  localStorage.setItem('userId', user.id);
  localStorage.setItem('userName', user.full_name);
  localStorage.setItem('userEmail', user.email);
  localStorage.setItem('userRole', user.role);
}

const clearUser = () => {
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userRole');
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const userId = localStorage.getItem('userId');

    if (!userId) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch(`${ApiUrl.GET_PROFILE}/${userId}`);
      const currentUser = res.user || res.data?.user || res.data;

      setUser(currentUser);
      saveUser(currentUser);
    } catch (error) {
      clearUser();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async (credentials) => {
    const res = await apiFetch(ApiUrl.LOGIN_USERS, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    const loggedInUser = res.user || res.data?.user;

    if (!loggedInUser) {
      throw new Error('User information was not returned by the server');
    }

    saveUser(loggedInUser);
    setUser(loggedInUser);

    return loggedInUser;
  };

  const register = async (payload) => {
    const res = await apiFetch(ApiUrl.REGISTER_USERS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    const registeredUser = res.user || res.data?.user;

    if (!registeredUser) {
      throw new Error('User information was not returned by the server');
    }

    saveUser(registeredUser);
    setUser(registeredUser);

    return registeredUser;
  };

  const logout = () => {
    clearUser();
    setUser(null);
  };

  const refreshUser = async () => {
    const userId = localStorage.getItem('userId');

    if (!userId) {
      throw new Error('No logged-in user found');
    }

    const res = await apiFetch(`${ApiUrl.GET_PROFILE}/${userId}`);
    const currentUser = res.user || res.data?.user || res.data;

    saveUser(currentUser);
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
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return ctx;
}
