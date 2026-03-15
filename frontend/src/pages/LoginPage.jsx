import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from '../hooks/useForm';
import { useAuth } from '../hooks/useAuth';

export const LoginPage = () => {
  const { formData, handleChange, handleReset } = useForm({
    email: '',
    password: '',
  });

  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async () => {
    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      if (!result.ok) {
        setError(result.message || 'Credenciales inválidas');
        return;
      }
      handleReset();
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit();
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Comedor Escolar - Login</h1>
        <p>Inicia sesión para administrar el inventario.</p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.8rem' }}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              name="email"
              id="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              name="password"
              id="password"
              placeholder="Contraseña"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && <div className="alert error">{error}</div>}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Iniciando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          ¿No tienes una cuenta? <Link to="/register">Regístrate</Link>
        </p>
      </div>
    </div>
  );
};
