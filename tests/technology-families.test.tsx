import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readCorporateFamilies, readTechnologyEntries } from '../src/data/technology/read-atlas';

let families: Awaited<ReturnType<typeof readCorporateFamilies>>;
before(async () => {
  families = await readCorporateFamilies(await readTechnologyEntries());
});
const family = (name: string) => {
  const found = families.find(item => item.name === name);
  assert.ok(found, `Missing corporate family: ${name}`);
  return found;
};

test('corporate directory follows the requested group order without split bank ecosystems', () => {
  assert.deepEqual(families.map(item => item.name), [
    'Snapp Group', 'Harekat Aval — MCI Corporate Venture Capital', 'Hezardastan Technology Group',
    'Golrang Industrial Group — Technology & Digital Businesses', 'SHASTA — Social Security Investment Company',
    'Mammut Group', 'DotOne / Avan Group', 'Shenasa / Pasargad Innovation Investment',
    'FANAP / Pasargad Technology Ecosystem', 'Saba Idea / Saba Media Ecosystem', 'Digikala Group',
    'Alibaba Travels Group', 'Yektanet Group', 'Saman ecosystem', 'Pasargad ecosystem', 'Bank Mellat',
    'Bank Melli', 'Ertebat Farda', 'Bank Tejarat', 'Bank Sepah', 'Shahr Bank', 'Middle East Bank',
    'Asan ecosystem', 'Karizma Financial Group', 'Mofid Financial Group', 'Agah Financial Group', 'Farabi Financial Group',
  ]);
  assert.equal(new Set(families.map(item => item.name)).size, families.length);
});

test('requested child lists replace outdated relationships and retain the requested spelling', () => {
  const expected: Record<string, string[]> = {
    'Shenasa / Pasargad Innovation Investment': ['Chainova', 'Pioneer (UAE)', 'Pedasys', 'Podro', 'Smilino', 'iTol', 'Medrick'],
    'FANAP / Pasargad Technology Ecosystem': ['Dotin', 'ArvanCloud', 'Fanap Zirsakht', 'Fanap Telecom'],
    'Saman ecosystem': ['Saman Bank', 'Saman Insurance', 'Planet', 'Sep PSP & 724', 'Blu Bank'],
    'Pasargad ecosystem': ['Pasargad Bank', 'Pasargad Insurance', 'PEC PSP', 'Padium', 'Wepod'],
    'Bank Mellat': ['Behsazan', 'BehPardakht'],
    'Bank Melli': ['Dadevarzi Sadad', 'ePayment Sadad'],
    'Ertebat Farda': ['Otaghak', 'Vandar', 'Hamrah Card', 'Teamche', 'Payping', 'Lendo', 'Ghesta', 'Finnova', 'UID'],
    'Bank Tejarat': ['Tafta', 'Iran Kish PSP', 'Simorgh', 'DATA'],
    'Bank Sepah': ['Omid Boom', 'Omid Tech', 'Darik'],
    'Shahr Bank': ['DigiShahr', 'Red Bank', 'Noavari Shahr'],
    'Asan ecosystem': ['Asan Pardakht PSP', 'AP (Super app)', 'Asan Bime', 'Hall', 'Aptel', 'Tally'],
  };
  for (const [name, members] of Object.entries(expected)) {
    assert.deepEqual(family(name).members.map(member => member.name), members, name);
  }
  for (const item of families) for (const member of item.members) assert.ok(member.name.trim());
  assert.ok(family('Shenasa / Pasargad Innovation Investment').members.every(member => member.relationship === 'Portfolio investment'));
});

test('existing research members and resolved brand links survive the hierarchy update', () => {
  assert.ok(family('Snapp Group').members.some(member => member.name === 'SnappPay'));
  assert.ok(family('Harekat Aval — MCI Corporate Venture Capital').members.some(member => member.name === 'Digikala'));
  assert.ok(family('Middle East Bank').members.some(member => member.name === 'Bankino'));
  for (const name of ['Mofid Financial Group', 'Agah Financial Group', 'Farabi Financial Group']) {
    assert.deepEqual(family(name).members, []);
  }
  assert.equal(family('Saman ecosystem').members.find(member => member.name === 'Blu Bank')?.website, 'https://blubank.com/');
  assert.equal(family('Pasargad ecosystem').members.find(member => member.name === 'Padium')?.website, 'https://podium.ir/');
  assert.equal(family('Ertebat Farda').members.find(member => member.name === 'UID')?.website, 'https://u-id.net/');
  assert.ok(family('FANAP / Pasargad Technology Ecosystem').members.find(member => member.name === 'ArvanCloud')?.logo);
});
