import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, MapPin, Phone, Search } from 'lucide-react';
import { ContactLine, OfficeLocation, OrgEntity } from '../types/operations';

interface DirectoryViewProps {
  offices: OfficeLocation[];
  contacts: ContactLine[];
  entities: OrgEntity[];
}

export function DirectoryView({ offices, contacts, entities }: DirectoryViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [domainQuery, setDomainQuery] = useState('');

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const domainRows = useMemo(() => {
    const rows: {
      key: string;
      url: string;
      entityName: string;
      kind: string;
      cluster: string;
      hub: string;
    }[] = [];

    for (const ent of entities) {
      const urls = [ent.domain, ...(ent.extraDomains ?? [])].filter(Boolean);
      for (const url of urls) {
        rows.push({
          key: `${ent.id}-${url}`,
          url,
          entityName: ent.name,
          kind: ent.kind,
          cluster: ent.cluster,
          hub: ent.locationHub,
        });
      }
    }

    const q = domainQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.url.toLowerCase().includes(q) ||
        r.entityName.toLowerCase().includes(q) ||
        r.cluster.toLowerCase().includes(q) ||
        r.hub.toLowerCase().includes(q)
    );
  }, [entities, domainQuery]);

  return (
    <div className="space-y-8">
      <section className="pb-5 border-b border-slate-200 dark:border-slate-800 space-y-1">
        <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Global Footprint &amp; Registry
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
          International Offices, Direct Contacts &amp; Domains
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Verified regional addresses, executive telecommunications lines, and active web domains
          across the Art Electronics Labs, X-Platform, Q Law, and 8-Th Inc. group.
        </p>
      </section>

      {/* 5 Global Offices */}
      <section aria-labelledby="offices-heading" className="space-y-4">
        <h2
          id="offices-heading"
          className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          Global Office Locations ({offices.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {offices.map((office) => (
            <div
              key={office.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {office.regionTag} · {office.country}
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <span>{office.city}</span>
                </h3>
                <p className="font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {office.address}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{office.focus}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleCopy(office.id, office.address)}
                  aria-label={`Copy address for ${office.city}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                >
                  {copiedId === office.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy address</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Direct Contact Lines */}
      <section aria-labelledby="contacts-heading" className="space-y-4">
        <h2
          id="contacts-heading"
          className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          Direct Executive Contact Lines ({contacts.length})
        </h2>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
          {contacts.map((line) => (
            <div
              key={line.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {line.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{line.region}</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <a
                  href={`tel:${line.phone.replace(/\s+/g, '')}`}
                  className="font-mono text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline tabular-nums"
                >
                  {line.phone}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(line.id, line.phone)}
                  aria-label={`Copy phone number ${line.phone}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {copiedId === line.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Complete Domain & Property Registry */}
      <section aria-labelledby="domains-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2
            id="domains-heading"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Active Domain Registry ({domainRows.length})
          </h2>

          <div className="relative w-full sm:w-72">
            <label htmlFor="domain-search" className="sr-only">
              Filter domain registry
            </label>
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="domain-search"
              type="search"
              value={domainQuery}
              onChange={(e) => setDomainQuery(e.target.value)}
              placeholder="Filter domains or entities..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                <th className="py-3 px-4 whitespace-nowrap">Domain URL</th>
                <th className="py-3 px-4 whitespace-nowrap">Entity / Project</th>
                <th className="py-3 px-4 whitespace-nowrap">Cluster</th>
                <th className="py-3 px-4 whitespace-nowrap">Regional Hub</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {domainRows.map((row) => (
                <tr
                  key={row.key}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono">
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      <span>{row.url}</span>
                      <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                    {row.entityName}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{row.cluster}</td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{row.hub}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
