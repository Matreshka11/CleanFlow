import type { FC, ReactNode } from 'react';
import { Check } from 'lucide-react';

export const OptionBtn: FC<{
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}> = ({ active, onClick, children, className = '' }) => {
  const base = 'rounded-[12px] border text-[14px] font-medium transition-colors cursor-pointer';
  const state = active
    ? 'bg-[#E4F3EB] border-[#238867] text-[#202923]'
    : 'bg-white border-[#E7ECE7] text-[#202923] hover:border-[#238867]/50';
  return (
    <button type="button" onClick={onClick} className={[base, state, className].join(' ')}>
      {children}
    </button>
  );
};

export const CheckCard: FC<{
  checked: boolean;
  onClick: () => void;
  label: string;
  priceText: string;
}> = ({ checked, onClick, label, priceText }) => {
  const cardCls = checked
    ? 'bg-[#E4F3EB] border-[#238867]'
    : 'bg-white border-[#E7ECE7] hover:border-[#238867]/40';
  const boxCls = checked
    ? 'bg-[#238867] border-[#238867] text-white'
    : 'bg-white border-[#D0D7D2]';

  return (
    <button
      type="button"
      onClick={onClick}
      className={['flex items-center justify-between px-4 py-3.5 rounded-[12px] border text-left transition-colors cursor-pointer', cardCls].join(' ')}
    >
      <span className="flex items-center gap-3">
        <span className={['w-5 h-5 rounded-[6px] flex items-center justify-center border', boxCls].join(' ')}>
          {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
        </span>
        <span className="text-[14px] font-medium text-[#202923]">{label}</span>
      </span>
      <span className="text-[13px] text-[#6B756E]">{priceText}</span>
    </button>
  );
};