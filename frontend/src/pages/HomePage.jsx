import { useAuth } from '../hooks/useAuth';

export const HomePage = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1>Bienvenido a la aplicación</h1>
      {user && (
        <div>
          <p>Hola, {user.fullName}!</p>
          <p>Email: {user.email}</p>
        </div>
      )}
    </div>
  );
};
