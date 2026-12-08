import { Wave } from "../wave";

type Props = {
  className?: string;
};

export default function LoadingIndicator({ className = "" }: Props) {
  return (
    <div
      className={`flex min-h-40 w-full items-center justify-center gap-3 text-sm text-[#62685F] ${className}`}
    >
      <Wave className="h-5 w-10 shrink-0 text-[#465640]" />
    </div>
  );
}
