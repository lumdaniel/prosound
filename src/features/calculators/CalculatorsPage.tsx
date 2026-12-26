import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calculator } from 'lucide-react';
import { Page, PageHeader } from '@/components/ui';
import { cn } from '@/lib/utils';
import { CALCULATOR_CATALOG, resolveCalculatorId, type CalculatorId } from './calculatorCatalog';
import { CrossoverCalc } from './components/CrossoverCalc';
import { DecibelGainCalc } from './components/DecibelGainCalc';
import { DelayCalc } from './components/DelayCalc';
import { ImpedanceCalc } from './components/ImpedanceCalc';
import { SplCalc } from './components/SplCalc';
import { WavelengthCalc } from './components/WavelengthCalc';

export default function CalculatorsPage() {
  const [params, setParams] = useSearchParams();
  const [active, setActive] = useState<CalculatorId>(() => resolveCalculatorId(params.get('calc')));

  useEffect(() => {
    const raw = params.get('calc');
    if (raw) setActive(resolveCalculatorId(raw));
  }, [params]);

  const selectCalc = (id: CalculatorId) => {
    setActive(id);
    setParams({ calc: id }, { replace: true });
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Live Acoustics & Electrical Engineering"
        title="Audio Engineering Calculators"
        subtitle="Precision field calculators for dB & gain staging, frequency/wavelength & SBIR, delay speaker alignment, speaker impedance safety, Linkwitz-Riley crossovers, and SPL throw."
        icon={Calculator}
        image="speakers"
        compact
      />

      {/* 6 Animated Hardware Selector Cards */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CALCULATOR_CATALOG.map((item) => {
          const Icon = item.icon;
          const isSelected = active === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ y: -3 }}
              onClick={() => selectCalc(item.id)}
              className={cn(
                'panel relative overflow-hidden p-4 text-left transition',
                isSelected ? 'border-accent shadow-glow' : 'hover:border-accent/40',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-fg">{item.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.tagline}</p>
                </div>
                <span
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl border',
                    isSelected
                      ? 'border-accent/50 bg-accent/15 text-accent'
                      : 'border-line bg-surface-2 text-subtle',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 truncate rounded-md border border-line/60 bg-surface-2/80 px-2.5 py-1 font-mono text-[11px] text-accent">
                {item.formulaPreview}
              </p>
            </motion.button>
          );
        })}
      </div>

      {active === 'db' && <DecibelGainCalc />}
      {active === 'wavelength' && <WavelengthCalc />}
      {active === 'delay' && <DelayCalc />}
      {active === 'impedance' && <ImpedanceCalc />}
      {active === 'crossover' && <CrossoverCalc />}
      {active === 'spl' && <SplCalc />}
    </Page>
  );
}
