"use client";

import { useState } from "react";
import { inline } from "@/components/Layout";

type Plan = { title: string; body: string; items?: { title: string; body: string }[]; ctas?: { label: string; href: string }[] };
type PlansSection = { id: string; title: string; body: string; items?: Plan[] };

export default function PricingPlans({ monthly, annual, strings }: { monthly: PlansSection; annual: PlansSection; strings: Record<string, string> }) {
  const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
  const section = period === "monthly" ? monthly : annual;
  return <div className="kf-pricing-product">
    <div className="kf-period" role="group" aria-label={strings.chooseBillingPeriod}>
      <button type="button" aria-pressed={period === "monthly"} onClick={() => setPeriod("monthly")}>{strings.monthly}</button>
      <button type="button" aria-pressed={period === "annual"} onClick={() => setPeriod("annual")}>{strings.annual}</button>
    </div>
    <p className="kf-period-note">{period === "annual" ? annual.body : monthly.body}</p>
    <div className="kf-plan-grid" data-period={period}>
      {section.items?.map((plan) => {
        const isFree = plan.title === "Free";
        const featured = plan.title === "Pro";
        return <article className={featured ? "kf-plan kf-plan-featured" : "kf-plan"} key={plan.title}>
          {featured ? <span className="kf-plan-badge">{strings.recommended || "Recommended"}</span> : null}
          <h3>{plan.title}</h3>
          <p className="kf-plan-body">{plan.body}</p>
          {plan.items ? <ul>{plan.items.map((item) => <li key={item.title}><strong>{item.title}</strong><span>{inline(item.body)}</span></li>)}</ul> : null}
          {isFree ? <a className="kf-primary kf-plan-action" href="/#tool">{plan.ctas?.[0]?.label || strings.freePlanAction}</a> : <span className="kf-coming" role="status" aria-label={`${plan.title}: ${strings.comingSoon}`}>{strings.comingSoon}</span>}
        </article>;
      })}
    </div>
  </div>;
}
