// HTML for each page, built from the deal data. Every value is escaped before it goes
// into the page. No page here loads anything over the network: the only links out are
// plain <a href> links to the stores, which the rules allow.

import { VERDICT_SCALE } from './data.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const verdictClass = (v) => `verdict verdict-${v.toLowerCase().replace(' ', '-')}`;

export function stats(deals) {
  const lows = deals.filter((d) => d.verdict === 'NEW LOW').length;
  const avg = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
  const best = deals.reduce((a, b) => (percentOff(a) >= percentOff(b) ? a : b));
  return { count: deals.length, lows, avg, best };
}

export function card(d) {
  return `<li class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">−${percentOff(d)}%</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <div class="bar" aria-hidden="true"><span style="width:${percentOff(d)}%"></span></div>
  <p><span class="${verdictClass(d.verdict)}">${escape(d.verdict)}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${day(d.checked)}</p>
  <p><a class="go" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} &rarr;</a></p>
</li>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<li class="empty">No deal matches these filters. <a href="#/">Clear filters</a>.</li>';
  return deals.map(card).join('');
}

export function list(deals, filters, categories, stores) {
  const s = stats(deals);
  const catOptions = ['All categories', ...categories].map((c) => `<option${filters.category === c ? ' selected' : ''}>${escape(c)}</option>`).join('');
  const storeOptions = ['All stores', ...stores].map((c) => `<option${filters.store === c ? ' selected' : ''}>${escape(c)}</option>`).join('');
  const verdictOptions = ['All verdicts', 'NEW LOW', 'STRONG', 'ROUTINE'].map((v) => `<option${filters.verdict === v ? ' selected' : ''}>${escape(v)}</option>`).join('');
  const discountOptions = [['0', 'Any discount'], ['30', '30% off or more'], ['40', '40% off or more'], ['50', '50% off or more']].map(([v, label]) => `<option value="${v}"${String(filters.minOff) === v ? ' selected' : ''}>${escape(label)}</option>`).join('');
  const sortOptions = [['off', 'Biggest % off'], ['save', 'Biggest $ saving'], ['low', 'Price: low to high'], ['high', 'Price: high to low']].map(([v, label]) => `<option value="${v}"${filters.sort === v ? ' selected' : ''}>${escape(label)}</option>`).join('');
  return `<p class="kicker">BLACK FRIDAY &middot; 27 NOV 2026 &middot; CYBER MONDAY 30 NOV</p>
<h1>PricePulse</h1>
<p class="tagline">Every deal below was found and checked by this site's maker on Black Friday itself — real prices, real stores, and an honest call on whether each one is really a deal.</p>
<p class="stats"><strong>${s.count} deals</strong> &middot; <strong>${s.lows} new lows</strong> &middot; average <strong>−${s.avg}%</strong> &middot; deepest cut: <strong>${escape(s.best.title)} −${percentOff(s.best)}%</strong></p>
<form class="filters" id="filters">
  <label>Search <input type="search" name="q" value="${escape(filters.q)}" placeholder="AirPods, TV, Dyson&hellip;"></label>
  <label>Category <select name="category">${catOptions}</select></label>
  <label>Store <select name="store">${storeOptions}</select></label>
  <label>Discount <select name="minOff">${discountOptions}</select></label>
  <label>Verdict <select name="verdict">${verdictOptions}</select></label>
  <label>Sort <select name="sort">${sortOptions}</select></label>
</form>
<p class="count" id="count"></p>
<ul class="deals" id="deals">${rows(deals)}</ul>
<section class="scale">
<h2>How the verdict works</h2>
<ul>${VERDICT_SCALE.map((v) => `<li><span class="${verdictClass(v.name)}">${escape(v.name)}</span> — ${escape(v.blurb)}</li>`).join('')}</ul>
<p>Prices move all day on Black Friday. Every price here was read from the cited deal roundup on 27 Nov 2026 — confirm the price at the store before you buy.</p>
</section>`;
}

export function deal(d) {
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
<p class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
<h1>${escape(d.title)}</h1>
<p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">−${percentOff(d)}%</span></p>
<p class="save big">You save ${usd(saved(d))}</p>
<div class="bar big" aria-hidden="true"><span style="width:${percentOff(d)}%"></span></div>
<p><span class="${verdictClass(d.verdict)}">${escape(d.verdict)}</span></p>
<p class="evidence big">${escape(d.evidence)}</p>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd>${usd(d.price)}</dd>
  <dt>Usual price</dt><dd>${usd(d.was)}</dd>
  <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}</dd>
  <dt>Price checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="go big" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} &rarr;</a></p>
<p class="note">Prices move on Black Friday — confirm the price at the store before you buy.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
