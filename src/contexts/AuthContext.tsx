import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'student' | 'admin';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, password: string, rememberMe: boolean) => Promise<boolean>;
  logout: () => void;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  user: string | null;
  role: UserRole | null;
}

// Demo user database with passwords
const DEMO_USERS = {
  admin: { password: 'admin', role: 'admin' as UserRole },
  university_A: { password: 'password', role: 'admin' as UserRole },
  university_B: { password: 'password', role: 'admin' as UserRole },
  student1: { password: 'student', role: 'student' as UserRole },
  student2: { password: 'student', role: 'student' as UserRole },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);

  // Check if user is logged in on app start
  useEffect(() => {
    const savedAuth = localStorage.getItem('isAuthenticated');
    const savedUser = localStorage.getItem('user');
    const savedRole = localStorage.getItem('role') as UserRole | null;
    
    // Check session storage first (for non-remember me sessions)
    const sessionAuth = sessionStorage.getItem('isAuthenticated');
    const sessionUser = sessionStorage.getItem('user');
    const sessionRole = sessionStorage.getItem('role') as UserRole | null;

    if (sessionAuth === 'true' && sessionUser && sessionRole) {
      setIsAuthenticated(true);
      setUser(sessionUser);
      setRole(sessionRole);
    } else if (savedAuth === 'true' && savedUser && savedRole) {
      setIsAuthenticated(true);
      setUser(savedUser);
      setRole(savedRole);
    }
  }, []);

  const login = async (username: string, password: string, rememberMe: boolean): Promise<boolean> => {
    const userData = DEMO_USERS[username as keyof typeof DEMO_USERS];
    
    if (userData && userData.password === password) {
      setIsAuthenticated(true);
      setUser(username);
      setRole(userData.role);
      
      if (rememberMe) {
        // Store in localStorage for persistent login
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', username);
        localStorage.setItem('role', userData.role);
      } else {
        // Store in sessionStorage for session-only login
        sessionStorage.setItem('isAuthenticated', 'true');
        sessionStorage.setItem('user', username);
        sessionStorage.setItem('role', userData.role);
        // Clear any persistent login
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
      }
      return true;
    }
    return false;
  };

  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    if (!user) return false;
    
    const userData = DEMO_USERS[user as keyof typeof DEMO_USERS];
    if (userData && userData.password === oldPassword) {
      // Update the password in our demo database
      DEMO_USERS[user as keyof typeof DEMO_USERS].password = newPassword;
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setRole(null);
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('role');
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      login, 
      logout, 
      changePassword, 
      user, 
      role 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};