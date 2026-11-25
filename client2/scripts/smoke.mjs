import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const origin = process.env.TEST_ORIGIN || 'http://localhost:3000';
const suffix = randomUUID();
async function api(path, method = 'GET', body, cookie = '') {
  const response = await fetch(origin+'/api'+path, { method, headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: cookie }, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json();
  assert.ok(response.ok, `${path}: ${JSON.stringify(data)}`);
  return { data, cookie: response.headers.get('set-cookie')?.split(';')[0] || cookie };
}
const owner = await api('/auth/signup', 'POST', { email: `owner-${suffix}@example.test`, password: randomUUID(), name: 'QA Shelter', type: 'Schronisko' });
const visitor = await api('/auth/signup', 'POST', { email: `visitor-${suffix}@example.test`, password: randomUUID(), name: 'QA Visitor' });
await api('/profile', 'PATCH', { city: 'Warszawa', name: 'QA Shelter' }, owner.cookie);
const payload = { name: 'QA Luna', species: 'cat', breed: 'Kot domowy', age: 18, sex: 'Samica', description: 'Temporary integration test listing for the Next.js source package.', images: ['/assets/pet-luna.jpg'], status: 'active' };
const first = (await api('/listings', 'POST', payload, owner.cookie)).data.listing;
const second = (await api('/listings', 'POST', { ...payload, name: 'QA Second' }, owner.cookie)).data.listing;
assert.equal(first.city, 'Warszawa');
const chat = (await api('/conversations', 'POST', { listingId: first.id }, visitor.cookie)).data.conversation;
const repeated = (await api('/conversations', 'POST', { listingId: second.id }, visitor.cookie)).data.conversation;
assert.equal(chat.id, repeated.id);
await api(`/conversations/${chat.id}/messages`, 'POST', { text: 'Integration test', listingId: second.id }, visitor.cookie);
assert.equal((await api(`/conversations/${chat.id}/messages`, 'GET', undefined, owner.cookie)).data.messages[0].text, 'Integration test');
const routes = ['/', '/pets', '/signup', '/login', '/saved', '/missing', '/found', '/contact', `/pets/${first.id}`];
for (const route of routes) {
  const response = await fetch(origin+route);
  const html = await response.text();
  assert.equal(response.status, 200, route);
  assert.ok(html.includes('<html'), route);
  assert.ok(!html.includes('Internal Server Error'), route);
}
for (const route of ['/dashboard', '/dashboard/profile', '/dashboard/listings', '/dashboard/messages', '/dashboard/new', '/dashboard/lost-found', '/dashboard/donations', '/dashboard/history']) {
  const response = await fetch(origin+route, { headers: { Cookie: owner.cookie } });
  assert.equal(response.status, 200, route);
  const html = await response.text();
  assert.ok(html.includes('dashboard-main'), route);
}
const guest = await fetch(origin+'/dashboard', { redirect: 'manual' });
assert.ok([307, 308].includes(guest.status));
assert.ok(guest.headers.get('location').startsWith('/login/'));
const header = await (await fetch(origin+'/pets', { headers: { Cookie: owner.cookie } })).text();
assert.ok(header.includes('QA Shelter'));
assert.ok(header.includes('account-button is-signed-in'));
const petsScript = await fetch(origin+'/pets-data.js');
assert.ok(petsScript.headers.get('content-type').includes('javascript'));
assert.ok((await petsScript.text()).includes(first.id));
for (const asset of ['/styles.css', '/pet-detail.css', '/api.js', '/dashboard/dashboard.js', '/assets/lucide.min.js', '/assets/pet-luna.jpg', '/assets/vision/model.json']) assert.equal((await fetch(origin+asset)).status, 200, asset);
console.log('HTTP smoke passed: 17 pages, protected dashboard, named header, persisted ads, shared conversation and assets.');
