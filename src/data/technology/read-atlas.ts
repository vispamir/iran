import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { TechnologyEntry, TechnologySector } from './sectors';
import { applyDirectoryUpdates, brandKey, isSupersededBrand } from './directory-updates';
import { reviseTechnologyTaxonomy } from './revise-taxonomy';
import logoManifest from './business-logos.json';
import { reviseCorporateFamilies } from './corporate-families';

type Table = { headers: string[]; rows: string[][] };
const businessLogos: Record<string, { path: string }> = logoManifest;

const border = /^ {2}-{10,}\s*$/;
const columns = /^ {2}-+(?: -+)+\s*$/;

export function readAtlasSource() {
  return readFile(join(process.cwd(), 'docs', 'technology-business-ecosystem-atlas.md'), 'utf8');
}

export type CorporateMember = {
  name: string;
  sector: string;
  website?: string;
  relationship: string;
  logo?: string;
  logoBackground?: 'light' | 'dark';
  useWebsiteIcon: boolean;
};

export async function readCorporateFamilies(entries: TechnologyEntry[]) {
  const [, corporate] = (await readAtlasSource()).split(/^# /m).slice(1);
  const directory = corporate.split(/^## Corporate-family directory\s*$/m)[1].split(/^## /m)[0];
  const brands = new Map(entries.filter(entry => entry.website).map(entry => [brandKey(entry.name), entry]));

  const families = directory.split(/^### /m).slice(1).flatMap(section => {
    const [heading, ...lines] = section.split(/\r?\n/);
    const family = heading.replace(/^\d+\. /, '').replaceAll('---', '—');
    const groups = new Map<string, CorporateMember[]>();
    normalizeTables(lines.join('\n'), ({ headers, rows }) => {
      if (!headers[3]?.startsWith('Relationship')) return;
      const bankTable = headers[0] === 'Parent / bank';
      for (const [name, description, site, relationship] of rows) {
        if (!name || !relationship || /^Parent \/ group/i.test(relationship)) continue;
        const group = bankTable ? name : family;
        const memberName = bankTable ? description : name;
        const matchingBrand = brands.get(brandKey(memberName));
        const website = site.match(/https?:\/\/[^\s)>]+/)?.[0];
        const members = groups.get(group) ?? [];
        members.push({
          name: memberName,
          sector: bankTable ? '' : description,
          website: matchingBrand?.website ?? website,
          logo: businessLogos[brandKey(memberName)]?.path ?? matchingBrand?.logo,
          relationship: relationship.replace(/`/g, ''),
          useWebsiteIcon: Boolean(matchingBrand?.website),
        });
        groups.set(group, members);
      }
    });
    return [...groups].map(([name, members]) => {
      const key = brandKey(name.split(' — ')[0]);
      const brand = brands.get(key);
      return {
        name,
        website: brand?.website,
        logo: businessLogos[key]?.path ?? brand?.logo,
        members: members.map(member => {
          const sharedSite = members.some(other => other !== member && other.website === member.website);
          return { ...member, useWebsiteIcon: member.useWebsiteIcon || !sharedSite };
        }),
      };
    });
  });
  return reviseCorporateFamilies(families, entries, businessLogos);
}

// The source uses Pandoc multiline tables alongside GitHub-flavored tables.
function normalizeTables(source: string, collect?: (table: Table) => void) {
  const lines = source.split(/\r?\n/);
  const output: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const divider = lines[i + 1]?.startsWith('  ')
      ? lines.findIndex((line, index) => index > i && (columns.test(line) || !line.startsWith('  ')))
      : -1;
    if (!border.test(lines[i]) || divider < 0 || !columns.test(lines[divider])) {
      output.push(lines[i]);
      continue;
    }

    const starts = [...lines[divider].matchAll(/-+/g)].map(match => match.index);
    const readCells = (group: string[]) => starts.map((start, column) =>
      group.map(line => line.slice(start, starts[column + 1]).trim()).filter(Boolean).join(' '),
    );
    const end = lines.findIndex((line, index) => index > divider && border.test(line));
    if (end < 0) {
      output.push(lines[i]);
      continue;
    }

    const headers = readCells(lines.slice(i + 1, divider));
    const rows = lines.slice(divider + 1, end).join('\n').trimEnd()
      .split(/\n[ \t]*\n/).map(row => readCells(row.split('\n')));
    collect?.({ headers, rows });

    const markdownRow = (cells: string[]) => '| ' + cells.map(cell => cell
      .replace(/!\[(.*?)\]\([^)]*\)\s*/g, '')
      .replace(/\|/g, '\\|')).join(' | ') + ' |';
    output.push('', markdownRow(headers), markdownRow(headers.map(() => '---')), ...rows.map(markdownRow), '');
    i = end;
  }
  return output.join('\n');
}

const primarySectors: TechnologySector[] = [
  'infrastructure', 'infrastructure', 'infrastructure', 'enterprise',
  'fintech', 'fintech', 'fintech', 'fintech', 'fintech', 'fintech',
  'vertical', 'consumer', 'consumer', 'consumer', 'consumer', 'consumer',
  'vertical', 'vertical', 'vertical', 'deep-tech', 'deep-tech', 'capital',
];
const expandedSectors: TechnologySector[] = [
  'consumer', 'consumer', 'consumer', 'consumer', 'consumer',
  'fintech', 'fintech', 'consumer', 'infrastructure', 'infrastructure',
  'infrastructure', 'enterprise', 'consumer', 'enterprise',
];
const serviceSectors: Record<number, TechnologySector> = {
  18: 'infrastructure',
  19: 'infrastructure',
  20: 'enterprise',
};

export async function readTechnologyEntries() {
  const [core, , expansion] = (await readAtlasSource()).split(/^# /m).slice(1);
  const entries: TechnologyEntry[] = [];
  const add = (name: string, site: string, sector: TechnologySector, category: string, notes: string, financials?: string, logo?: string) => {
    if (!name) return;
    const website = site.match(/https?:\/\/[^\s)>]+/)?.[0];
    entries.push({ name, website, logo, sector, category, notes, financials });
  };

  const sections = core.split(/^### /m).slice(1);
  for (const section of sections) {
    const [heading, ...lines] = section.split(/\r?\n/);
    const number = Number(heading.match(/^(\d+)\. /)?.[1]);
    const sector = primarySectors[number - 1];
    const hr = /^(Recruitment marketplaces|HR software and talent services)/.test(heading);
    if (!sector && !hr) continue;

    normalizeTables(lines.join('\n'), ({ rows }) => {
      for (const [label, site, notes, financials] of rows) {
        const name = label.replace(/!\[.*?\]\([^)]*\)\s*/, '').trim();
        const logo = label.match(/!\[.*?\]\((https:\/\/www\.google\.com\/s2\/favicons\?[^\s)]+)\)/)?.[1];
        add(name, site, sector ?? 'vertical', heading.replace(/^\d+\. /, ''), notes, financials, logo);
      }
    });
  }

  for (const section of expansion.split(/^## /m).slice(1)) {
    const [heading, ...lines] = section.split(/\r?\n/);
    const number = Number(heading.match(/^(\d+)\. /)?.[1]);
    const sector = serviceSectors[number] ?? expandedSectors[number - 2];
    if (!sector) continue;
    const useRowCategories = number === 13 || number === 15;

    for (const line of lines) {
      if (!line.startsWith('|') || /^\|\s*(?:---|Company \/ brand|Platform \/ system|Name supplied|Subsector)/.test(line)) continue;
      const [name, classification, siteOrNotes, notes] = line.trim().slice(1, -1).split('|').map(cell => cell.trim());
      if (number === 14) continue; // Cross-sector summary repeats the directory entries.
      const category = useRowCategories ? classification : heading.replace(/^\d+\. /, '');
      let entrySector = sector;
      if (useRowCategories) {
        if (/banking & financial enterprise|enterprise|brokerage technology/i.test(classification)) entrySector = 'enterprise';
        else if (/fintech|payment|investment|capital.market|insurtech|brokerage/i.test(classification)) entrySector = 'fintech';
        else if (/telecom|cybersecurity/i.test(classification)) entrySector = 'infrastructure';
        else if (/healthtech|hrtech/i.test(classification)) entrySector = 'vertical';
        else entrySector = 'consumer';
      }
      add(name, useRowCategories ? '' : siteOrNotes, entrySector, category,
        [classification, notes ?? siteOrNotes].filter(Boolean).join(' · '));
    }
  }

  return reviseTechnologyTaxonomy(applyDirectoryUpdates(entries)).map(entry => ({
    ...entry,
    logo: businessLogos[brandKey(entry.name)]?.path ?? entry.logo,
  }));
}

export async function readTechnologyResearch() {
  const source = await readAtlasSource();
  return source.split(/^## /m).slice(1).flatMap(section => {
    const newline = section.indexOf('\n');
    const title = section.slice(0, newline).trim();
    if (title === 'Sector charts') return [];
    let markdown = section.slice(newline + 1).split(/^# /m)[0].trim();
    if (/^(13\. Additional named businesses|15\. Enterprise, banking)/.test(title)) {
      markdown = markdown.split(/\r?\n/).filter(line => {
        const name = line.match(/^\|\s*([^|]+)\|/)?.[1].trim();
        return !name || !isSupersededBrand(name);
      }).join('\n');
    }
    return [{ title, markdown: normalizeTables(markdown) }];
  });
}
