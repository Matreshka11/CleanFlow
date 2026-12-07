import type { FC } from 'react';
import { Leaf } from 'lucide-react';

interface LogoProps {
  onClick?: () => void;
  companyName?: string;
}

export const Logo: FC<LogoProps> = ({ onClick, companyName = 'CleanFlow' }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
    >
      <span className="w-8 h-8 rounded-full bg-[#238867] flex items-center justify-center text-white transition-transform group-hover:scale-105">
        <Leaf className="w-4 h-4 stroke-[2.2]" />
      </span>
      <span className="text-[19px] font-bold tracking-tight text-[#202923]">
        {companyName}
      </span>
    </button>
  );
};
