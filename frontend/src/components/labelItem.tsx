import { Skeleton } from "./ui/skeleton";

export default function LabelItem({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="text-gray-500 text-sm">{label}</h2>

      {children && <h1 className="text-lg">{children}</h1>}

      {!children && children !== 0 && <Skeleton className="m-1 h-4 w-[200px]" />}
    </div>
  );
}
