import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type HrmsDetailTone = "blue" | "purple" | "green" | "orange" | "teal" | "pink" | "slate" | "amber";

const toneStyles: Record<HrmsDetailTone, { iconBg: string; accentDot: string }> = {
  blue: {
    iconBg: "from-[#3f5fff] to-[#5f75ff]",
    accentDot: "bg-[#4d6bff]",
  },
  purple: {
    iconBg: "from-[#765fff] to-[#8f78ff]",
    accentDot: "bg-[#7c5dff]",
  },
  green: {
    iconBg: "from-[#2acb81] to-[#3adc97]",
    accentDot: "bg-[#27c27a]",
  },
  orange: {
    iconBg: "from-[#ff9f43] to-[#ff7f24]",
    accentDot: "bg-[#ff8b3d]",
  },
  teal: {
    iconBg: "from-[#13b5c2] to-[#2ad9e4]",
    accentDot: "bg-[#14b3c0]",
  },
  pink: {
    iconBg: "from-[#ff6fb1] to-[#ff85c2]",
    accentDot: "bg-[#ff6bac]",
  },
  slate: {
    iconBg: "from-[#5f6f92] to-[#7887a6]",
    accentDot: "bg-[#667296]",
  },
  amber: {
    iconBg: "from-[#facc15] to-[#f59e0b]",
    accentDot: "bg-[#f6b31c]",
  },
};

export const HRMS_DETAIL_PAGE_CLASS = "min-h-screen bg-[#f6f7fb] px-8 py-10";
export const HRMS_DETAIL_CONTAINER_CLASS = "mx-auto max-w-6xl space-y-6";
export const HRMS_DETAIL_CARD_CLASS = "rounded-[28px] border border-[#e4e8f5] bg-white px-8 py-6 shadow-[0_20px_48px_-30px_rgba(63,76,125,0.28)]";

interface HrmsDetailHeaderProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  tone?: HrmsDetailTone;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
}

export function HrmsDetailHeader({ icon, title, subtitle, tone = "blue", actions, breadcrumb }: HrmsDetailHeaderProps) {
  const toneStyle = toneStyles[tone] ?? toneStyles.blue;

  return (
    <div className="space-y-3">
      {breadcrumb ? <div className="text-sm font-medium text-[#70799f]">{breadcrumb}</div> : null}
      <div className={HRMS_DETAIL_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-[16px] bg-gradient-to-br text-white shadow-[0_16px_32px_-26px_rgba(64,86,187,0.48)]",
                toneStyle.iconBg,
              )}
            >
              {icon}
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-[#111a2f]">{title}</h1>
              {subtitle ? <p className="text-sm text-[#68729b]">{subtitle}</p> : null}
            </div>
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
        </div>
      </div>
    </div>
  );
}

interface HrmsDetailSectionProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  tone?: HrmsDetailTone;
  actions?: ReactNode;
  children: ReactNode;
}

export function HrmsDetailSection({ icon, title, subtitle, tone = "blue", actions, children }: HrmsDetailSectionProps) {
  const toneStyle = toneStyles[tone] ?? toneStyles.blue;

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-[#e4e8f5] bg-white shadow-[0_18px_45px_-32px_rgba(63,76,125,0.28)]">
      <div className="relative border-b border-[#edf0fa] bg-[#f7f9ff] px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br text-white shadow-[0_14px_26px_-20px_rgba(64,86,187,0.45)]",
                toneStyle.iconBg,
              )}
            >
              {icon}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={cn("h-2.5 w-2.5 rounded-full", toneStyle.accentDot)} />
                <h2 className="text-lg font-semibold text-[#111a2f]">{title}</h2>
              </div>
              {subtitle ? <p className="text-xs font-medium text-[#667095]">{subtitle}</p> : null}
            </div>
          </div>
          {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
        </div>
      </div>
      <div className="px-6 py-6">{children}</div>
    </div>
  );
}

interface HrmsDetailFieldProps {
  label: string;
  value: ReactNode;
  tone?: HrmsDetailTone;
  accentClass?: string;
  className?: string;
}

export function HrmsDetailField({ label, value, tone = "blue", accentClass, className }: HrmsDetailFieldProps) {
  const toneStyle = toneStyles[tone] ?? toneStyles.blue;
  const accent = accentClass ?? toneStyle.accentDot;

  const displayValue = formatDetailValue(value);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2 text-[13px] font-semibold text-[#546086]">
        <span className={cn("h-2.5 w-2.5 rounded-full", accent)} />
        <span className="tracking-tight">{label}</span>
      </div>
      <div className="rounded-[14px] border border-[#d9dde9] bg-[#f4f6fb] px-5 py-3 text-[15px] font-semibold text-[#121a35] shadow-[0_10px_26px_-24px_rgba(55,63,106,0.32)]">
        {displayValue}
      </div>
    </div>
  );
}

export function formatDetailValue(value: any): ReactNode {
  if (value === null || value === undefined) {
    return "-";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "number") {
    return value.toLocaleString();
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return "-";
    }

    if (/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(trimmed)) {
      return trimmed.split("T")[0];
    }

    return trimmed;
  }

  if (value instanceof Date) {
    return value.toISOString().split("T")[0];
  }

  return value;
}

export const HRMS_DETAIL_ACTION_BUTTON_CLASS =
  "inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#3f60ff] to-[#2d49f7] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_16px_40px_-28px_rgba(47,70,180,0.5)] transition hover:shadow-[0_18px_44px_-26px_rgba(47,70,180,0.5)]";

