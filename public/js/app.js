const apiBase = '/api/v1';

const state = {
  accessToken: localStorage.getItem('access_token'),
  refreshToken: localStorage.getItem('refresh_token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  section: 'categories',
  categories: [],
  products: [],
  reviews: [],
  categoryFilter: '',
  districtFilter: '',
  productPage: 1,
  users: [],
};

const icons = {
  leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 3.2C14.7 3.3 9.1 5 6.2 8.1c-2.7 2.9-2.1 7.3.6 9.3 2.7 2 7.1.9 9.3-2.3 2.5-3.6 3.7-8.1 4.7-11.9ZM5.1 20.9c2.9-5.5 6.6-8.9 11.6-12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  basket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-1.5 10h-13L4 9Zm4 0 4-6 4 6M8 13v3m4-3v3m4-3v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.5-4.3 3.2-7 8-7s7.5 2.7 8 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.8 2.8 0 0 0-4-4L4 16v4Zm9-13 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[character]);
}

async function api(path, options = {}) {
  const headers = { 'Accept': 'application/json', ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (state.accessToken) headers.Authorization = `Bearer ${state.accessToken}`;

  let response = await fetch(`${apiBase}${path}`, { ...options, headers });
  if (response.status === 401 && state.refreshToken) {
    const refreshed = await refreshToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${state.accessToken}`;
      response = await fetch(`${apiBase}${path}`, { ...options, headers });
    }
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Operacija nepavyko');
  return data;
}

async function refreshToken() {
  try {
    const response = await fetch(`${apiBase}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh_token: state.refreshToken }),
    });
    if (!response.ok) throw new Error();
    saveAuth(await response.json());
    return true;
  } catch {
    clearAuth();
    return false;
  }
}

function saveAuth(data) {
  state.accessToken = data.access_token;
  state.refreshToken = data.refresh_token;
  state.user = data.user;
  localStorage.setItem('access_token', state.accessToken);
  localStorage.setItem('refresh_token', state.refreshToken);
  localStorage.setItem('user', JSON.stringify(state.user));
  render();
}

function clearAuth() {
  state.accessToken = null;
  state.refreshToken = null;
  state.user = null;
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
  render();
}

function render() {
  document.getElementById('app').innerHTML = `
    <header class="site-header">
      <button class="brand" data-action="section" data-section="categories" aria-label="Pagrindinis puslapis">
        <span class="brand-mark">${icons.leaf}</span>
        <span><strong>Ūkio</strong> Gėrybės</span>
      </button>
      <button class="menu-toggle" aria-label="Atverti meniu" aria-expanded="false">${icons.menu}</button>
      <nav class="main-nav" aria-label="Pagrindinis meniu">
        ${navItem('categories', 'grid', 'Kategorijos')}
        ${navItem('products', 'basket', 'Produktai')}
        ${navItem('reviews', 'star', 'Atsiliepimai')}
        ${state.user?.role === 'admin' ? navItem('users', 'user', 'Naudotojai') : ''}
      </nav>
      <div class="header-actions">
        ${state.user
          ? `<button class="profile-button" data-action="profile">${icons.user}<span>${escapeHtml(state.user.name)}</span></button>
             <button class="text-button" data-action="logout">Atsijungti</button>`
          : `<button class="primary-button" data-action="auth">Prisijungti</button>`}
      </div>
    </header>
    <main>
      <section class="hero">
        <div>
          <span class="eyebrow">LIETUVOS VIETINIAI ŪKIAI</span>
          <h1>Šviežia produkcija tiesiai iš ūkio</h1>
          <p>Atraskite prasmingus skonius, vietinius ūkininkus ir sezonines gėrybes.</p>
        </div>
        <div class="hero-art" role="img" aria-label="Laukinė žolė ir švieži produktai">
          <span class="hero-badge">${icons.leaf}<b>100%</b><small>vietiška</small></span>
        </div>
      </section>
      <section class="content-shell">
        <div class="section-heading">
          <div>
            <span class="eyebrow" id="section-kicker">MŪSŲ ASORTIMENTAS</span>
            <h2 id="section-title">${sectionTitle()}</h2>
          </div>
          ${canCreateCurrent() ? `<button class="primary-button" data-action="create">${icons.plus}<span>Pridėti</span></button>` : ''}
        </div>
        <div id="section-content" class="loading-state">Kraunami duomenys…</div>
      </section>
    </main>
    <footer class="site-footer">
      <div class="brand footer-brand"><span class="brand-mark">${icons.leaf}</span><span><strong>Ūkio</strong> Gėrybės</span></div>
      <p>Vietinės gėrybės – nuo mūsų ūkio iki jūsų stalo.</p>
      <span>© 2026 Ūkio Gėrybės</span>
    </footer>
    <div id="toast-region" class="toast-region"></div>
  `;
  bindGlobalEvents();
  loadSection();
}

function navItem(section, icon, label) {
  return `<button class="nav-item ${state.section === section ? 'active' : ''}" data-action="section" data-section="${section}">
    ${icons[icon]}<span>${label}</span>
  </button>`;
}

function sectionTitle() {
  return { categories: 'Kategorijos', products: 'Produktai', reviews: 'Atsiliepimai', users: 'Naudotojai' }[state.section];
}

function canCreateCurrent() {
  if (!state.user) return false;
  if (state.section === 'categories') return state.user.role === 'admin';
  if (state.section === 'products') return ['admin', 'farmer'].includes(state.user.role);
  return false;
}

function bindGlobalEvents() {
  document.querySelectorAll('[data-action]').forEach((element) => {
    element.addEventListener('click', () => {
      const action = element.dataset.action;
      if (action === 'section') {
        state.section = element.dataset.section;
        document.querySelector('.main-nav')?.classList.remove('open');
        render();
      }
      if (action === 'auth') openAuthModal();
      if (action === 'logout') logout();
      if (action === 'create') openCreateModal();
      if (action === 'profile') showProfile();
    });
  });

  document.querySelector('.menu-toggle')?.addEventListener('click', (event) => {
    const nav = document.querySelector('.main-nav');
    nav.classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', nav.classList.contains('open'));
  });
}

async function loadSection() {
  const content = document.getElementById('section-content');
  try {
    if (state.section === 'categories') {
      const data = await api('/categories?per_page=100');
      state.categories = data.data || data;
      content.innerHTML = `<div class="category-grid">${state.categories.map(categoryCard).join('') || emptyState()}</div>`;
    }
    if (state.section === 'products') {
      await ensureCategories();
      const query = state.categoryFilter ? `&category_id=${state.categoryFilter}` : '';
      const districtQuery = state.districtFilter ? `&district=${encodeURIComponent(state.districtFilter)}` : '';
      const data = await api(`/products?per_page=12&page=${state.productPage}${query}${districtQuery}`);
      state.products = data.data || data;
      let moderation = '';
      if (state.user?.role === 'admin') {
        try {
          const pending = await api('/admin/products/pending?per_page=100');
          const pendingItems = pending.data || pending;
          if (pendingItems.length) {
            moderation = `<div class="pending-block"><h3>Įvertinti skelbimai</h3><div class="product-grid">${pendingItems.map(pendingProductCard).join('')}</div></div>`;
          }
        } catch {}
      } else if (state.user?.role === 'farmer') {
        try {
          const dashboard = await api(`/farmers/${state.user.id}/dashboard`);
          const ownProducts = dashboard.products || [];
          if (ownProducts.length) {
            moderation = `<div class="pending-block"><h3>Jūsų skelbimai</h3><div class="product-grid">${ownProducts.map((product) => `<article class="product-card"><div class="product-card-body"><span class="category-chip">${product.is_approved ? 'Patvirtinta' : 'Laukiama patvirtinimo'}</span><h3>${escapeHtml(product.title)}</h3><p>${escapeHtml(product.description || '')}</p><div class="product-meta"><strong>Kaina: ${Number(product.price).toFixed(2)} €/${escapeHtml(product.stock_unit || 'vnt.')}</strong><span>Likutis: ${product.stock} ${escapeHtml(product.stock_unit || 'vnt.')}</span></div></div></article>`).join('')}</div></div>`;
          }
        } catch {}
      }
      content.innerHTML = `
        <div class="filter-row">
          <label for="category-filter">Filtruoti kategoriją</label>
          <select id="category-filter" class="field">
            <option value="">Visos kategorijos</option>
            ${state.categories.map((category) => `<option value="${category.id}" ${String(state.categoryFilter) === String(category.id) ? 'selected' : ''}>${escapeHtml(category.title)}</option>`).join('')}
          </select>
          <label for="district-filter">Rajonas
            <input id="district-filter" class="field" type="search" value="${escapeHtml(state.districtFilter)}" placeholder="Pvz., Kėdainių raj.">
          </label>
        </div>
        ${moderation}
        <div class="product-grid">${state.products.map(productCard).join('') || emptyState()}</div>
        ${renderPagination(data)}`;
      document.getElementById('category-filter').addEventListener('change', (event) => {
        state.categoryFilter = event.target.value;
        state.productPage = 1;
        loadSection();
      });
      document.getElementById('district-filter').addEventListener('input', (event) => {
        state.districtFilter = event.target.value;
        state.productPage = 1;
        clearTimeout(window.districtFilterTimer);
        window.districtFilterTimer = setTimeout(loadSection, 400);
      });
    }
    if (state.section === 'reviews') {
      await ensureProducts();
      const data = await api('/reviews?per_page=100');
      state.reviews = data.data || data;
      let moderation = '';
      if (state.user?.role === 'admin') {
        try {
          const pending = await api('/admin/reviews/pending?per_page=100');
          const pendingItems = pending.data || pending;
          if (pendingItems.length) {
            moderation = `<div class="pending-block"><h3>Patvirtinti atsiliepimai</h3><div class="review-grid">${pendingItems.map(pendingReviewCard).join('')}</div></div>`;
          }
        } catch {}
      }
      content.innerHTML = `${moderation}<div class="review-grid">${state.reviews.map(reviewCard).join('') || emptyState()}</div>`;
    }
    if (state.section === 'users') {
      const data = await api('/users?per_page=100');
      state.users = data.data || data;
      content.innerHTML = `<div class="user-grid">${state.users.map(userCard).join('') || emptyState()}</div>`;
    }
  } catch (error) {
    content.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
  bindCardActions();
  ensureCategories();
}

async function ensureCategories() {
  if (!state.categories.length) {
    try {
      const data = await api('/categories?per_page=100');
      state.categories = data.data || data;
    } catch {}
  }
}

async function ensureProducts() {
  if (!state.products.length) {
    try {
      const data = await api('/products?per_page=100');
      state.products = data.data || data;
    } catch {}
  }
}

const images = [
  'https://images.unsplash.com/photo-1506484382973-65ce2a3d70fc?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=700&q=80',
];

function categoryCard(category, index) {
  return `<article class="category-card">
    <img src="${images[index % images.length]}" alt="${escapeHtml(category.title)}" loading="lazy">
    <div class="category-card-body">
      <span class="count">${category.products_count ?? 0} produktai</span>
      <h3>${escapeHtml(category.title)}</h3>
      <p>${escapeHtml(category.description || 'Vietinės ūkininkų gėrybės.')}</p>
      ${cardActions('category', category)}
    </div>
  </article>`;
}

function productCard(product, index) {
  const farmer = product.farmer;
  const imageSource = product.image_url || images[(product.category_id + index) % images.length];
  return `<article class="product-card">
    <div class="product-image-wrap"><img src="${escapeHtml(imageSource)}" alt="${escapeHtml(product.title)}" loading="lazy"></div>
    <div class="product-card-body">
      <span class="category-chip">${escapeHtml(product.category?.title || 'Produktas')}</span>
      <h3>${escapeHtml(product.title)}</h3>
      <p>${escapeHtml(product.description || 'Šviežia vietinė produkcija.')}</p>
      <div class="product-meta"><strong>Kaina: ${Number(product.price).toFixed(2)} €/${escapeHtml(product.stock_unit || 'vnt.')}</strong><span>Likutis: ${product.stock} ${escapeHtml(product.stock_unit || 'vnt.')}</span></div>
      ${farmer ? `<div class="farmer-meta"><b>${escapeHtml(farmer.name)}</b><span>${escapeHtml(farmer.district || '')}</span>${farmer.phone ? `<a href="tel:${escapeHtml(farmer.phone)}">${escapeHtml(farmer.phone)}</a>` : ''}${farmer.address ? `<small>${escapeHtml(farmer.address)}</small>` : ''}</div>` : ''}
      ${state.user ? `<button class="review-button" data-review-product-id="${product.id}" data-review-product-title="${escapeHtml(product.title)}">Palikti atsiliepimą</button>` : ''}
      <button class="review-button secondary" data-view-reviews-id="${product.id}" data-view-reviews-title="${escapeHtml(product.title)}">Peržiūrėti atsiliepimus</button>
      ${cardActions('product', product)}
    </div>
  </article>`;
}

function pendingProductCard(product) {
  return `<article class="product-card pending-card">
    <div class="product-card-body">
      <span class="category-chip">Tikrinamas skelbimas</span>
      <h3>${escapeHtml(product.title)}</h3>
      <p>${escapeHtml(product.description || '')}</p>
      <div class="product-meta"><strong>Kaina: ${Number(product.price).toFixed(2)} €/${escapeHtml(product.stock_unit || 'vnt.')}</strong><span>Likutis: ${product.stock} ${escapeHtml(product.stock_unit || 'vnt.')}</span></div>
      <div class="card-actions">
        <button class="primary-button" data-approve-id="${product.id}">Patvirtinti</button>
        <button class="icon-button danger" data-card-action="delete" data-type="product" data-id="${product.id}" aria-label="Atmesti">${icons.trash}</button>
      </div>
    </div>
  </article>`;
}

function userCard(user) {
  return `<article class="review-card user-card">
    <div class="review-author">
      <span>${escapeHtml(user.name)}</span>
      <small>${escapeHtml(user.email)}</small>
    </div>
    <div class="user-meta">
      <span>Rolė: ${escapeHtml(user.role)}</span>
      <span class="${user.is_blocked ? 'status-blocked' : 'status-active'}">${user.is_blocked ? 'Užblokuota' : 'Aktyvi'}</span>
    </div>
    ${user.role !== 'admin' ? `<div class="card-actions">
      <button class="primary-button" data-user-block-id="${user.id}" data-is-blocked="${user.is_blocked ? 'true' : 'false'}">${user.is_blocked ? 'Atblokuoti' : 'Blokuoti'}</button>
      <button class="icon-button danger" data-user-delete-id="${user.id}" aria-label="Šalinti naudotoją">${icons.trash}</button>
    </div>` : ''}
  </article>`;
}

function renderPagination(data) {
  if (!data || typeof data.last_page !== 'number' || data.last_page <= 1) return '';
  const pages = [];
  for (let page = 1; page <= data.last_page; page += 1) {
    pages.push(`<button class="page-button ${page === data.current_page ? 'active' : ''}" data-product-page="${page}" ${page === data.current_page ? 'aria-current="page"' : ''}>${page}</button>`);
  }
  return `<nav class="pagination" aria-label="Produktų puslapiai">
    <button class="page-button" data-product-page="${Math.max(1, data.current_page - 1)}" ${data.current_page === 1 ? 'disabled' : ''}>Ankstesnis</button>
    ${pages.join('')}
    <button class="page-button" data-product-page="${Math.min(data.last_page, data.current_page + 1)}" ${data.current_page === data.last_page ? 'disabled' : ''}>Kitas</button>
  </nav>`;
}

function pendingReviewCard(review) {
  const rating = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
  return `<article class="review-card pending-card">
    <span class="category-chip">Laukiantis patvirtinimo</span>
    <div class="review-stars" aria-label="${review.rating} iš 5">${rating}</div>
    <p>${escapeHtml(review.comment)}</p>
    <div class="review-author">
      <span>${escapeHtml(review.user?.name || 'Pirkėjas')}</span>
      <small>${escapeHtml(review.product?.title || `Produktas #${review.product_id}`)}</small>
    </div>
    <div class="card-actions">
      <button class="primary-button" data-review-approve-id="${review.id}">Patvirtinti</button>
      <button class="icon-button danger" data-card-action="delete" data-type="review" data-id="${review.id}" aria-label="Atmesti">${icons.trash}</button>
    </div>
  </article>`;
}

function reviewCard(review) {
  const rating = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
  return `<article class="review-card">
    <div class="review-stars" aria-label="${review.rating} iš 5">${rating}</div>
    <p>${escapeHtml(review.comment)}</p>
    <div class="review-author">
      <span>${escapeHtml(review.user?.name || 'Pirkėjas')}</span>
      <small>${escapeHtml(review.product?.title || `Produktas #${review.product_id}`)}</small>
    </div>
    ${cardActions('review', review)}
  </article>`;
}

function cardActions(type, item) {
  if (!state.user) return '';
  const owns = type === 'review'
    ? item.user_id === state.user.id
    : type === 'product'
      ? item.user_id === state.user.id
      : false;
  const canManage = state.user.role === 'admin' || (type === 'product' && state.user.role === 'farmer' && owns) || (type === 'review' && owns);
  if (type === 'category' && state.user.role !== 'admin') return '';
  if (!canManage && type !== 'review') return '';
  if (!canManage) return '';
  return `<div class="card-actions">
    <button class="icon-button" data-card-action="edit" data-type="${type}" data-id="${item.id}" aria-label="Redaguoti">${icons.edit}</button>
    <button class="icon-button danger" data-card-action="delete" data-type="${type}" data-id="${item.id}" aria-label="Ištrinti">${icons.trash}</button>
  </div>`;
}

function bindCardActions() {
  document.querySelectorAll('[data-card-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const { type, id } = button.dataset;
      const action = button.dataset.cardAction;
      if (action === 'edit') openEditModal(type, id);
      if (action === 'delete') deleteItem(type, id);
    });
  });
  document.querySelectorAll('[data-approve-id]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await api(`/products/${button.dataset.approveId}/approval`, {
          method: 'PATCH',
          body: JSON.stringify({ is_approved: true }),
        });
        toast('Produktas patvirtintas');
        await loadSection();
      } catch (error) {
        toast(error.message, 'error');
      }
    });
  });
  document.querySelectorAll('[data-review-product-id]').forEach((button) => {
    button.addEventListener('click', () => openReviewModal(
      Number(button.dataset.reviewProductId),
      button.dataset.reviewProductTitle,
    ));
  });
  document.querySelectorAll('[data-review-approve-id]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await api(`/reviews/${button.dataset.reviewApproveId}/approval`, {
          method: 'PATCH',
          body: JSON.stringify({ is_approved: true }),
        });
        toast('Atsiliepimas patvirtintas');
        await loadSection();
      } catch (error) {
        toast(error.message, 'error');
      }
    });
  });
  document.querySelectorAll('[data-view-reviews-id]').forEach((button) => {
    button.addEventListener('click', () => openReviewsModal(
      Number(button.dataset.viewReviewsId),
      button.dataset.viewReviewsTitle,
    ));
  });
  document.querySelectorAll('[data-product-page]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      state.productPage = Number(button.dataset.productPage);
      loadSection();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  document.querySelectorAll('[data-user-block-id]').forEach((button) => {
    button.addEventListener('click', async () => {
      const isBlocked = button.dataset.isBlocked !== 'true';
      try {
        await api(`/users/${button.dataset.userBlockId}/blocked`, {
          method: 'PATCH',
          body: JSON.stringify({ is_blocked: isBlocked }),
        });
        toast(isBlocked ? 'Naudotojas užblokuotas' : 'Naudotojas atblokuotas');
        await loadSection();
      } catch (error) {
        toast(error.message, 'error');
      }
    });
  });
  document.querySelectorAll('[data-user-delete-id]').forEach((button) => {
    button.addEventListener('click', () => deleteUser(button.dataset.userDeleteId));
  });
}

function emptyState() {
  return `<div class="empty-state">${icons.leaf}<p>Šioje skiltyje duomenų dar nėra.</p></div>`;
}

function openModal(title, body, submitLabel = 'Išsaugoti') {
  document.querySelector('.modal-backdrop')?.remove();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" role="presentation">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-header"><h2 id="modal-title">${escapeHtml(title)}</h2><button class="modal-close" aria-label="Uždaryti">×</button></div>
        <form id="modal-form">${body}<div class="modal-actions"><button type="button" class="text-button modal-cancel">Atšaukti</button><button type="submit" class="primary-button">${escapeHtml(submitLabel)}</button></div></form>
      </div>
    </div>`);
  const close = () => document.querySelector('.modal-backdrop')?.remove();
  document.querySelector('.modal-close').addEventListener('click', close);
  document.querySelector('.modal-cancel').addEventListener('click', close);
  document.querySelector('.modal-backdrop').addEventListener('click', (event) => {
    if (event.target.classList.contains('modal-backdrop')) close();
  });
  return close;
}

function openAuthModal(mode = 'login') {
  const close = openModal(mode === 'login' ? 'Prisijungimas' : 'Registracija', `
    ${mode === 'register' ? `<label>Vardas<input class="field" name="name" required autocomplete="name"></label>` : ''}
    <label>El. paštas<input class="field" name="email" type="email" required autocomplete="email"></label>
    <label>Slaptažodis<input class="field" name="password" type="password" minlength="8" required autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}"></label>
    ${mode === 'register' ? `
      <label>Pakartoti slaptažodį<input class="field" name="password_confirmation" type="password" minlength="8" required></label>
      <label>Rolė<select class="field" id="register-role" name="role"><option value="buyer">Pirkėjas</option><option value="farmer">Ūkininkas</option></select></label>
      <div id="farmer-details" hidden>
        <label>Telefono numeris<input class="field" name="phone" type="tel" maxlength="50"></label>
        <label>Ūkio adresas<input class="field" name="address" maxlength="255"></label>
        <label>Rajonas<input class="field" name="district" maxlength="100" placeholder="Pvz., Kėdainių raj."></label>
      </div>` : ''}
    <div class="auth-switch">${mode === 'login'
      ? 'Neturite paskyros? <button type="button" data-switch="register">Registruotis</button>'
      : 'Jau turite paskyrą? <button type="button" data-switch="login">Prisijungti</button>'}</div>
  `, mode === 'login' ? 'Prisijungti' : 'Registruotis');
  document.querySelector('[data-switch]')?.addEventListener('click', (event) => {
    close();
    openAuthModal(event.currentTarget.dataset.switch);
  });
  const registerRole = document.getElementById('register-role');
  if (registerRole) {
    const farmerDetails = document.getElementById('farmer-details');
    const toggleFarmerDetails = () => {
      const isFarmer = registerRole.value === 'farmer';
      farmerDetails.hidden = !isFarmer;
      farmerDetails.querySelectorAll('input').forEach((input) => {
        input.required = isFarmer;
      });
    };
    registerRole.addEventListener('change', toggleFarmerDetails);
    toggleFarmerDetails();
  }
  document.getElementById('modal-form').addEventListener('submit', async (event) => {
    event.preventEvent?.();
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const data = await api(mode === 'login' ? '/auth/login' : '/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      saveAuth(data);
      close();
      toast(mode === 'login' ? 'Prisijungta sėkmingai' : 'Paskyra sukurta');
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

async function openCreateModal() {
  if (state.section === 'reviews') await ensureProducts();
  openModalForType(state.section, null);
}

function openReviewModal(productId, productTitle) {
  if (!state.user) {
    openAuthModal();
    return;
  }
  const close = openModal(`Atsiliepimas: ${productTitle}`, `
    <label>Įvertinimas<select class="field" name="rating" required>
      ${[1,2,3,4,5].map((rating) => `<option value="${rating}">${rating} žvaigždutės</option>`).join('')}
    </select></label>
    <label>Komentaras<textarea class="field" name="comment" rows="5" required></textarea></label>
  `, 'Paskelbti atsiliepimą');
  document.getElementById('modal-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    payload.rating = Number(payload.rating);
    try {
      await api(`/products/${productId}/reviews`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      close();
      toast('Atsiliepimas pateiktas patvirtinti');
      await loadSection();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

async function openReviewsModal(productId, productTitle) {
  try {
    const reviews = await api(`/products/${productId}/reviews`);
    const body = reviews.length
      ? `<div class="review-list">${reviews.map((review) => `
          <article class="modal-review">
            <b class="modal-review-author">${escapeHtml(review.user?.name || 'Pirkėjas')}</b>
            <div class="review-stars" aria-label="${review.rating} iš 5">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
            <p>${escapeHtml(review.comment)}</p>
          </article>`).join('')}</div>`
      : '<p>Šis produktas dar neturi atsiliepimų.</p>';
    openModal(`Atsiliepimai: ${productTitle}`, body, 'Uždaryti');
    document.querySelector('#modal-form button[type="submit"]').addEventListener('click', (event) => {
      event.preventDefault();
      document.querySelector('.modal-backdrop')?.remove();
    });
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openEditModal(type, id) {
  openModalForType(type === 'category' ? 'categories' : type === 'product' ? 'products' : 'reviews', id);
}

function openModalForType(section, id) {
  const list = section === 'categories' ? state.categories : section === 'products' ? state.products : state.reviews;
  const item = id ? list.find((entry) => String(entry.id) === String(id)) : null;
  let body = '';
  let title = '';
  let path = '';
  let method = item ? 'PUT' : 'POST';

  if (section === 'categories') {
    title = item ? 'Redaguoti kategoriją' : 'Nauja kategorija';
    path = item ? `/categories/${item.id}` : '/categories';
    body = `
      <label>Pavadinimas<input class="field" name="title" required value="${escapeHtml(item?.title || '')}"></label>
      <label>Aprašymas<textarea class="field" name="description" rows="4">${escapeHtml(item?.description || '')}</textarea></label>`;
  } else if (section === 'products') {
    title = item ? 'Redaguoti produktą' : 'Naujas produktas';
    path = item ? `/products/${item.id}` : '/products';
    body = `
      <label>Pavadinimas<input class="field" name="title" required value="${escapeHtml(item?.title || '')}"></label>
      <label>Kategorija<select class="field" name="category_id" required>
        ${state.categories.map((category) => `<option value="${category.id}" ${String(item?.category_id) === String(category.id) ? 'selected' : ''}>${escapeHtml(category.title)}</option>`).join('')}
      </select></label>
      <div class="form-row">
        <label>Kaina/kiekio tipas, €<input class="field" name="price" type="number" min="0" step="0.01" required value="${item?.price || ''}"></label>
        <label>Likutis<input class="field" name="stock" type="number" min="0" step="1" required value="${item?.stock || ''}"></label>
      </div>
      <label>Kiekio tipas<select class="field" name="stock_unit" required>
        ${['kg','vnt.','l','pak.'].map((unit) => `<option value="${unit}" ${item?.stock_unit === unit ? 'selected' : ''}>${unit}</option>`).join('')}
      </select></label>
      <label>Produkto nuotrauka<input class="field" name="image" type="file" accept="image/jpeg,image/png,image/webp" ${item ? '' : 'required'}></label>
      <label>Aprašymas<textarea class="field" name="description" rows="4">${escapeHtml(item?.description || '')}</textarea></label>`;
  } else {
    title = item ? 'Redaguoti atsiliepimą' : 'Naujas atsiliepimas';
    path = item ? `/reviews/${item.id}` : null;
    body = `
      ${item ? '' : `<label>Produktas<select class="field" name="product_id" required>${state.products.map((product) => `<option value="${product.id}">${escapeHtml(product.title)}</option>`).join('')}</select></label>`}
      <label>Įvertinimas<select class="field" name="rating" required>${[1,2,3,4,5].map((rating) => `<option value="${rating}" ${Number(item?.rating) === rating ? 'selected' : ''}>${rating} žvaigždutės</option>`).join('')}</select></label>
      <label>Komentaras<textarea class="field" name="comment" rows="4" required>${escapeHtml(item?.comment || '')}</textarea></label>`;
  }

  const close = openModal(title, body);
  document.getElementById('modal-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    try {
      let requestPath = path;
      let requestBody;
      let requestMethod = method;

      if (section === 'products') {
        if (item) formData.append('_method', 'PUT');
        requestBody = formData;
        requestMethod = 'POST';
      } else {
        const payload = Object.fromEntries(formData.entries());
        if (payload.price) payload.price = Number(payload.price);
        if (payload.stock) payload.stock = Number(payload.stock);
        if (payload.category_id) payload.category_id = Number(payload.category_id);
        if (payload.rating) payload.rating = Number(payload.rating);
        if (payload.product_id) payload.product_id = Number(payload.product_id);
        if (section === 'reviews' && !item) requestPath = `/products/${payload.product_id}/reviews`;
        requestBody = JSON.stringify(payload);
      }

      await api(requestPath, {
        method: requestMethod,
        body: requestBody,
      });
      close();
      toast(item ? 'Duomenys atnaujinti' : 'Įrašas sukurtas');
      await loadSection();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

async function deleteUser(id) {
  const close = openModal('Šalinti naudotoją', '<p>Ar tikrai norite pašalinti šią paskyrą?</p>', 'Šalinti');
  document.getElementById('modal-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api(`/users/${id}`, { method: 'DELETE' });
      close();
      toast('Naudotojas pašalintas');
      await loadSection();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

async function deleteItem(type, id) {
  const close = openModal('Ištrinti įrašą', '<p>Ar tikrai norite ištrinti šį įrašą? Šio veiksmo anuliuoti negalima.</p>', 'Ištrinti');
  document.getElementById('modal-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const path = type === 'category' ? `/categories/${id}` : type === 'product' ? `/products/${id}` : `/reviews/${id}`;
    try {
      await api(path, { method: 'DELETE' });
      close();
      toast('Įrašas ištrintas');
      await loadSection();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

async function logout() {
  try {
    await api('/auth/logout', { method: 'POST', body: JSON.stringify({ refresh_token: state.refreshToken }) });
  } catch {}
  clearAuth();
  toast('Atsijungta');
}

function showProfile() {
  const farmerFields = state.user.role === 'farmer' ? `
    <label>Telefono numeris<input class="field" name="phone" type="tel" value="${escapeHtml(state.user.phone || '')}" required></label>
    <label>Adresas<input class="field" name="address" value="${escapeHtml(state.user.address || '')}" required></label>
    <label>Rajonas<input class="field" name="district" value="${escapeHtml(state.user.district || '')}" required placeholder="Pvz., Kėdainių raj."></label>
  ` : '';
  openModal('Naudotojo profilis', `
    <label>Vardas<input class="field" name="name" required value="${escapeHtml(state.user.name)}"></label>
    <dl class="profile-details">
      <dt>El. paštas</dt><dd>${escapeHtml(state.user.email)}</dd>
      <dt>Rolė</dt><dd>${escapeHtml(state.user.role)}</dd>
    </dl>
    ${farmerFields}
  `, 'Išsaugoti');
  document.getElementById('modal-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const user = await api('/users/me', { method: 'PUT', body: JSON.stringify(payload) });
      state.user = { ...state.user, ...user };
      localStorage.setItem('user', JSON.stringify(state.user));
      document.querySelector('.modal-backdrop')?.remove();
      render();
      toast('Profilis atnaujintas');
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

function toast(message, type = 'success') {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const element = document.createElement('div');
  element.className = `toast ${type}`;
  element.textContent = message;
  region.appendChild(element);
  setTimeout(() => element.remove(), 4000);
}

render();
