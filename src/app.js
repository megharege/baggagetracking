const datasetUrl = 'data/sample-dataset.json';
let DATA = null;
let currentFilter = 'ALL';

async function loadDataset() {
  try {
    const response = await fetch(datasetUrl);
    if (!response.ok) throw new Error(response.statusText);
    DATA = await response.json();
    initApp();
  } catch (error) {
    document.body.innerHTML = `
      <div style="padding:40px;color:#fff;background:#111;min-height:100vh;">
        <h1>Dataset load failed</h1>
        <p>${error.message}</p>
        <p>Make sure you are serving the app from a local server.</p>
      </div>`;
  }
}

function initApp() {
  document.querySelectorAll('button[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => showTab(btn.dataset.tab));
  });
  document.getElementById('track-btn').addEventListener('click', lookupBag);
  document.getElementById('tag-input').addEventListener('keydown', event => {
    if (event.key === 'Enter') lookupBag();
  });

  renderDashboard();
  lookupBag('BOM12345');
  renderJourney();
  renderSchema();
  renderTransfers();
  renderAlerts('ALL');
  startLiveFeed();
}

function showTab(id) {
  document.querySelectorAll('button[data-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === id);
  });
  document.querySelectorAll('.panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `tab-${id}`);
  });
}

function lookupBag(defaultTag) {
  const tagInput = document.getElementById('tag-input');
  const tag = (defaultTag || tagInput.value).trim().toUpperCase();
  const result = document.getElementById('tracker-result');
  const bag = DATA.BAGS[tag];

  if (!bag) {
    result.innerHTML = `<div class="alert alert-err"><div class="alert-title">Bag not found</div>Tag "${tag}" not in dataset. Try one of the demo tags.</div>`;
    return;
  }

  tagInput.value = bag.tag;
  const statusClass = { ok: 'badge-ok', warn: 'badge-warn', err: 'badge-err', info: 'badge-info' }[bag.statusClass] || 'badge-info';
  const tsColor = { CONFIRMED: 'var(--ok)', PENDING: 'var(--warn)', MISSED: 'var(--err)', AT_RISK: 'var(--warn)' }[bag.transferStatus] || 'var(--muted)';

  const timeline = bag.timeline.map((node, index) => {
    const color = node.err ? 'var(--err)' : node.done ? 'var(--ok)' : 'var(--muted)';
    const lineColor = node.done && !node.err ? 'rgba(0,200,150,.4)' : 'rgba(255,255,255,.1)';
    return `
      <div class="rnode">
        <div class="rnode-dot" style="background:${color};width:${node.active ? 14 : 10}px;height:${node.active ? 14 : 10}px;box-shadow:${node.active ? `0 0 0 3px ${color}33` : 'none'}"></div>
        <div class="rnode-code" style="color:${color}">${node.code}</div>
        <div class="rnode-label">${node.label}</div>
      </div>
      ${index < bag.timeline.length - 1 ? `<div class="rline" style="background:${lineColor}"></div>` : ''}`;
  }).join('');

  const events = bag.events.map(event => {
    const color = { CHECK_IN: 'var(--ok)', SCAN: 'var(--info)', SORT: 'var(--accent2)', TRANSFER: 'var(--warn)', LOAD: 'var(--ok)', ALERT: 'var(--err)', DELIVER: 'var(--ok)' }[event.type] || 'var(--muted)';
    return `
      <div class="feed-item">
        <div class="feed-dot" style="background:${color}"></div>
        <div class="feed-time">${event.time}</div>
        <div class="feed-text"><span class="feed-tag" style="color:${color}">${event.type}</span> — ${event.loc} <span style="color:var(--muted);font-size:11px">[${event.scanner}]</span></div>
      </div>`;
  }).join('');

  result.innerHTML = `
    <div class="bag-detail">
      <div class="bag-detail-header">
        <div>
          <div class="bag-tag-num">${bag.tag}</div>
          <div class="bag-pax">${bag.passenger} &nbsp;·&nbsp; PNR: ${bag.pnr} &nbsp;·&nbsp; ${bag.flight} &nbsp;·&nbsp; ${bag.route}</div>
        </div>
        <span class="badge ${statusClass}" style="font-size:11px;padding:5px 12px">${bag.statusLabel}</span>
      </div>
      <div class="bag-detail-body">
        <div class="info-grid">
          <div class="info-cell"><div class="info-cell-label">Current location</div><div class="info-cell-val">${bag.currentLoc}</div></div>
          <div class="info-cell"><div class="info-cell-label">Transfer flight</div><div class="info-cell-val">${bag.transferFlight}</div></div>
          <div class="info-cell"><div class="info-cell-label">Transfer window</div><div class="info-cell-val">${bag.window}</div></div>
          <div class="info-cell"><div class="info-cell-label">Transfer status</div><div class="info-cell-val" style="color:${tsColor};font-family:var(--font-mono)">${bag.transferStatus}</div></div>
          <div class="info-cell"><div class="info-cell-label">Check-in</div><div class="info-cell-val">${bag.checkin}</div></div>
          <div class="info-cell"><div class="info-cell-label">ETA / reroute</div><div class="info-cell-val">${bag.eta}</div></div>
          <div class="info-cell"><div class="info-cell-label">Weight</div><div class="info-cell-val">${bag.weight}</div></div>
          <div class="info-cell"><div class="info-cell-label">Seat</div><div class="info-cell-val">${bag.seat}</div></div>
        </div>
        <div class="sh" style="margin-top:4px">Route</div>
        <div class="route-line">${timeline}</div>
        <div class="sh" style="margin-top:20px">Scan event history</div>
        <div class="feed">${events}</div>
      </div>
    </div>`;
}

function renderDashboard() {
  const grid = document.querySelector('.dashboard-stats');
  const cards = [
    { label: 'Bags in system', value: '41,293', delta: '↑ 3.2% vs yesterday', color: 'var(--accent)' },
    { label: 'Transfers pending', value: '184', delta: 'across 23 flights', color: 'var(--warn)' },
    { label: 'Misconnects today', value: '12', delta: '↓ 4 vs avg', color: 'var(--err)' },
    { label: 'On-time delivery', value: '97.1%', delta: 'SLA target: 96%', color: 'var(--ok)' },
    { label: 'RFID scan rate', value: '99.3%', delta: '18 manual fallbacks', color: 'var(--text)' },
  ];
  grid.innerHTML = cards.map(card => `
    <div class="card card-sm">
      <div class="stat-label">${card.label}</div>
      <div class="stat-num" style="color:${card.color}">${card.value}</div>
      <div class="stat-delta" style="color:var(--muted)">${card.delta}</div>
    </div>`).join('');

  const feed = document.getElementById('live-feed');
  feed.innerHTML = DATA.FEED_EVENTS.map(item => `
    <div class="feed-item">
      <div class="feed-dot" style="background:${item.color}"></div>
      <div class="feed-time">${item.time}</div>
      <div class="feed-text">${item.text}</div>
    </div>`).join('');

  const alertsEl = document.getElementById('dash-alerts');
  alertsEl.innerHTML = DATA.ALERTS_DATA.filter(a => !a.resolved).slice(0, 5).map(alert => `
    <div class="alert alert-${alert.type}" style="margin-bottom:8px">
      <div class="alert-title" style="font-size:12px">${alert.title}<span style="font-family:var(--font-mono);font-size:10px;color:var(--muted)">${alert.time}</span></div>
      <div class="alert-body" style="font-size:11px">${alert.body.slice(0, 90)}…</div>
    </div>`).join('');
}

function renderJourney() {
  const container = document.getElementById('journey-steps');
  container.innerHTML = DATA.JOURNEY_STEPS.map((step, index) => `
    <div class="jstep">
      <div class="jleft">
        <div class="jdot" style="border-color:${step.color};background:${step.color}18;color:${step.color}">${step.icon}</div>
        ${index < DATA.JOURNEY_STEPS.length - 1 ? `<div class="jline-seg" style="background:${step.color}30"></div>` : ''}
      </div>
      <div class="jbody">
        <div class="jbody-title">${step.title}</div>
        <div class="jbody-sub">${step.sub}</div>
        <div class="jtag badge badge-${step.badge}">${step.blabel}</div>
        <div style="font-family:var(--font-mono);font-size:10px;color:var(--muted);margin-top:5px">${step.db}</div>
      </div>
    </div>`).join('');
}

function renderSchema() {
  const schema = document.getElementById('schema-tables');
  schema.innerHTML = DATA.SCHEMA_TABLES.map(table => `
    <div class="db-table">
      <div class="db-thead" style="border-color:${table.color}33;color:${table.color}">
        <span style="width:8px;height:8px;background:${table.color};border-radius:2px;flex-shrink:0"></span>
        ${table.name}
      </div>
      ${table.fields.map(field => `
        <div class="db-row">
          <span class="fn">${field.n}${field.pk ? '<span class="pk">PK</span>' : ''}${field.fk ? '<span class="fk">FK</span>' : ''}</span>
          <span class="ft">${field.t}</span>
        </div>`).join('')}
    </div>`).join('');

  const relList = document.getElementById('rel-list');
  relList.innerHTML = DATA.RELS.map(rel => {
    const [from, to] = rel.split(' → ');
    return `<div class="rel-item"><code>${from}</code><span class="rel-arrow">→</span><code>${to}</code></div>`;
  }).join('');

  document.getElementById('query-risk').textContent = DATA.QUERIES.risk;
  document.getElementById('query-history').textContent = DATA.QUERIES.history;
  document.getElementById('query-misconnect').textContent = DATA.QUERIES.misconnect;
  document.getElementById('query-transfer').textContent = DATA.QUERIES.transfer;
}

function renderTransfers() {
  const body = document.getElementById('transfer-body');
  body.innerHTML = DATA.TRANSFERS.map(record => {
    const status = {
      CONFIRMED: { cls: 'badge-ok', label: 'CONFIRMED' },
      PENDING: { cls: 'badge-pend', label: 'PENDING' },
      MISSED: { cls: 'badge-err', label: 'MISSED' },
      AT_RISK: { cls: 'badge-warn', label: 'AT RISK' },
    }[record.status] || { cls: 'badge-info', label: record.status };
    const windowColor = record.win < 40 ? 'var(--err)' : record.win < 60 ? 'var(--warn)' : 'var(--ok)';
    return `
      <tr>
        <td class="mono" style="color:var(--accent)">${record.tag}</td>
        <td>${record.pax}</td>
        <td class="mono">${record.from}</td>
        <td class="mono">${record.to}</td>
        <td style="color:var(--muted)">${record.loc}</td>
        <td class="mono" style="color:${windowColor}">${record.win}</td>
        <td><span class="badge ${status.cls}">${status.label}</span></td>
        <td><button class="action-btn" data-tag="${record.tag}">TRACK →</button></td>
      </tr>`;
  }).join('');

  document.querySelectorAll('.action-btn').forEach(button => {
    button.addEventListener('click', () => goTrack(button.dataset.tag));
  });
}

function goTrack(tag) {
  document.getElementById('tag-input').value = tag;
  showTab('tracker');
  lookupBag(tag);
}

function renderAlerts(filter) {
  const alertsList = document.getElementById('alerts-list');
  const filtered = DATA.ALERTS_DATA.filter(alert => filter === 'ALL' || alert.cat === filter);
  alertsList.innerHTML = filtered.map(alert => `
    <div class="alert alert-${alert.type}">
      <div class="alert-title">
        ${alert.title}
        <span style="display:flex;align-items:center;gap:8px">
          <span class="badge ${alert.resolved ? 'badge-ok' : 'badge-err'}">${alert.resolved ? 'RESOLVED' : 'ACTIVE'}</span>
          <span style="font-family:var(--font-mono);font-size:10px;color:var(--muted)">${alert.time}</span>
        </span>
      </div>
      <div class="alert-body">${alert.body}</div>
    </div>`).join('');
}

function filterAlerts(category) {
  currentFilter = category;
  document.querySelectorAll('.alert-filter button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === category);
  });
  renderAlerts(category);
}

function startLiveFeed() {
  const feed = document.getElementById('live-feed');
  setInterval(() => {
    const colors = ['var(--ok)', 'var(--warn)', 'var(--err)', 'var(--accent)'];
    const tags = Object.keys(DATA.BAGS);
    const types = ['SCAN', 'SORT', 'TRANSFER', 'LOAD', 'CONFIRMED'];
    const locs = ['DEL T3', 'BOM T2', 'HYD T1', 'MUM Ramp'];
    const now = new Date();
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    const tag = tags[Math.floor(Math.random() * tags.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const loc = locs[Math.floor(Math.random() * locs.length)];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const item = document.createElement('div');
    item.className = 'feed-item';
    item.style.opacity = '0';
    item.style.transition = 'opacity .4s ease';
    item.innerHTML = `
      <div class="feed-dot" style="background:${color}"></div>
      <div class="feed-time">${time}</div>
      <div class="feed-text"><span class="feed-tag">${tag}</span> — ${type} at ${loc}</div>`;
    feed.insertBefore(item, feed.firstChild);
    setTimeout(() => { item.style.opacity = '1'; }, 50);
    if (feed.children.length > 8) {
      feed.removeChild(feed.lastChild);
    }
  }, 4000);
}

document.addEventListener('DOMContentLoaded', loadDataset);
