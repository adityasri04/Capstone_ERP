import { ReactNode } from "react";
import {
  HRMS_DETAIL_ACTION_BUTTON_CLASS,
  HRMS_DETAIL_CARD_CLASS,
  HRMS_DETAIL_CONTAINER_CLASS,
  HRMS_DETAIL_PAGE_CLASS,
  HrmsDetailField,
  HrmsDetailHeader,
  HrmsDetailSection,
  HrmsDetailTone,
} from "./detailComponents";

export const HRMS_FORM_PAGE_CLASS = HRMS_DETAIL_PAGE_CLASS;
export const HRMS_FORM_CONTAINER_CLASS = HRMS_DETAIL_CONTAINER_CLASS;
export const HRMS_FORM_CARD_CLASS = HRMS_DETAIL_CARD_CLASS;
export const HRMS_FORM_ACTION_BUTTON_CLASS = HRMS_DETAIL_ACTION_BUTTON_CLASS;

interface HrmsFormPageProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
  children: ReactNode;
}

export function HrmsFormPage({ icon, title, subtitle, actions, breadcrumb, children }: HrmsFormPageProps) {
  return (
    <div className={HRMS_FORM_PAGE_CLASS}>
      <div className={HRMS_FORM_CONTAINER_CLASS}>
        <HrmsDetailHeader icon={icon} title={title} subtitle={subtitle} actions={actions} breadcrumb={breadcrumb} />
        {children}
      </div>
    </div>
  );
}

interface HrmsFormSectionProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  tone?: HrmsDetailTone;
  actions?: ReactNode;
  children: ReactNode;
}

export function HrmsFormSection({ icon, title, subtitle, tone = "blue", actions, children }: HrmsFormSectionProps) {
  return (
    <HrmsDetailSection icon={icon} title={title} subtitle={subtitle} tone={tone} actions={actions}>
      {children}
    </HrmsDetailSection>
  );
}

export { HrmsDetailField as HrmsFormField };

