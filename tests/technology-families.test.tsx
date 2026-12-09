import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { readCorporateFamilies, readTechnologyEntries } from '../src/data/technology/read-atlas';
import corporateBrands from '../src/data/technology/corporate-brands.json';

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
    'Alibaba Travels Group', 'Yektanet Group', 'Firouzeh Financial Group', 'Hasin Group', 'Saman ecosystem', 'Pasargad ecosystem', 'Bank Mellat',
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
    'Pasargad ecosystem': ['Pasargad Bank', 'Pasargad Insurance', 'PEC PSP', 'Padium', 'Wepod', 'FANAP', 'Shenasa'],
    'Bank Mellat': ['Behsazan', 'BehPardakht'],
    'Bank Melli': ['Dadevarzi Sadad', 'ePayment Sadad', 'Bale'],
    'Ertebat Farda': ['Otaghak', 'Vandar', 'Hamrah Card', 'Teamche', 'Payping', 'Lendo', 'Ghesta', 'Finnova', 'UID'],
    'Bank Tejarat': ['Tafta', 'Iran Kish PSP', 'Simorgh', 'DATA', 'PayBar'],
    'Bank Sepah': ['Omid Boom', 'Omid Tech', 'Darik', 'OmidPay'],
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
  assert.equal(family('Mofid Financial Group').members.length, 4);
  assert.equal(family('Agah Financial Group').members.length, 10);
  assert.equal(family('Farabi Financial Group').members.length, 8);
  assert.equal(family('Karizma Financial Group').members.length, 11);
  assert.ok(family('Golrang Industrial Group — Technology & Digital Businesses').members.some(member => member.name === 'Ozone'));
  assert.equal(family('Saman ecosystem').members.find(member => member.name === 'Blu Bank')?.website, 'https://blubank.com/');
  assert.equal(family('Pasargad ecosystem').members.find(member => member.name === 'Padium')?.website, 'https://podium.ir/');
  assert.equal(family('Ertebat Farda').members.find(member => member.name === 'UID')?.website, 'https://u-id.net/');
  assert.ok(family('FANAP / Pasargad Technology Ecosystem').members.find(member => member.name === 'ArvanCloud')?.logo);
});

test('Hasin retains the nine requested businesses after the five exclusions', () => {
  assert.deepEqual(family('Hasin Group').members.map(member => member.name), [
    'Taaghche', 'Myket', 'Magnet', 'GooshiShop', 'TarabarNet', 'Allin', 'Radin', 'Fakhim', 'Hasin Gostar',
  ]);
  assert.ok(family('Hasin Group').members.every(member => member.logo?.startsWith('/images/technology/logos/')));
});

test('financial companies retain their sourced relationship types and distinct identities', () => {
  assert.ok(family('Agah Financial Group').members.some(member => member.name === 'Asa / Vista Samaneh Asa'));
  assert.ok(family('Agah Financial Group').members.some(member => member.name === 'Invex'));
  assert.ok(family('Farabi Financial Group').members.some(member => member.name === 'Soshyant'));
  assert.equal(family('Farabi Financial Group').members.find(member => member.name === 'Jibimo')?.relationship, 'Strategic partner');
  assert.equal(family('Bank Tejarat').members.find(member => member.name === 'DATA')?.website, 'https://datatejarat.ir/');
  assert.equal(family('Shenasa / Pasargad Innovation Investment').members.find(member => member.name === 'Pioneer (UAE)')?.website, 'http://pioneerinvestors.org/');
});

test('corporate logos resolve to real local images with recorded sources and valid theme backgrounds', async () => {
  for (const item of families.flatMap(group => [group, ...group.members])) {
    if (!item.logo) continue;
    assert.ok(item.logo.startsWith('/images/technology/logos/'), item.name);
    const image = readFileSync(new URL(`../public${item.logo}`, import.meta.url));
    const metadata = await sharp(image).metadata();
    assert.ok(metadata.width && metadata.width >= 24, item.name);
    assert.ok(metadata.height && metadata.height >= 16, item.name);
  }
  for (const record of Object.values(corporateBrands)) {
    if (!('logo' in record)) continue;
    assert.ok('logoSource' in record && /^https?:\/\//.test(record.logoSource), record.name);
    assert.ok('logoBackground' in record && ['light', 'dark'].includes(record.logoBackground), record.name);
    assert.doesNotMatch(record.logoSource, /samandehi|enamad|trustseal|plesk/i, record.name);
  }
});


test('corrected identities, new family members and messaging placement are retained', async () => {
  const entries = await readTechnologyEntries();
  assert.equal(entries.find(e => e.name.startsWith('BitBank'))?.website, 'https://bit3.ir/');
  assert.ok(entries.some(e => e.name.startsWith('Mediana') && e.category === 'SMS & push notifications' && e.sector === 'infrastructure'));
  assert.ok(family('Hezardastan Technology Group').members.some(e => e.name === 'Karnameh'));
  assert.deepEqual(family('Firouzeh Financial Group').members.map(e => e.name), ['Sheypoor', 'Ponisha', 'Tazeh Bar']);
  for (const [group, name] of [['Bank Melli', 'Dadevarzi Sadad'], ['Bank Mellat', 'Behsazan'], ['Bank Mellat', 'BehPardakht'], ['Bank Sepah', 'OmidPay'], ['Pasargad ecosystem', 'PEC PSP']]) {
    assert.match(family(group).members.find(e => e.name === name)?.logo ?? '', /-verified\.webp$/);
  }
  const asan = family('Asan ecosystem').members;
  assert.equal(asan.find(e => e.name === 'AP (Super app)')?.logo, asan.find(e => e.name === 'Asan Pardakht PSP')?.logo);
  for (const key of ['kavenegar', 'smsir', 'karnameh']) {
    const record = corporateBrands[key as keyof typeof corporateBrands];
    assert.ok('logoSource' in record);
    assert.doesNotMatch(record.logoSource, /ecunion|bazaar-logo|1627477565/);
  }
});

test('every published corporate mark has a usable transparent monochrome variant', async () => {
  const { default: masks } = await import('../src/data/technology/corporate-logo-masks.json');
  for (const item of families.flatMap(group => [group, ...group.members])) {
    if (!item.logo) continue;
    const path = (masks as Record<string, string>)[item.logo];
    assert.ok(path, item.name);
    const { data, info } = await sharp(readFileSync(new URL(`../public${path}`, import.meta.url))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let coverage = 0;
    for (let i = 3; i < data.length; i += 4) coverage += data[i] / 255;
    assert.ok(coverage > 5 && coverage < info.width * info.height * 0.98, item.name);
  }
});
