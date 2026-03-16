import { useEffect, useState } from 'react';
import { LoadingComponent } from '../components/LoadingComponent';
import { Navigate, Outlet } from 'react-router';

export const PrivateRoute = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  const setAuth = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/auth/profile', {
        method: 'GET',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.ok) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error verificando autenticación:', error);
      setIsAuthenticated(false);
    }
  };
  useEffect(() => {
    setAuth();
  }, []);
  if (isAuthenticated === null) {
    return <LoadingComponent />;
  }

  if (isAuthenticated) {
    return <Outlet />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Outlet />
    </>
  );
};
