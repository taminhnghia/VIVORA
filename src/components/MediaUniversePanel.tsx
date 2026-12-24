import { CheckCircle2, Image as ImageIcon, Search, ShieldAlert } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { V5_STRINGS } from '../i18n/v5Strings.ts';
import {
  CURATED_MEDIA_ASSETS,
  getMediaCoverageSummary,
  MEDIA_UNIVERSE_TARGETS,
  type MediaAssetCategory,
} from '../shared/mediaRegistry.ts';

export const MediaUniversePanel: React.FC = () => {
  const { locale } = useApp();
  const s = V5_STRINGS[locale].media;
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<MediaAssetCategory | 'all'>('all');
  const summary = useMemo(() => getMediaCoverageSummary(CURATED_MEDIA_ASSETS), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURATED_MEDIA_ASSETS.filter((a) => {
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      if (!q) return true;
      return (
        a.id.toLowerCase().includes(q) ||
        a.altText[locale].toLowerCase().includes(q) ||
        a.altText.en.toLowerCase().includes(q) ||
        a.attribution.toLowerCase().includes(q)
      );
    });
  }, [query, catFilter, locale]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
          <div className="text-[11px] text-[#6F7D79]">{s.actualImported}</div>
          <div className="font-mono text-2xl font-semibold mt-0.5 text-[#164B43] dark:text-[#8EAEA0]">{summary.actualTotal}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
          <div className="text-[11px] text-[#6F7D79]">{s.scalableTarget}</div>
          <div className="font-mono text-2xl font-semibold mt-0.5">{summary.targetTotal.toLocaleString()}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
          <div className="text-[11px] text-[#6F7D79]">{s.duplicateHashes}</div>
          <div className="font-mono text-2xl font-semibold mt-0.5">{summary.duplicates}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
          <div className="text-[11px] text-[#6F7D79]">{s.brokenImages}</div>
          <div className="font-mono text-2xl font-semibold mt-0.5">{summary.brokenCount}</div>
        </div>
      </div>

      <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h3 className="text-sm font-semibold inline-flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0]" />
            {s.registryTitle}
          </h3>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-xs">
              <Search className="w-3.5 h-3.5 text-[#6F7D79]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={s.searchPlaceholder}
                className="bg-transparent focus:outline-none w-44"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as MediaAssetCategory | 'all')}
              className="px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715] text-xs cursor-pointer"
            >
              <option value="all">{s.allCategories}</option>
              {Object.keys(MEDIA_UNIVERSE_TARGETS).map((k) => (
                <option key={k} value={k}>
                  {k} ({summary.actualByCategory[k as MediaAssetCategory]}/{MEDIA_UNIVERSE_TARGETS[k as MediaAssetCategory]})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((asset) => (
            <article
              key={asset.id}
              className="border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-lg overflow-hidden bg-[#F8F5ED] dark:bg-[#111715]"
            >
              <img
                src={asset.url}
                alt={asset.altText[locale] || asset.altText.en}
                loading="lazy"
                className="w-full h-36 object-cover"
              />
              <div className="p-3 space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold truncate">{asset.id}</span>
                  <span className="inline-flex items-center gap-1 text-[#164B43] dark:text-[#8EAEA0]">
                    {asset.moderationStatus === 'approved' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <ShieldAlert className="w-3 h-3 text-[#9B3030]" />
                    )}
                    {asset.moderationStatus}
                  </span>
                </div>
                <div className="text-[#53615D] dark:text-[#B5C1BC] line-clamp-1">{asset.altText[locale] || asset.altText.en}</div>
                <div className="font-mono text-[#6F7D79]">
                  {asset.category} · {asset.dimensions} · sha:{asset.sha256Prefix}
                </div>
                <div className="text-[#6F7D79]">
                  {asset.isSynthetic ? s.syntheticLabel : s.licensedLabel} · {asset.attribution}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
