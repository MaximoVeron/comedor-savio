import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export const PublicRoute = () => {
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
    return <div>Loading...</div>;
  }
  if (isAuthenticated === true) {
    return <Navigate to="/home" replace />;
  }
  return (
    <>
      <Outlet />
    </>
  );
};
