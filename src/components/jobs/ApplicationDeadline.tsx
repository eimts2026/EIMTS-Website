"use client";

import { useLanguage } from "@/components/layout/SiteLanguage";

export function ApplicationDeadline({ date }: { date: string }) {
  const { locale, translate } = useLanguage();
  const deadline = new Date(date);
  if (Number.isNaN(deadline.getTime())) return <>{translate("View job details")}</>;
  const formatted = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(deadline);
  return <>{translate("Apply by")} <time dateTime={date}>{formatted}</time></>;
}
