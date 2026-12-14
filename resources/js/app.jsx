import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';

const apiBase = '/api/v1';

const icons = {
  leaf: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 3.2C14.7 3.3 9.1 5 6.2 8.1c-2.7 2.9-2.1 7.3.6 9.3 2.7 2 7.1.9 9.3-2.3 2.5-3.6 3.7-8.1 4.7-11.9ZM5.1 20.9c2.9-5.5 6.6-8.9 11.6-12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  grid: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>,
  basket: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-1.5 10h-13L4 9Zm4 0 4-6 4 6M8 13v3m4-3v3m4-3v3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  star: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  user: <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="4"/><path d="M2 21c.5-4.3 3.2-7 8-7s7.5 2.7 8 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  menu: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  plus: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  edit: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.8 2.8 0 0 0-4-4L4 16v4Zm9-13 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  trash: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
};

const images = [
  'https://images.unsplash.com/photo-1506484382973-65ce2a3d70fc?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?auto=format&fit=crop&w=700&q=80',
];

function readStored(key, fallback = null) {
  const value = localStorage.getItem(key);
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return value; }
}

function Modal({ title, children, submitLabel = 'Išsaugoti', onClose, onSubmit }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button className="modal-close" type="button" aria-label="Uždaryti" onClick={onClose}>×</button>
        </div>
        <form id="modal-form" onSubmit={onSubmit}>
          {children}
          <div className="modal-actions">
            <button type="button" className="text-button" onClick={onClose}>Atšaukti</button>
            <button type="submit" className="primary-button">{submitLabel}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AuthModal({ mode, onClose, onSubmit, setMode }) {
  const [role, setRole] = useState('buyer');
  return (
    <Modal title={mode === 'login' ? 'Prisijungimas' : 'Registracija'} submitLabel={mode === 'login' ? 'Prisijungti' : 'Registruotis'} onClose={onClose} onSubmit={onSubmit}>
      {mode === 'register' && <label>Vardas<input className="field" name="name" required autoComplete="name"/></label>}
      <label>El. paštas<input className="field" name="email" type="email" required autoComplete="email"/></label>
      <label>Slaptažodis<input className="field" name="password" type="password" minLength="8" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/></label>
      {mode === 'register' && <>
        <label>Pakartoti slaptažodį<input className="field" name="password_confirmation" type="password" minLength="8" required/></label>
        <label>Rolė<select className="field" name="role" value={role} onChange={(event) => setRole(event.target.value)}><option value="buyer">Pirkėjas</option><option value="farmer">Ūkininkas</option></select></label>
        {role === 'farmer' && <><label>Telefono numeris<input className="field" name="phone" type="tel" required/></label><label>Ūkio adresas<input className="field" name="address" required/></label><label>Rajonas<input className="field" name="district" required placeholder="Pvz., Kėdainių raj."/></label></>}
      </>}
      <div className="auth-switch">{mode === 'login' ? <>Neturite paskyros? <button type="button" onClick={() => setMode('register')}>Registruotis</button></> : <>Jau turite paskyrą? <button type="button" onClick={() => setMode('login')}>Prisijungti</button></>}</div>
    </Modal>
  );
}

function CategoryModal({ item, onClose, onSubmit }) {
  return (
    <Modal title={item ? 'Redaguoti kategoriją' : 'Nauja kategorija'} onClose={onClose} onSubmit={onSubmit}>
      <label>Pavadinimas<input className="field" name="title" required defaultValue={item?.title || ''}/></label>
      <label>Aprašymas<textarea className="field" name="description" rows="4" defaultValue={item?.description || ''}/></label>
    </Modal>
  );
}

function ProductModal({ item, categories, onClose, onSubmit }) {
  return (
    <Modal title={item ? 'Redaguoti produktą' : 'Naujas produktas'} onClose={onClose} onSubmit={onSubmit}>
      <label>Pavadinimas<input className="field" name="title" required defaultValue={item?.title || ''}/></label>
      <label>Kategorija<select className="field" name="category_id" required defaultValue={item?.category_id || ''}><option value="" disabled>Pasirinkite kategoriją</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}</select></label>
      <div className="form-row">
        <label>Kaina, €<input className="field" name="price" type="number" min="0" step="0.01" required defaultValue={item?.price || ''}/></label>
        <label>Kiekio tipas<select className="field" name="stock_unit" required defaultValue={item?.stock_unit || 'kg'}>{['kg','vnt.','l','pak.'].map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
      </div>
      <label>Produkto nuotrauka<input className="field" name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!item}/></label>
      <label>Aprašymas<textarea className="field" name="description" rows="4" defaultValue={item?.description || ''}/></label>
    </Modal>
  );
}

function ReviewForm({ item }) {
  return <>
    <label>Įvertinimas<select className="field" name="rating" required defaultValue={item?.rating || 5}>{[1,2,3,4,5].map((rating) => <option key={rating} value={rating}>{rating} žvaigždutės</option>)}</select></label>
    <label>Komentaras<textarea className="field" name="comment" rows="5" required defaultValue={item?.comment || ''}/></label>
  </>;
}

function ProfileModal({ user, api, onSaved, onClose, notify }) {
  const submit = async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const nextUser = await api('/users/me', { method: 'PUT', body: JSON.stringify(payload) });
      onSaved(nextUser);
    } catch (error) {
      notify(error.message, 'error');
    }
  };
  return (
    <Modal title="Naudotojo profilis" submitLabel="Išsaugoti" onClose={onClose} onSubmit={submit}>
      <label>Vardas<input className="field" name="name" required defaultValue={user.name}/></label>
      <dl className="profile-details"><dt>El. paštas</dt><dd>{user.email}</dd><dt>Rolė</dt><dd>{user.role}</dd></dl>
      {user.role === 'farmer' && <><label>Telefono numeris<input className="field" name="phone" required defaultValue={user.phone || ''}/></label><label>Adresas<input className="field" name="address" required defaultValue={user.address || ''}/></label><label>Rajonas<input className="field" name="district" required defaultValue={user.district || ''}/></label></>}
    </Modal>
  );
}

function CategoryGrid({ categories, user, openEdit, deleteItem, openCategory }) {
  return <div className="category-grid">{categories.length === 0 && <div className="empty-state">{icons.grid}<span>Kategorijų dar nėra.</span></div>}{categories.map((category, index) => <article className="category-card clickable" key={category.id} role="link" tabIndex={0} title="Peržiūrėti kategorijos produktus" onClick={() => openCategory(category)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openCategory(category); } }}>{category.image_url ? <img src={category.image_url} alt={category.title}/> : <div className="image-placeholder category-placeholder">{icons.grid}</div>}<div className="category-card-body"><span className="count">{category.products_count ?? 0} produktai</span><h3>{category.title}</h3><p>{category.description || 'Vietinės ūkininkų gėrybės.'}</p>{user?.role === 'admin' && <div className="card-actions" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}><button className="icon-button" aria-label="Redaguoti kategoriją" onClick={() => openEdit('category', category)}>{icons.edit}</button><button className="icon-button danger" aria-label="Ištrinti kategoriją" onClick={() => deleteItem('category', category.id)}>{icons.trash}</button></div>}</div></article>)}</div>;
}

function ProductSection({ api, user, categories, products, categoryFilter, setCategoryFilter, districtFilter, setDistrictFilter, productPage, setProductPage, pagination, openEdit, deleteItem, openReviews, setModal, setApproval, loadPending, openAuth }) {
  const [pending, setPending] = useState([]);
  const [own, setOwn] = useState([]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadPending('products').then((data) => setPending(data?.data || data || []));
    }
    if (user?.role === 'farmer') {
      api(`/farmers/${user.id}/dashboard`).then((data) => setOwn(data.products || [])).catch(() => {});
    }
  }, [user?.id, user?.role, products]);

  return (
    <>
      <div className="filter-row">
        <label htmlFor="category-filter">Filtruoti kategoriją<select id="category-filter" className="field" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setProductPage(1); }}><option value="">Visos kategorijos</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}</select></label>
        <label htmlFor="district-filter">Rajonas<input id="district-filter" className="field" type="search" value={districtFilter} onChange={(event) => { setDistrictFilter(event.target.value); setProductPage(1); }} placeholder="Pvz., Kėdainių raj."/></label>
      </div>
      {user?.role === 'admin' && pending.length > 0 && <div className="pending-block"><h3>Skelbimai, laukiantys patvirtinimo</h3><div className="product-grid">{pending.map((product) => <article className="product-card" key={product.id}><div className="product-card-body"><span className="category-chip">Tikrinamas skelbimas</span><h3>{product.title}</h3><p>{product.description}</p><div className="product-meta"><strong>Kaina: {Number(product.price).toFixed(2)} €/{product.stock_unit}</strong></div><div className="card-actions"><button className="primary-button" onClick={() => setApproval('product', product.id, true)}>Patvirtinti</button><button className="icon-button danger" onClick={() => deleteItem('product', product.id)}>{icons.trash}</button></div></div></article>)}</div></div>}
      {user?.role === 'farmer' && own.length > 0 && <div className="pending-block"><h3>Jūsų skelbimai</h3><div className="product-grid">{own.map((product) => <article className="product-card" key={product.id}><div className="product-card-body"><span className="category-chip">{product.is_approved ? 'Patvirtinta' : 'Laukiama patvirtinimo'}</span><h3>{product.title}</h3><p>{product.description}</p><div className="product-meta"><strong>Kaina: {Number(product.price).toFixed(2)} €/{product.stock_unit}</strong></div><div className="card-actions"><button className="icon-button" aria-label="Redaguoti produktą" onClick={() => openEdit('product', product)}>{icons.edit}</button><button className="icon-button danger" aria-label="Ištrinti produktą" onClick={() => deleteItem('product', product.id)}>{icons.trash}</button></div></div></article>)}</div></div>}
      <div className="product-grid">
        {products.length === 0 && <div className="empty-state">{icons.basket}<span>Produktų pagal pasirinktus filtrus nerasta.</span></div>}
        {products.map((product, index) => {
          const ownProduct = user?.role === 'admin' || (user?.role === 'farmer' && product.user_id === user.id);
          return <article className="product-card" key={product.id}><div className="product-image-wrap">{product.image_url ? <img src={product.image_url} alt={product.title}/> : <div className="image-placeholder">{icons.basket}</div>}</div><div className="product-card-body"><span className="category-chip">{product.category?.title || 'Produktas'}</span><h3>{product.title}</h3><p>{product.description || 'Šviežia vietinė produkcija.'}</p><div className="product-meta"><strong>Kaina: {Number(product.price).toFixed(2)} €/{product.stock_unit || 'vnt.'}</strong></div>{product.farmer && <div className="farmer-meta"><b>{product.farmer.name}</b><span>{product.farmer.district}</span>{product.farmer.phone && <a href={`tel:${product.farmer.phone}`}>{product.farmer.phone}</a>}<small>{product.farmer.address}</small></div>}{!(user && product.user_id === user.id) && <button className="review-button" onClick={() => user ? setModal({ type: 'review', product }) : openAuth('login')}>{user ? 'Palikti atsiliepimą' : 'Prisijunkite, kad paliktumėte atsiliepimą'}</button>}<button className="review-button secondary" onClick={() => openReviews(product)}>Peržiūrėti atsiliepimus</button>{ownProduct && <div className="card-actions"><button className="icon-button" onClick={() => openEdit('product', product)}>{icons.edit}</button><button className="icon-button danger" onClick={() => deleteItem('product', product.id)}>{icons.trash}</button></div>}</div></article>;
        })}
      </div>
      {pagination?.last_page > 1 && <nav className="pagination" aria-label="Produktų puslapiai"><button className="page-button" disabled={pagination.current_page === 1} onClick={() => setProductPage(pagination.current_page - 1)}>Ankstesnis</button>{Array.from({ length: pagination.last_page }, (_, index) => index + 1).map((page) => <button key={page} className={`page-button ${page === pagination.current_page ? 'active' : ''}`} onClick={() => setProductPage(page)}>{page}</button>)}<button className="page-button" disabled={pagination.current_page === pagination.last_page} onClick={() => setProductPage(pagination.current_page + 1)}>Kitas</button></nav>}
    </>
  );
}

function ReviewSection({ api, user, reviews, setModal, openEdit, deleteItem, loadPending, setApproval, openProduct }) {
  const linkProps = (review) => ({
    role: 'link',
    tabIndex: 0,
    title: 'Peržiūrėti produktą',
    onClick: () => openProduct(review.product_id),
    onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProduct(review.product_id); } },
  });
  const stop = { onClick: (event) => event.stopPropagation(), onKeyDown: (event) => event.stopPropagation() };
  const [pending, setPending] = useState([]);
  const [mine, setMine] = useState([]);
  useEffect(() => {
    if (user?.role === 'admin') loadPending('reviews').then((data) => setPending(data?.data || data || []));
    if (user && user.role !== 'admin') {
      api('/users/me/reviews').then((data) => setMine((data || []).filter((review) => !review.is_approved))).catch(() => setMine([]));
    } else {
      setMine([]);
    }
  }, [user?.id, user?.role, reviews]);

  return <>
    {mine.length > 0 && <div className="pending-block"><h3>Jūsų atsiliepimai, laukiantys patvirtinimo</h3><div className="review-grid">{mine.map((review) => <article className="review-card pending-card clickable" key={review.id} {...linkProps(review)}><span className="category-chip">Laukiama patvirtinimo</span><div className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>{review.comment}</p><div className="review-author"><span>{user.name}</span><small>{review.product?.title || `Produktas #${review.product_id}`}</small></div><div className="card-actions" {...stop}><button className="icon-button" aria-label="Redaguoti atsiliepimą" onClick={() => openEdit('review', review)}>{icons.edit}</button><button className="icon-button danger" aria-label="Ištrinti atsiliepimą" onClick={() => deleteItem('review', review.id)}>{icons.trash}</button></div></article>)}</div></div>}
    {user?.role === 'admin' && pending.length > 0 && <div className="pending-block"><h3>Atsiliepimai, laukiantys patvirtinimo</h3><div className="review-grid">{pending.map((review) => <article className="review-card pending-card" key={review.id}><span className="category-chip">Laukiantis patvirtinimo</span><div className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>{review.comment}</p><div className="review-author"><span>{review.user?.name}</span><small>{review.product?.title}</small></div><div className="card-actions"><button className="primary-button" onClick={() => setApproval('review', review.id, true)}>Patvirtinti</button><button className="icon-button danger" onClick={() => deleteItem('review', review.id)}>{icons.trash}</button></div></article>)}</div></div>}
    <div className="review-grid">{reviews.length === 0 && <div className="empty-state">{icons.star}<span>Patvirtintų atsiliepimų dar nėra.</span></div>}{reviews.map((review) => <article className="review-card clickable" key={review.id} {...linkProps(review)}><div className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>{review.comment}</p><div className="review-author"><span>{review.user?.name || 'Pirkėjas'}</span><small>{review.product?.title || `Produktas #${review.product_id}`}</small></div>{(user?.role === 'admin' || review.user_id === user?.id) && <div className="card-actions" {...stop}><button className="icon-button" aria-label="Redaguoti atsiliepimą" onClick={() => openEdit('review', review)}>{icons.edit}</button><button className="icon-button danger" onClick={() => deleteItem('review', review.id)}>{icons.trash}</button></div>}</article>)}</div>
  </>;
}

function UserSection({ api, users, setUsers, notify }) {
  const updateBlock = async (item) => {
    try {
      await api(`/users/${item.id}/blocked`, { method: 'PATCH', body: JSON.stringify({ is_blocked: !item.is_blocked }) });
      setUsers((current) => current.map((user) => user.id === item.id ? { ...user, is_blocked: !item.is_blocked } : user));
      notify(item.is_blocked ? 'Naudotojas atblokuotas' : 'Naudotojas užblokuotas');
    } catch (error) {
      notify(error.message, 'error');
    }
  };
  const removeUser = async (item) => {
    try {
      await api(`/users/${item.id}`, { method: 'DELETE' });
      setUsers((current) => current.filter((user) => user.id !== item.id));
      notify('Naudotojas pašalintas');
    } catch (error) {
      notify(error.message, 'error');
    }
  };
  return <div className="user-grid">{users.length === 0 && <div className="empty-state">{icons.user}<span>Naudotojų nerasta.</span></div>}{users.map((item) => <article className="review-card user-card" key={item.id}><div className="review-author"><span>{item.name}</span><small>{item.email}</small></div><div className="user-meta"><span>Rolė: {item.role}</span><span className={item.is_blocked ? 'status-blocked' : 'status-active'}>{item.is_blocked ? 'Užblokuota' : 'Aktyvi'}</span></div>{item.role !== 'admin' && <div className="card-actions"><button className="primary-button" onClick={() => updateBlock(item)}>{item.is_blocked ? 'Atblokuoti' : 'Blokuoti'}</button><button className="icon-button danger" onClick={() => removeUser(item)}>{icons.trash}</button></div>}</article>)}</div>;
}

const appRoot = document.getElementById('app');
if (appRoot) {
  createRoot(appRoot).render(<React.StrictMode><App /></React.StrictMode>);
}

function App() {
  const [accessToken, setAccessToken] = useState(localStorage.getItem('access_token'));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('refresh_token'));
  const [user, setUser] = useState(readStored('user'));
  const [section, setSection] = useState('categories');
  const [menuOpen, setMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [productPage, setProductPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => setToast(null), 4000);
  };

  const saveAuth = (data) => {
    setAccessToken(data.access_token);
    setRefreshToken(data.refresh_token);
    setUser(data.user);
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    localStorage.setItem('user', JSON.stringify(data.user));
  };

  const clearAuth = () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  };

  const api = async (path, options = {}) => {
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    let response = await fetch(`${apiBase}${path}`, { ...options, headers });
    if (response.status === 401 && refreshToken) {
      try {
        const refreshResponse = await fetch(`${apiBase}/auth/refresh`, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!refreshResponse.ok) throw new Error();
        const refreshed = await refreshResponse.json();
        saveAuth(refreshed);
        headers.Authorization = `Bearer ${refreshed.access_token}`;
        response = await fetch(`${apiBase}${path}`, { ...options, headers });
      } catch {
        // Nepavyko atnaujinti sesijos (pasibaigė arba paskyra užblokuota): atsijungiama ir bandoma be žetono
        clearAuth();
        delete headers.Authorization;
        response = await fetch(`${apiBase}${path}`, { ...options, headers });
      }
    }
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (response.status === 403 && data.message === 'Ši paskyra užblokuota') clearAuth();
    if (!response.ok) throw new Error(data.message || 'Operacija nepavyko');
    return data;
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        if (section === 'categories') {
          const data = await api('/categories?per_page=100');
          if (active) setCategories(data.data || data);
        }
        if (section === 'products') {
          const categoryQuery = categoryFilter ? `&category_id=${categoryFilter}` : '';
          const districtQuery = districtFilter ? `&district=${encodeURIComponent(districtFilter)}` : '';
          const data = await api(`/products?per_page=12&page=${productPage}${categoryQuery}${districtQuery}`);
          if (active) {
            setProducts(data.data || data);
            setPagination(data.last_page ? data : null);
          }
        }
        if (section === 'reviews') {
          const data = await api('/reviews?per_page=100');
          if (active) setReviews(data.data || data);
        }
        if (section === 'users') {
          const data = await api('/users?per_page=100');
          if (active) setUsers(data.data || data);
        }
      } catch (error) {
        notify(error.message, 'error');
      }
    };
    load();
    return () => { active = false; };
  }, [section, categoryFilter, districtFilter, productPage, accessToken, refreshKey]);

  useEffect(() => {
    if (categories.length === 0) {
      api('/categories?per_page=100').then((data) => setCategories(data.data || data)).catch(() => {});
    }
  }, []);

  const logout = async () => {
    try {
      await api('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    } catch {}
    clearAuth();
    notify('Atsijungta');
  };

  const canCreate = () => {
    if (!user) return false;
    if (section === 'categories') return user.role === 'admin';
    if (section === 'products') return ['admin', 'farmer'].includes(user.role);
    return false;
  };

  const openAuth = (mode = 'login') => setModal({ type: 'auth', mode });

  const submitAuth = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const data = await api(modal.mode === 'login' ? '/auth/login' : '/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      saveAuth(data);
      setModal(null);
      notify(modal.mode === 'login' ? 'Prisijungta sėkmingai' : 'Paskyra sukurta');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const deleteItem = async (type, id) => {
    setModal({
      type: 'confirm',
      title: 'Ištrinti įrašą',
      text: 'Ar tikrai norite ištrinti šį įrašą?',
      submitLabel: 'Ištrinti',
      action: async () => {
        try {
          const path = type === 'category' ? `/categories/${id}` : type === 'product' ? `/products/${id}` : `/reviews/${id}`;
          await api(path, { method: 'DELETE' });
          setModal(null);
          notify('Įrašas ištrintas');
          setRefreshKey((current) => current + 1);
          setProductPage(1);
        } catch (error) {
          notify(error.message, 'error');
        }
      },
    });
  };

  const openCreate = () => setModal({ type: section === 'categories' ? 'category' : 'product', item: null });
  const openEdit = (type, item) => setModal({ type, item });

  const submitCategory = async (event) => {
    event.preventEvent?.();
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await api(modal.item ? `/categories/${modal.item.id}` : '/categories', {
        method: modal.item ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      setModal(null);
      notify(modal.item ? 'Kategorija atnaujinta' : 'Kategorija sukurta');
      setRefreshKey((current) => current + 1);
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      let path = modal.item ? `/products/${modal.item.id}` : '/products';
      if (modal.item) form.append('_method', 'PUT');
      await api(path, { method: 'POST', body: form });
      setModal(null);
      notify(modal.item ? (user?.role === 'admin' ? 'Produktas atnaujintas' : 'Produktas atnaujintas ir pateiktas patvirtinti') : 'Produktas pateiktas patvirtinti');
      setRefreshKey((current) => current + 1);
      setProductPage(1);
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const submitReview = async (event, productId) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    payload.rating = Number(payload.rating);
    try {
      if (modal.item) {
        await api(`/reviews/${modal.item.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api(`/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify(payload) });
      }
      setModal(null);
      notify(modal.item ? 'Atsiliepimas atnaujintas ir pateiktas patvirtinti' : 'Atsiliepimas pateiktas patvirtinti');
      setRefreshKey((current) => current + 1);
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const openProduct = async (productId) => {
    try {
      const [product, productReviews] = await Promise.all([
        api(`/products/${productId}`),
        api(`/products/${productId}/reviews`),
      ]);
      setModal({ type: 'productDetail', product, reviews: productReviews || [] });
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const openReviews = async (product) => {
    try {
      const data = await api(`/products/${product.id}/reviews`);
      setModal({ type: 'reviews', product, reviews: data });
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const setApproval = async (type, id, approved) => {
    try {
      await api(`/${type === 'product' ? 'products' : 'reviews'}/${id}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ is_approved: approved }),
      });
      notify(type === 'product' ? 'Produktas patvirtintas' : 'Atsiliepimas patvirtintas');
      setRefreshKey((current) => current + 1);
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const loadPending = async (type) => {
    try {
      return await api(`/admin/${type}/pending?per_page=100`);
    } catch {
      return null;
    }
  };

  const title = { categories: 'Kategorijos', products: 'Produktai', reviews: 'Atsiliepimai', users: 'Naudotojai' }[section];
  const eyebrow = {
    categories: 'PRODUKCINĖS KATEGORIJOS',
    products: 'VIETINĖ PRODUKCIJA',
    reviews: 'PIRKĖJŲ NUOMONĖ',
    users: 'SISTEMOS VALDYMAS',
  }[section];

  return (
    <>
      <header className="site-header">
        <button className="brand" onClick={() => setSection('categories')}><span className="brand-mark">{icons.leaf}</span><span><strong>Ūkio</strong> Gėrybės</span></button>
        <button className="menu-toggle" aria-label="Atverti meniu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{icons.menu}</button>
        <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
          {[['categories','grid','Kategorijos'],['products','basket','Produktai'],['reviews','star','Atsiliepimai'], ...(user?.role === 'admin' ? [['users','user','Naudotojai']] : [])].map(([key, icon, label]) =>
            <button key={key} className={`nav-item ${section === key ? 'active' : ''}`} onClick={() => { setSection(key); setMenuOpen(false); }}>{icons[icon]}<span>{label}</span></button>
          )}
        </nav>
        <div className="header-actions">
          {user ? <><button className="profile-button" onClick={() => setModal({ type: 'profile' })}>{icons.user}<span>{user.name}</span></button><button className="text-button" onClick={logout}>Atsijungti</button></> : <button className="primary-button" onClick={() => openAuth('login')}>Prisijungti</button>}
        </div>
      </header>
      <main>
        <section className="hero">
          <div><span className="eyebrow">LIETUVOS VIETINIAI ŪKIAI</span><h1>Šviežia produkcija tiesiai iš ūkio</h1><p>Atraskite prasmingus skonius, vietinius ūkininkus ir sezonines gėrybes.</p></div>
          <div className="hero-art" role="img" aria-label="Laukinė žolė ir švieži produktai"><span className="hero-badge">{icons.leaf}<b>100%</b><small>vietiška</small></span></div>
        </section>
        <section className="content-shell">
          <div className="section-heading">
            <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
            {canCreate() && <button className="primary-button" onClick={openCreate}>{icons.plus}<span>Pridėti</span></button>}
          </div>
          {section === 'categories' && <CategoryGrid categories={categories} user={user} openEdit={openEdit} deleteItem={deleteItem} openCategory={(category) => { setCategoryFilter(String(category.id)); setProductPage(1); setSection('products'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}/>}
          {section === 'products' && <ProductSection {...{api, user, categories, setCategories, products, setProducts, categoryFilter, setCategoryFilter, districtFilter, setDistrictFilter, productPage, setProductPage, pagination, openCreate, openEdit, deleteItem, openReviews, setModal, notify, setApproval, loadPending, openAuth}} />}
          {section === 'reviews' && <ReviewSection {...{api, user, reviews, setModal, openEdit, deleteItem, loadPending, setApproval, openProduct}} />}
          {section === 'users' && <UserSection {...{api, users, setUsers, notify}} />}
        </section>
      </main>
      <footer className="site-footer"><div className="brand footer-brand"><span className="brand-mark">{icons.leaf}</span><span><strong>Ūkio</strong> Gėrybės</span></div><p>Vietinės gėrybės – nuo mūsų ūkio iki jūsų stalo.</p><span>© 2026 Ūkio Gėrybės</span></footer>
      {toast && <div className="toast-region"><div className={`toast ${toast.type}`}>{toast.message}</div></div>}
      {modal?.type === 'auth' && <AuthModal mode={modal.mode} onClose={() => setModal(null)} onSubmit={submitAuth} setMode={(mode) => setModal({ type: 'auth', mode })}/>}
      {modal?.type === 'category' && <CategoryModal item={modal.item} onClose={() => setModal(null)} onSubmit={submitCategory}/>}
      {modal?.type === 'product' && <ProductModal item={modal.item} categories={categories} onClose={() => setModal(null)} onSubmit={submitProduct}/>}
      {modal?.type === 'review' && <Modal title={modal.item ? 'Redaguoti atsiliepimą' : `Atsiliepimas: ${modal.product.title}`} submitLabel={modal.item ? 'Išsaugoti' : 'Paskelbti atsiliepimą'} onClose={() => setModal(null)} onSubmit={(event) => submitReview(event, modal.product?.id)}><ReviewForm item={modal.item}/></Modal>}
      {modal?.type === 'productDetail' && <Modal title={modal.product.title} submitLabel="Uždaryti" onClose={() => setModal(null)} onSubmit={(event) => { event.preventDefault(); setModal(null); }}><div className="product-detail">{modal.product.image_url && <img className="product-detail-image" src={modal.product.image_url} alt={modal.product.title}/>}<span className="category-chip">{modal.product.category?.title || 'Produktas'}</span><p>{modal.product.description || 'Šviežia vietinė produkcija.'}</p><div className="product-meta"><strong>Kaina: {Number(modal.product.price).toFixed(2)} €/{modal.product.stock_unit || 'vnt.'}</strong></div>{modal.product.farmer && <div className="farmer-meta"><b>{modal.product.farmer.name}</b><span>{modal.product.farmer.district}</span>{modal.product.farmer.phone && <a href={`tel:${modal.product.farmer.phone}`}>{modal.product.farmer.phone}</a>}<small>{modal.product.farmer.address}</small></div>}<h3 className="product-detail-subtitle">Atsiliepimai ({modal.reviews.length})</h3><div className="review-list">{modal.reviews.length ? modal.reviews.map((review) => <article className="modal-review" key={review.id}><b className="modal-review-author">{review.user?.name || 'Pirkėjas'}</b><div className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>{review.comment}</p></article>) : <p>Šis produktas dar neturi patvirtintų atsiliepimų.</p>}</div></div></Modal>}
      {modal?.type === 'reviews' && <Modal title={`Atsiliepimai: ${modal.product.title}`} submitLabel="Uždaryti" onClose={() => setModal(null)} onSubmit={(event) => { event.preventDefault(); setModal(null); }}><div className="review-list">{modal.reviews.length ? modal.reviews.map((review) => <article className="modal-review" key={review.id}><b className="modal-review-author">{review.user?.name || 'Pirkėjas'}</b><div className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>{review.comment}</p></article>) : <p>Šis produktas dar neturi patvirtintų atsiliepimų.</p>}</div></Modal>}
      {modal?.type === 'profile' && <ProfileModal user={user} api={api} onSaved={(nextUser) => { setUser(nextUser); localStorage.setItem('user', JSON.stringify(nextUser)); setModal(null); notify('Profilis atnaujintas'); }} onClose={() => setModal(null)} notify={notify}/>}
      {modal?.type === 'confirm' && <Modal title={modal.title} submitLabel={modal.submitLabel} onClose={() => setModal(null)} onSubmit={(event) => { event.preventDefault(); modal.action(); }}><p>{modal.text}</p></Modal>}
    </>
  );
}
