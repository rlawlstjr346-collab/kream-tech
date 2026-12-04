'use client';

import { useMemo } from 'react';
import type { Setup } from '@/lib/types';
import { computeBrandInsights, type BrandStat } from '@/lib/insights';
import { formatManwon } from '@/lib/format';

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="border-t border-line pt-3">
      <p className="text-[12px] text-ink-meta">{label}</p>
      <p className="tnum mt-1 text-[clamp(26px,2.4vw,40px)] font-bold leading-none tracking-[-0.8px] text-ink-strong">{value}</p>
      <p className="mt-1.5 text-[11.5px] text-ink-meta">{sub}</p>
    </div>
  );
}

function BrandList({ title, caption, stats, accent, total }: { title: string; caption: string; stats: BrandStat[]; accent: 'white' | 'walnut'; total: number }) {
  const max = Math.max(...stats.map((s) => s.setups), 1);
  return (
    <section className="min-w-0">
      <div className="flex items-baseline justify-between border-b border-line pb-2">
        <h3 className="text-[15px] font-bold text-ink-strong">{title}</h3>
        <span className="text-[11.5px] text-ink-meta">{caption}</span>
      </div>
      <ol className="mt-1">
        {stats.map((s) => (
          <li key={s.brand} className="grid grid-cols-[minmax(0,9.5rem)_1fr_auto] items-center gap-3 border-b border-line py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-ink">{s.brand}</p>
              <p className="truncate text-[11px] text-ink-meta">{s.categories.join(' · ')}</p>
            </div>
            <div className="min-w-0">
              <div className="h-1.5 rounded-full bg-white/[0.06]">
                <div className={`h-full rounded-full ${accent === 'white' ? 'bg-white' : 'bg-walnut'}`} style={{ width: `${(s.setups / max) * 100}%` }} />
              </div>
              {s.topPartners.length > 0 && (
                <p className="mt-1 truncate text-[11px] text-ink-meta">동반: {s.topPartners.map((t) => `${t.label} ${t.count}`).join(' · ')}</p>
              )}
            </div>
            <div className="text-right">
              <p className="tnum text-[13px] font-bold text-ink-strong">{s.setups}<span className="text-[11px] font-normal text-ink-meta">/{total}</span></p>
              {s.avgPriceKrw > 0 && <p className="tnum text-[11px] text-ink-meta">평균 {formatManwon(s.avgPriceKrw)}원</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function BrandMapView({ setups }: { setups: Setup[] }) {
  const ins = useMemo(() => computeBrandInsights(setups), [setups]);
  const pctExp = Math.round((ins.setupsWithExpansion / ins.totalSetups) * 100);
  const exactExp = ins.expansion.reduce((a, s) => a + s.exactPins, 0);
  const similarExp = ins.expansion.reduce((a, s) => a + s.similarPins, 0);

  return (
    <div className="kt-pop py-8 lg:py-12" data-testid="brand-map">
      <p className="text-[11px] font-bold tracking-[0.14em] text-walnut">BRAND EXPANSION MAP</p>
      <h1 className="mt-2 max-w-[28ch] text-[clamp(24px,2.6vw,44px)] font-bold leading-[1.2] tracking-[-0.8px] text-ink-strong">
        데스크 셋업 {ins.totalSetups}건 중 {pctExp}%에 입점 제안 데스크테리어 브랜드가 함께 놓여 있습니다
      </h1>
      <p className="mt-3 max-w-[70ch] text-[14px] leading-6 text-ink-meta">
        아카이브의 모든 기기 핀을 KREAM 기입점 테크 하드웨어와 신규 입점 제안 브랜드로 나눠 셋업 단위 동반 등장 빈도와 예상가 합계를 집계했습니다.
        테크 장비를 사는 고객의 책상에는 이미 가구 · 조명 · 모듈러 액세서리가 같이 있고, 이 카테고리를 열면 한 셋업당 객단가가 그만큼 늘어납니다.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
        <Kpi label="분석 셋업" value={`${ins.totalSetups}`} sub={`테크 + 확장 브랜드 동시 등장 ${ins.setupsWithBoth}건`} />
        <Kpi label="확장 브랜드 동반 등장" value={`${pctExp}%`} sub={`${ins.setupsWithExpansion}개 셋업 · 핀 ${exactExp + similarExp}개`} />
        <Kpi label="셋업당 KREAM 테크 장비 합계" value={`${formatManwon(ins.avgTechBasketKrw)}원`} sub="테크 장비가 있는 셋업 평균 (예상가)" />
        <Kpi label="확장 브랜드 동반 시 객단가" value={`+${ins.upliftPct}%`} sub={`셋업당 평균 +${formatManwon(ins.avgExpansionAddOnKrw)}원 추가`} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <BrandList title="KREAM 기입점 테크 하드웨어" caption="등장 셋업 수 · 평균 예상가" stats={ins.tech.slice(0, 10)} accent="white" total={ins.totalSetups} />
        <BrandList title="신규 입점 제안 · 데스크테리어 브랜드" caption="가구 · 조명 · 모듈러 · 하이엔드 오디오" stats={ins.expansion} accent="walnut" total={ins.totalSetups} />
      </div>

      <section className="mt-12">
        <div className="flex items-baseline justify-between border-b border-line pb-2">
          <h3 className="text-[15px] font-bold text-ink-strong">동반 등장 시너지 Top {ins.pairs.length}</h3>
          <span className="text-[11.5px] text-ink-meta">같은 셋업에 함께 놓인 브랜드 쌍</span>
        </div>
        <ol className="grid gap-x-10 sm:grid-cols-2">
          {ins.pairs.map((p, i) => (
            <li key={`${p.tech}-${p.expansion}`} className="flex items-center gap-3 border-b border-line py-2.5 text-[13px]">
              <span className="tnum w-6 text-[11px] font-bold text-ink-meta">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-bold text-ink">{p.tech}</span>
              <span className="text-ink-meta">×</span>
              <span className="font-bold text-walnut">{p.expansion}</span>
              <span className="tnum ml-auto text-ink-meta">{p.count}개 셋업</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-8 max-w-[90ch] text-[11.5px] leading-5 text-ink-meta">
        집계 기준: 아카이브 핀 전수(정확 매칭 + 사진 속 사물과 같은 계열의 유사 추천 포함, 확장 브랜드 기준 정확 {exactExp} · 유사 {similarExp}).
        예상가는 각 기기의 가격 기준(국내 출고가 · 공식몰 환산가 · 중고 시세 추정)을 따르며 실제 거래가와 다를 수 있습니다.
      </p>
    </div>
  );
}
