// PricePulse: the deal finder. Hash routes, all local, no network:
//
//   #/                       the board, with search and filters
//   #/?q=airpods&store=Amazon&category=Audio&minOff=40&verdict=NEW+LOW&sort=off
//   #/deal/<id>              one deal
//
// The board reads its filters from the hash so a filtered view is a real address
// (and so screenshots can show a filter working). window.__shotReady is false
// while a page renders and true once it is on screen, so a screenshot script
// knows when to capture.

import { deals } from './data.js';
import { deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

function readFilters() {
  const hash = location.hash.replace(/^#\//, '');
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query ?? '');
  return {
    path: path ?? '',
    q: params.get('q') ?? '',
    category: params.get('category') ?? 'All categories',
    store: params.get('store') ?? 'All stores',
    minOff: Number(params.get('minOff') ?? 0),
    verdict: params.get('verdict') ?? 'All verdicts',
    sort: params.get('sort') ?? 'off',
  };
}

function applyFilters(f) {
  const q = f.q.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (f.category === 'All categories' || d.category === f.category) &&
      (f.store === 'All stores' || d.store === f.store) &&
      (f.verdict === 'All verdicts' || d.verdict === f.verdict) &&
      percentOff(d) >= f.minOff &&
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)),
  );
  const byOff = (a, b) => percentOff(b) - percentOff(a);
  const bySave = (a, b) => b.was - b.price - (a.was - a.price);
  const byLow = (a, b) => a.price - b.price;
  const byHigh = (a, b) => b.price - a.price;
  shown = [...shown].sort({ off: byOff, save: bySave, low: byLow, high: byHigh }[f.sort] ?? byOff);
  return shown;
}

function render() {
  window.__shotReady = false;
  const f = readFilters();
  const dealMatch = f.path.match(/^deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | PricePulse`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    const shown = applyFilters(f);
    document.title = 'PricePulse — Black Friday Deal Finder';
    app.innerHTML = list(shown, f, categories, stores);
    const form = app.querySelector('#filters');
    const count = app.querySelector('#count');
    const listEl = app.querySelector('#deals');
    const updateCount = (n) => {
      count.textContent = `${n} deal${n === 1 ? '' : 's'} shown of ${deals.length} checked.`;
    };
    updateCount(shown.length);
    form.addEventListener('input', () => {
      const data = new FormData(form);
      const params = new URLSearchParams();
      if (data.get('q')) params.set('q', data.get('q'));
      if (data.get('category') !== 'All categories') params.set('category', data.get('category'));
      if (data.get('store') !== 'All stores') params.set('store', data.get('store'));
      if (data.get('minOff') !== '0') params.set('minOff', data.get('minOff'));
      if (data.get('verdict') !== 'All verdicts') params.set('verdict', data.get('verdict'));
      if (data.get('sort') !== 'off') params.set('sort', data.get('sort'));
      const next = `#/${params.toString() ? `?${params.toString()}` : ''}`;
      history.replaceState(null, '', next);
      const live = readFilters();
      const fresh = applyFilters(live);
      listEl.innerHTML = rows(fresh);
      updateCount(fresh.length);
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
