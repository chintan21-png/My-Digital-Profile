import { useState } from 'react';
import { ParticlesPreviewCanvas } from '../scene/ParticlesPreviewCanvas';

/**
 * Interactive dark-emerald visual previews tailored to Chintan Nakum's
 * three real projects (Bizconnect, Taskfyer, and Premier Zone).
 */

export function BizconnectPreview() {
  const [activeTab, setActiveTab] = useState('products');

  const panels = {
    products: {
      endpoint: 'GET /api/products',
      cacheKey: '["products", { page: 1 }]',
      rows: [
        { name: 'Storefront Catalog', meta: 'Reusable UI Cards' },
        { name: 'Category Filtering', meta: 'Cached Server State' },
        { name: 'Pagination Prefetch', meta: 'Zero Redundant Calls' },
      ],
    },
    cart: {
      endpoint: 'POST /api/cart/sync',
      cacheKey: '["cart", "active-session"]',
      rows: [
        { name: 'Optimistic Cart Update', meta: 'Instant UI Response' },
        { name: 'Variant & Qty State', meta: 'TanStack Query Cache' },
        { name: 'Checkout Validation', meta: 'Axios Interceptors' },
      ],
    },
    orders: {
      endpoint: 'GET /api/orders/history',
      cacheKey: '["orders", "user"]',
      rows: [
        { name: 'Order Summary View', meta: 'Real-Time Sync' },
        { name: 'Category State Tree', meta: 'Normalized Queries' },
        { name: 'Responsive Grid', meta: 'Tailwind CSS + Motion' },
      ],
    },
  };

  const current = panels[activeTab];

  return (
    <div className="project-sim">
      <div className="project-sim-topbar">
        <span className="project-sim-dot" />
        <span className="project-sim-route">{current.endpoint}</span>
        <span className="project-sim-badge">TanStack Query</span>
      </div>

      <div className="project-sim-body">
        <div className="project-sim-tabs" role="tablist" aria-label="Bizconnect store modules">
          {['products', 'cart', 'orders'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`project-sim-tab${activeTab === tab ? ' active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="project-sim-code">{current.cacheKey}</div>

        <div className="project-sim-rows">
          {current.rows.map((row) => (
            <div key={row.name} className="project-sim-row">
              <span>{row.name}</span>
              <em>{row.meta}</em>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TaskfyerPreview() {
  const [filter, setFilter] = useState('all');

  const tasks = [
    { title: 'JWT Auth & Role Guard', status: 'done', tag: 'MERN Security' },
    { title: 'Real-Time Task Updates', status: 'active', tag: 'Express + MongoDB' },
    { title: 'Admin Excel Export', status: 'active', tag: 'Reporting' },
  ];

  const visible = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="project-sim">
      <div className="project-sim-topbar">
        <span className="project-sim-dot" />
        <span className="project-sim-route">MERN · JWT Workspace</span>
        <span className="project-sim-badge">RBAC Enabled</span>
      </div>

      <div className="project-sim-body">
        <div className="project-sim-tabs" role="tablist" aria-label="Taskfyer status filter">
          {[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'In Progress' },
            { id: 'done', label: 'Completed' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={filter === opt.id}
              onClick={() => setFilter(opt.id)}
              className={`project-sim-tab${filter === opt.id ? ' active' : ''}`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="project-sim-rows">
          {visible.map((task) => (
            <div key={task.title} className="project-sim-row">
              <span>{task.title}</span>
              <em>{task.tag}</em>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PremierPreview({ reducedMotion }) {
  const [endpoint, setEndpoint] = useState('/api/v1/player');

  const endpoints = [
    { path: '/api/v1/player', note: 'Spring Boot + PostgreSQL Query' },
    { path: '/api/v1/player?team=...', note: 'Indexed Club & Role Lookup' },
    { path: '/ingest/csv-import', note: 'Batch Player Stats Parser' },
  ];

  const active = endpoints.find((e) => e.path === endpoint) || endpoints[0];

  return (
    <div className="project-sim project-sim--webgl">
      <div className="project-sim-canvas-bg">
        <ParticlesPreviewCanvas reducedMotion={reducedMotion} />
      </div>

      <div className="project-sim-overlay-hud">
        <div className="project-sim-topbar">
          <span className="project-sim-dot" />
          <span className="project-sim-route">{active.path}</span>
          <span className="project-sim-badge">Spring Boot</span>
        </div>

        <div className="project-sim-hud-bottom">
          <div className="project-sim-tabs" role="tablist" aria-label="Premier Zone REST endpoints">
            {endpoints.map((ep) => (
              <button
                key={ep.path}
                type="button"
                role="tab"
                aria-selected={endpoint === ep.path}
                onClick={() => setEndpoint(ep.path)}
                className={`project-sim-tab${endpoint === ep.path ? ' active' : ''}`}
              >
                {ep.path.replace('/api/v1', '').replace('/ingest', '')}
              </button>
            ))}
          </div>
          <div className="project-sim-code">{active.note}</div>
        </div>
      </div>
    </div>
  );
}
