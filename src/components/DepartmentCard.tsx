import React from 'react';
import {
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  Info,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { DEPARTMENT_DIRECTORY } from '../data/departmentDirectory';
import type { SupportCategoryId } from '../types/triage';

interface DepartmentCardProps {
  categoryId: SupportCategoryId;
  recommendationReason: string;
  issueLabel?: string;
}

export const DepartmentCard: React.FC<DepartmentCardProps> = ({
  categoryId,
  recommendationReason,
  issueLabel,
}) => {
  const dept = DEPARTMENT_DIRECTORY[categoryId];
  const primaryDestinationUrl = dept.supportPortalUrl || dept.officialWebsiteUrl;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {issueLabel && (
              <span className="rounded-md bg-[#0F2942] px-2 py-0.5 text-[11px] font-bold text-white">
                {issueLabel}
              </span>
            )}
            <span className="font-mono text-xs font-semibold text-slate-500">
              [{dept.departmentCode}]
            </span>
            {dept.isPlaceholderDemoConfig && (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                <ShieldCheck className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                Configurable Demo Links
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <Building2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0F2942] sm:text-lg">
              {dept.departmentName}
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">{dept.shortDescription}</p>
        </div>

        {primaryDestinationUrl ? (
          <a
            href={primaryDestinationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#173a5e]"
          >
            {dept.visitButtonLabel}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
            Contact details not configured
          </span>
        )}
      </div>

      {/* Why recommended */}
      <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-3.5 py-2.5 text-xs text-slate-700">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            <strong className="text-[#0F2942]">Why recommended:</strong> {recommendationReason}
          </span>
        </div>
      </div>

      {/* Contact & Portal Directory Details */}
      <div className="grid gap-3 text-xs sm:grid-cols-2">
        <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-semibold text-slate-700">Official Website</div>
            {dept.officialWebsiteUrl ? (
              <a
                href={dept.officialWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 break-all font-medium text-emerald-700 hover:underline"
              >
                {dept.officialWebsiteUrl}
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="mt-0.5 block text-slate-400">Contact details not configured</span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-semibold text-slate-700">Support Portal Link</div>
            {dept.supportPortalUrl ? (
              <a
                href={dept.supportPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 break-all font-medium text-emerald-700 hover:underline"
              >
                {dept.supportPortalUrl}
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="mt-0.5 block text-slate-400">Contact details not configured</span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-semibold text-slate-700">Contact Email</div>
            {dept.contactEmail ? (
              <a
                href={`mailto:${dept.contactEmail}`}
                className="mt-0.5 block break-all font-medium text-emerald-700 hover:underline"
              >
                {dept.contactEmail}
              </a>
            ) : (
              <span className="mt-0.5 block text-slate-400">Contact details not configured</span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-semibold text-slate-700">Phone Number</div>
            {dept.phoneNumber ? (
              <span className="mt-0.5 block font-medium text-slate-800">{dept.phoneNumber}</span>
            ) : (
              <span className="mt-0.5 block text-slate-400">Contact details not configured</span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 p-3 sm:col-span-2">
          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-semibold text-slate-700">Service / Appointment Booking Link</div>
            {dept.appointmentUrl ? (
              <a
                href={dept.appointmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 break-all font-medium text-emerald-700 hover:underline"
              >
                {dept.appointmentUrl}
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="mt-0.5 block text-slate-400">Contact details not configured</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
