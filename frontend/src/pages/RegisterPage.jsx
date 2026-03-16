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
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="bg-white shadow-lg rounded-xl p-10 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-green-600 mb-8">Crear Cuenta</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col">
            <label className="text-gray-700 font-medium mb-1" htmlFor="fullName">
              Nombre completo
            </label>

            <input
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              type="text"
              name="fullName"
              id="fullName"
              value={form.fullName}
              onChange={handleChange}
            />
          </div>

          <div className="flex flex-col">
            <label className="text-gray-700 font-medium mb-1" htmlFor="email">
              Email
            </label>

            <input
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              type="email"
              name="email"
              id="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="flex flex-col">
            <label className="text-gray-700 font-medium mb-1" htmlFor="password">
              Contraseña
            </label>

            <input
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              type="password"
              name="password"
              id="password"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          {error && <div className="bg-red-100 text-red-700 p-3 rounded-md text-sm">{error}</div>}

          {loading ? (
            <div className="text-center text-green-600 font-semibold">Registrando...</div>
          ) : (
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition duration-200"
            >
              Crear cuenta
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
