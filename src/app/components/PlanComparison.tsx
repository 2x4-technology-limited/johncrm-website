import { useContext, useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { LanguageContext } from '../translations/language';
import { wording } from '../services/catalog';
import './plan-comparison.css';

/** Supplementary features only. Keep charges and eligibility outside this disclosure. */
export function PlanComparison({ children }: { children: ReactNode }) {
  const t = wording(useContext(LanguageContext));
  const id = useId();
  const [open, setOpen] = useState(false);
  return <aside className="plan-compare">
    <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      {t('Compare features', '比较功能', '比較功能')}
      <ChevronDown size={16} aria-hidden />
    </button>
    <div id={id} aria-hidden={!open}>
      <div className="plan-comparison-content">{children}</div>
    </div>
  </aside>;
}
