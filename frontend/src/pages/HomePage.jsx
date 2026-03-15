import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const API_BASE_URL = 'http://localhost:3000/api';
const units = ['unidades', 'paquetes', 'kilogramos', 'gramos', 'litros', 'mililitros'];

export const HomePage = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [stock, setStock] = useState([]);
  const [users, setUsers] = useState([]);
  const [audit, setAudit] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [categoryForm, setCategoryForm] = useState({ name: '' });
  const [productForm, setProductForm] = useState({
    name: '',
    category: '',
    unit: 'unidades',
    price: 0,
    stock: 0,
  });
  const [stockForm, setStockForm] = useState({
    product: '',
    quantity: 0,
    movementType: 'entrada',
    price: 0,
    description: '',
  });

  const isAdmin = useMemo(() => user?.role === 'admin', [user]);

  const handleApiResponse = async (resp) => {
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.message || 'Error de API');
    return data;
  };

  const fetchWithCred = (url, options) =>
    fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

  const loadCategories = useCallback(async () => {
    try {
      const data = await handleApiResponse(await fetchWithCred(`${API_BASE_URL}/categories`));
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const data = await handleApiResponse(await fetchWithCred(`${API_BASE_URL}/products`));
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadStock = useCallback(async () => {
    try {
      const data = await handleApiResponse(await fetchWithCred(`${API_BASE_URL}/stock`));
      setStock(data.stock || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const data = await handleApiResponse(await fetchWithCred(`${API_BASE_URL}/users`));
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadAudit = useCallback(async () => {
    try {
      const data = await handleApiResponse(await fetchWithCred(`${API_BASE_URL}/audit`));
      setAudit(data.logs || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const onSubmitCategory = async (e) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;

    try {
      await handleApiResponse(
        await fetchWithCred(`${API_BASE_URL}/categories`, {
          method: 'POST',
          body: JSON.stringify(categoryForm),
        })
      );
      setMessage('Categoría creada');
      setCategoryForm({ name: '' });
      loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const onSubmitProduct = async (e) => {
    e.preventDefault();
    const targetCategory = productForm.category || (categories[0] && categories[0]._id);
    if (!targetCategory) {
      setError('Debe existir una categoría para crear el producto');
      return;
    }

    try {
      await handleApiResponse(
        await fetchWithCred(`${API_BASE_URL}/products`, {
          method: 'POST',
          body: JSON.stringify({ ...productForm, category: targetCategory }),
        })
      );
      setMessage('Producto creado');
      setProductForm({ name: '', category: '', unit: 'unidades', price: 0, stock: 0 });
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const onSubmitStock = async (e) => {
    e.preventDefault();
    try {
      await handleApiResponse(
        await fetchWithCred(`${API_BASE_URL}/stock/add`, {
          method: 'POST',
          body: JSON.stringify(stockForm),
        })
      );
      setMessage('Movimiento registrado');
      setStockForm({
        product: '',
        quantity: 0,
        movementType: 'entrada',
        price: 0,
        description: '',
      });
      loadProducts();
      loadStock();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const changeUserStatus = async (id, action) => {
    try {
      await handleApiResponse(
        await fetchWithCred(`${API_BASE_URL}/users/${id}/${action}`, {
          method: 'POST',
        })
      );
      loadUsers();
      setMessage(`Usuario ${action} exitoso`);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!user || user.status !== 'active') return;

    const loadAll = async () => {
      await loadCategories();
      await loadProducts();
      await loadStock();
      if (isAdmin) {
        await loadUsers();
        await loadAudit();
      }
    };

    loadAll();
  }, [user, isAdmin, loadCategories, loadProducts, loadStock, loadUsers, loadAudit]);

  if (!user) {
    return <div>Verificando sesión...</div>;
  }

  if (user.status !== 'active') {
    return <div>Tu cuenta está pendiente de aprobación por el administrador.</div>;
  }

  return (
    <div style={{ padding: '1rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h2>Dashboard Comedor Escolar</h2>
          <strong>
            {user.fullName} ({user.role})
          </strong>
        </div>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </header>

      <nav style={{ marginBottom: '1rem' }}>
        {['dashboard', 'categories', 'products', 'stock', 'admin'].map((tab) =>
          tab === 'admin' && !isAdmin ? null : (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{ marginRight: '0.5rem', fontWeight: activeTab === tab ? 'bold' : 'normal' }}
            >
              {tab.toUpperCase()}
            </button>
          )
        )}
      </nav>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {activeTab === 'dashboard' && (
        <section>
          <h3>Resumen</h3>
          <p>Categorías: {categories.length}</p>
          <p>Productos: {products.length}</p>
          <p>Movimientos stock: {stock.length}</p>
          {isAdmin && <p>Usuarios: {users.length}</p>}
        </section>
      )}

      {activeTab === 'categories' && (
        <section>
          <h3>Gestión de Categorías</h3>
          <form onSubmit={onSubmitCategory} style={{ marginBottom: '1rem' }}>
            <input
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ name: e.target.value })}
              placeholder="Nombre categoría"
            />
            <button type="submit">Crear</button>
          </form>
          <ul>
            {categories.map((c) => (
              <li key={c._id}>{c.name}</li>
            ))}
          </ul>
        </section>
      )}

      {activeTab === 'products' && (
        <section>
          <h3>Gestión de Productos</h3>
          <form onSubmit={onSubmitProduct} style={{ marginBottom: '1rem' }}>
            <input
              value={productForm.name}
              onChange={(e) => setProductForm((s) => ({ ...s, name: e.target.value }))}
              placeholder="Nombre"
              required
            />
            <select
              value={productForm.category}
              onChange={(e) => setProductForm((s) => ({ ...s, category: e.target.value }))}
            >
              <option value="">--Seleccionar categoría--</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={productForm.unit}
              onChange={(e) => setProductForm((s) => ({ ...s, unit: e.target.value }))}
            >
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={productForm.price}
              onChange={(e) => setProductForm((s) => ({ ...s, price: Number(e.target.value) }))}
              placeholder="Precio"
              min="0"
              step="0.01"
              required
            />
            <input
              type="number"
              value={productForm.stock}
              onChange={(e) => setProductForm((s) => ({ ...s, stock: Number(e.target.value) }))}
              placeholder="Stock inicial"
              min="0"
              required
            />
            <button type="submit">Crear producto</button>
          </form>

          <table border="1" cellPadding="4" style={{ width: '100%', marginTop: '1rem' }}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Unidad</th>
                <th>Precio</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.category?.name || 'Otros'}</td>
                  <td>{p.unit}</td>
                  <td>{p.price}</td>
                  <td>{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {activeTab === 'stock' && (
        <section>
          <h3>Administración de Stock</h3>
          <form onSubmit={onSubmitStock} style={{ marginBottom: '1rem' }}>
            <select
              value={stockForm.product}
              onChange={(e) => setStockForm((s) => ({ ...s, product: e.target.value }))}
              required
            >
              <option value="">--Producto--</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={stockForm.movementType}
              onChange={(e) => setStockForm((s) => ({ ...s, movementType: e.target.value }))}
            >
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
            </select>
            <input
              type="number"
              value={stockForm.quantity}
              onChange={(e) => setStockForm((s) => ({ ...s, quantity: Number(e.target.value) }))}
              placeholder="Cantidad"
              min="1"
              required
            />
            <input
              type="number"
              value={stockForm.price}
              onChange={(e) => setStockForm((s) => ({ ...s, price: Number(e.target.value) }))}
              placeholder="Precio"
              min="0"
              step="0.01"
              required
            />
            <input
              value={stockForm.description}
              onChange={(e) => setStockForm((s) => ({ ...s, description: e.target.value }))}
              placeholder="Descripción"
            />
            <button type="submit">Registrar movimiento</button>
          </form>

          <table border="1" cellPadding="4" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Unidad</th>
                <th>Usuario</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {stock.map((s) => (
                <tr key={s._id}>
                  <td>{s.product?.name}</td>
                  <td>{s.movementType}</td>
                  <td>{s.quantity}</td>
                  <td>{s.unit}</td>
                  <td>{s.user?.fullName}</td>
                  <td>{new Date(s.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {isAdmin && activeTab === 'admin' && (
        <section>
          <h3>Panel de administración</h3>
          <h4>Usuarios</h4>
          <table border="1" cellPadding="4" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estatus</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.status}</td>
                  <td>
                    {u.status !== 'active' && (
                      <button onClick={() => changeUserStatus(u._id, 'approve')}>Aprobar</button>
                    )}
                    {u.status !== 'rejected' && (
                      <button onClick={() => changeUserStatus(u._id, 'reject')}>Rechazar</button>
                    )}
                    {u.status !== 'blocked' && (
                      <button onClick={() => changeUserStatus(u._id, 'block')}>Bloquear</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h4>Actividad</h4>
          <table border="1" cellPadding="4" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Usuario</th>
                <th>Acción</th>
                <th>Recurso</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((item) => (
                <tr key={item._id}>
                  <td>{new Date(item.createdAt).toLocaleString()}</td>
                  <td>{item.user?.fullName || item.user?.email}</td>
                  <td>{item.action}</td>
                  <td>{item.resourceType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};
