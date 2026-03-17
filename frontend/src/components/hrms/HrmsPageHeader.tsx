import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { ReactNode, isValidElement } from "react";

type Tone = "blue" | "green" | "yellow" | "red" | "indigo" | "purple" | "gray";

export interface HrmsSummaryStat {
  label: string;
  value: ReactNode;
  helperText?: ReactNode;
  icon?: ReactNode;
  tone?: Tone;
}

interface HrmsPageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon | React.ElementType | ReactNode;
  iconTone?: Tone;
  stats?: HrmsSummaryStat[];
  actions?: ReactNode;
  breadcrumb?: ReactNode;
}

const toneToClasses: Record<Tone, { background: string; text: string; ring: string; icon: string; border?: string }> = {
  blue: {
    background: "bg-sky-50",
    text: "text-sky-700",
    ring: "ring-1 ring-sky-100",
    icon: "bg-sky-100 text-sky-600",
  },
  green: {
    background: "bg-emerald-50",
    text: "text-emerald-700",
    ring: "ring-1 ring-emerald-100",
    icon: "bg-emerald-100 text-emerald-600",
  },
  yellow: {
    background: "bg-amber-50",
    text: "text-amber-700",
    ring: "ring-1 ring-amber-100",
    icon: "bg-amber-100 text-amber-600",
  },
  red: {
    background: "bg-rose-50",
    text: "text-rose-700",
    ring: "ring-1 ring-rose-100",
    icon: "bg-rose-100 text-rose-600",
  },
  indigo: {
    background: "bg-indigo-50",
    text: "text-indigo-700",
    ring: "ring-1 ring-indigo-100",
    icon: "bg-indigo-100 text-indigo-600",
  },
  purple: {
    background: "bg-violet-50",
    text: "text-violet-700",
    ring: "ring-1 ring-violet-100",
    icon: "bg-violet-100 text-violet-600",
  },
  gray: {
    background: "bg-slate-50",
    text: "text-slate-700",
    ring: "ring-1 ring-slate-100",
    icon: "bg-slate-100 text-slate-600",
  },
};

const defaultTone = toneToClasses.blue;

export function HrmsPageHeader({
  title,
  description,
  icon,
  stats,
  actions,
  breadcrumb,
}: HrmsPageHeaderProps) {
  let IconComponent: React.ElementType | null = null;
  let IconElement: ReactNode = null;

  if (icon) {
    if (isValidElement(icon)) {
      IconElement = icon;
    } else if (typeof icon === "function" || typeof icon === "object") {
      IconComponent = icon as React.ElementType;
    }
  }

  return (
    <div className="space-y-6">
      {breadcrumb ? <div className="text-sm text-slate-500">{breadcrumb}</div> : null}

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow-sm">
  <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
    <div className="flex items-start gap-4">
      <div className="rounded-2xl bg-sky-600 p-4 text-white shadow-lg shadow-sky-200">
        {IconComponent ? <IconComponent className="h-8 w-8" /> : IconElement}
      </div>
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 md:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-slate-600 md:text-base">{description}</p>
        ) : null}
      </div>
    </div>

    {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
  </div>
</div>

      {stats && stats.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const statTone = toneToClasses[stat.tone ?? "blue"] ?? defaultTone;
            return (
              <div
                key={`${stat.label}-${index}`}
                className={cn(
                  "relative overflow-hidden rounded-2xl border bg-white px-5 py-4 shadow-sm transition hover:shadow-md",
                  statTone.ring,
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{stat.label}</p>
                    <div className={cn("text-2xl font-semibold", statTone.text)}>{stat.value}</div>
                    {stat.helperText ? <div className="text-xs text-slate-500">{stat.helperText}</div> : null}
                  </div>
                  {stat.icon ? (
                    <div className={cn("rounded-xl p-2", statTone.icon)}>{stat.icon}</div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}


