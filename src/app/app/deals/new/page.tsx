"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, FormError } from "@/components/ui/input";
import { computeSplitFromPercent, formatPaise, rupeesToPaise } from "@/lib/domain/money";
import { CATEGORY_LABELS, CATEGORY_VALUES } from "@/lib/validation/schemas";
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react";

const steps = ["Client", "Project", "Financials", "Revisions", "Terms", "Review"];

export default function NewDealWizardPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [clientName, setClientName] = React.useState("");
  const [clientEmail, setClientEmail] = React.useState("");
  const [projectTitle, setProjectTitle] = React.useState("");
  const [category, setCategory] = React.useState<(typeof CATEGORY_VALUES)[number]>("video_editing");
  const [scope, setScope] = React.useState("");
  const [deliverables, setDeliverables] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [totalRupees, setTotalRupees] = React.useState("10000");
  const [advancePercent, setAdvancePercent] = React.useState("40");
  const [revisionLimit, setRevisionLimit] = React.useState("2");
  const [cancellationTerms, setCancellationTerms] = React.useState(
    "If cancelled after work begins, the advance covers completed effort up to cancellation. Scope changes require a new deal."
  );
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [serverMessage, setServerMessage] = React.useState<{ type: "success" | "info"; text: string } | null>(null);

  const previewSplit = React.useMemo(() => {
    try {
      const totalPaise = rupeesToPaise(Number(totalRupees));
      return computeSplitFromPercent(totalPaise, Number(advancePercent));
    } catch {
      return null;
    }
  }, [totalRupees, advancePercent]);

  function nextStep() {
    setError(null);
    if (step === 0 && (!clientName.trim() || !clientEmail.includes("@"))) {
      setError("Enter a valid client name and email address.");
      return;
    }
    if (step === 1 && (projectTitle.trim().length < 3 || scope.trim().length < 10 || deliverables.trim().length < 3)) {
      setError("Provide a project title, scope (min 10 chars), and deliverables.");
      return;
    }
    if (step === 2 && !previewSplit) {
      setError("Enter a valid INR total (₹100–₹5,00,000) and advance % (10–100%).");
      return;
    }
    setStep((s) => Math.min(steps.length - 1, s + 1));
  }

  async function saveDraft() {
    setError(null);
    setServerMessage(null);
    setSaving(true);
    try {
      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          projectTitle,
          category,
          scope,
          deliverables,
          dueDate: dueDate || null,
          totalRupees: Number(totalRupees),
          advancePercent: Number(advancePercent),
          revisionLimit: Number(revisionLimit),
          cancellationTerms,
        }),
      });
      const data = (await res.json()) as { deal?: { id: string }; error?: string };
      if (res.status === 503 || res.status === 401) {
        setServerMessage({
          type: "info",
          text: data.error ?? "Connect Supabase and log in to persist this deal draft.",
        });
        return;
      }
      if (!res.ok || !data.deal) {
        setError(data.error ?? "Could not save deal draft.");
        return;
      }
      setServerMessage({ type: "success", text: "Deal draft saved! Redirecting..." });
      router.push(`/app/deals/${data.deal.id}`);
    } catch {
      setError("Network error while saving deal draft.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create a new deal</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          All amounts are calculated in integer paise on the server and locked after client OTP acceptance.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {steps.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx <= step && setStep(idx)}
            className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
              idx === step
                ? "border-foreground bg-foreground text-primary-foreground"
                : idx < step
                ? "border-border bg-surface text-foreground"
                : "border-border bg-surface-muted/40 text-muted-foreground"
            }`}
          >
            {idx + 1}. {label}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Step {step + 1}: {steps[step]}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 ? (
            <>
              <div>
                <Label htmlFor="clientName">Client name</Label>
                <Input id="clientName" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Rohan Verma" />
              </div>
              <div>
                <Label htmlFor="clientEmail">Client email (used for 6-digit OTP acceptance)</Label>
                <Input id="clientEmail" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="rohan@creator.in" />
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div>
                <Label htmlFor="projectTitle">Project title</Label>
                <Input id="projectTitle" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="YouTube Documentary Edit (12 min)" />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as (typeof CATEGORY_VALUES)[number])}
                  className="flex h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground"
                >
                  {CATEGORY_VALUES.map((c) => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="scope">Project scope</Label>
                <Textarea id="scope" value={scope} onChange={(e) => setScope(e.target.value)} placeholder="Storyline edit, color grading, sound mixing, subtitles..." />
              </div>
              <div>
                <Label htmlFor="deliverables">Deliverables</Label>
                <Textarea id="deliverables" value={deliverables} onChange={(e) => setDeliverables(e.target.value)} placeholder="1 × 4K MP4 master export + 1 × watermarked review copy" />
              </div>
              <div>
                <Label htmlFor="dueDate">Due date (optional)</Label>
                <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="totalRupees">Total project amount (INR)</Label>
                  <Input id="totalRupees" type="number" min={100} max={500000} value={totalRupees} onChange={(e) => setTotalRupees(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="advancePercent">Advance percentage (%)</Label>
                  <Input id="advancePercent" type="number" min={10} max={100} value={advancePercent} onChange={(e) => setAdvancePercent(e.target.value)} />
                </div>
              </div>
              {previewSplit ? (
                <div className="grid grid-cols-3 gap-3 rounded-md border border-border bg-surface-muted/50 p-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Total</p>
                    <p className="mt-1 text-sm font-semibold tabular-nums">{formatPaise(previewSplit.totalPaise)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Advance ({previewSplit.advancePercent}%)</p>
                    <p className="mt-1 text-sm font-semibold tabular-nums">{formatPaise(previewSplit.advancePaise)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Balance</p>
                    <p className="mt-1 text-sm font-semibold tabular-nums">{formatPaise(previewSplit.balancePaise)}</p>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          {step === 3 ? (
            <div>
              <Label htmlFor="revisionLimit">Included revision limit (0–10)</Label>
              <Input id="revisionLimit" type="number" min={0} max={10} value={revisionLimit} onChange={(e) => setRevisionLimit(e.target.value)} />
              <p className="mt-2 text-xs text-muted-foreground">
                Additional work or changes outside the accepted scope require a new deal.
              </p>
            </div>
          ) : null}

          {step === 4 ? (
            <div>
              <Label htmlFor="cancellationTerms">Terms & cancellation policy</Label>
              <Textarea id="cancellationTerms" value={cancellationTerms} onChange={(e) => setCancellationTerms(e.target.value)} />
              <p className="mt-2 text-xs text-muted-foreground">
                User-written terms are not represented as legally reviewed advice. Clients must accept these exact
                terms before paying the advance.
              </p>
            </div>
          ) : null}

          {step === 5 ? (
            <div className="space-y-3 text-sm">
              <div className="rounded-md border border-border bg-surface-muted/40 p-4 space-y-2 text-xs">
                <p><span className="text-muted-foreground">Client:</span> <strong>{clientName}</strong> ({clientEmail})</p>
                <p><span className="text-muted-foreground">Project:</span> <strong>{projectTitle}</strong></p>
                <p><span className="text-muted-foreground">Category:</span> {CATEGORY_LABELS[category]}</p>
                <p><span className="text-muted-foreground">Revisions included:</span> {revisionLimit}</p>
                {previewSplit ? (
                  <p>
                    <span className="text-muted-foreground">Split:</span>{" "}
                    <strong>{formatPaise(previewSplit.totalPaise)}</strong> total ·{" "}
                    {formatPaise(previewSplit.advancePaise)} advance · {formatPaise(previewSplit.balancePaise)} balance
                  </p>
                ) : null}
              </div>

              {serverMessage ? (
                <div
                  className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
                    serverMessage.type === "success"
                      ? "border-success/30 bg-success-muted text-success"
                      : "border-warning/30 bg-warning-muted/50 text-warning"
                  }`}
                >
                  {serverMessage.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <p>{serverMessage.text}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          <FormError message={error ?? undefined} />

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || saving}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {step < steps.length - 1 ? (
              <Button onClick={nextStep}>
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={saveDraft} loading={saving}>
                Save draft deal
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
