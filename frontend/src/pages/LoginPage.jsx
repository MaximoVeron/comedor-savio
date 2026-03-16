import { useState } from 'react';
import { useForm } from '../hooks/useForm';
import axios from 'axios';
import { useNavigate } from 'react-router';

export const LoginPage = () => {
  const { form, handleChange, handleReset } = useForm({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const login = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/auth/login', form, {
        withCredentials: true,
      });
      const data = res.data;
      if (data.ok) {
        handleReset();
        navigate('/home');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error del servidor');
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    login();
  };

  return (
    <>
      <div>
        <h1>Iniciar Sesión</h1>
      </div>
      <div>
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input type="email" name="email" id="email" value={form.email} onChange={handleChange} />
          <label htmlFor="password">Contraseña</label>
          <input
            type="password"
            name="password"
            id="password"
            value={form.password}
            onChange={handleChange}
          />
          {error && <h2>{error}</h2>}
          {loading ? <h2>Iniciando sesión</h2> : <button type="submit">Enviar</button>}
        </form>
      </div>
    </>
  );
};
