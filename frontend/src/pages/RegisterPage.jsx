import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router';
import { useForm } from '../hooks/useForm';

export const RegisterPage = () => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { form, handleChange, handleReset } = useForm({
    fullName: '',
    email: '',
    password: '',
  });

  const register = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/auth/register', form);
      const data = res.data;
      if (data.ok) {
        handleReset();
        navigate('/login');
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
    register();
  };
  return (
    <>
      <div>
        <h1>Registro</h1>
      </div>
      <div>
        <form onSubmit={handleSubmit}>
          <label htmlFor="fullName">Nombre completo</label>
          <input
            type="text"
            name="fullName"
            id="fullName"
            value={form.fullName}
            onChange={handleChange}
          />
          <label htmlFor="emaill">Email</label>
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
          {loading === true ? <h2>Registrando</h2> : <button type="submit">Registrarse</button>}
        </form>
      </div>
    </>
  );
};
