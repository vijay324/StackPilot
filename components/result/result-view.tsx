"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Collapsible } from "radix-ui";
import { useMemo, useState } from "react";
import { LayerRow, ScalingTimeline } from "@/components/result/stack-card";
import { TechLogo } from "@/components/result/tech-logo";
import { Button } from "@/components/ui/button";
import type {
  AssembledStack,
  ChosenLayer,
  RecommendationResult,
} from "@/lib/types";
import { RESULT_GROUPS } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ResultActions() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this result URL", url);
    }
  }

  return (
    <div className="mt-12 flex flex-col gap-3 sm:flex-row">
      <Button type="button" onClick={share} className="sm:min-w-40">
        {copied ? "Copied" : "Share result"}
      </Button>
      <Button asChild variant="outline">
        <Link href="/wizard">Start over</Link>
      </Button>
    </div>
  );
}

function groupLayers(layers: ChosenLayer[]) {
  return RESULT_GROUPS.map((group) => ({
    ...group,
    items: layers.filter((item) => group.layers.includes(item.layer)),
  })).filter((group) => group.items.length > 0);
}

function StackOverview({ layers }: { layers: ChosenLayer[] }) {
  const groups = groupLayers(layers);
  if (groups.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="overview-heading" className="mt-10">
      <h2 id="overview-heading" className="sr-only">
        Stack at a glance
      </h2>
      <div className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
        {groups.map((group) => (
          <div key={group.id} className="bg-card px-4 py-4">
            <p className="font-mono text-xs text-primary">{group.title}</p>
            <ul className="mt-3 space-y-2">
              {group.items.map((item) => (
                <li
                  key={`${item.layer}-${item.chosen.component.id}`}
                  className="flex items-center gap-2.5"
                >
                  <TechLogo
                    componentId={item.chosen.component.id}
                    name={item.chosen.component.name}
                    size="sm"
                  />
                  <span className="font-mono text-sm text-foreground">
                    {item.chosen.component.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function PerspectiveCard({
  item,
  technical,
}: {
  item: AssembledStack;
  technical: boolean;
}) {
  const [open, setOpen] = useState(false);
  const label =
    item.perspective === "low-ops"
      ? "Lowest operations"
      : item.perspective === "portable"
        ? "Most portable"
        : item.perspective === "scale"
          ? "Maximum scale headroom"
          : "Alternative";
  const groups = groupLayers(item.layers);

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      <Collapsible.Trigger className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-md border border-border bg-card px-4 py-3 text-left transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span>
          <span className="font-mono text-xs text-muted-foreground">
            {label}
          </span>
          <span className="mt-1 block font-mono text-sm text-foreground">
            {item.title}
          </span>
        </span>
        <span className="flex items-center gap-3 text-muted-foreground">
          <span className="font-mono text-xs">{item.score}</span>
          <ChevronDown
            className={cn(
              "size-4 motion-safe:transition-transform",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </span>
      </Collapsible.Trigger>
      <Collapsible.Content className="overflow-hidden data-[state=open]:animate-in">
        <div className="border-x border-b border-border px-4 py-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {technical ? item.summary : item.plainSummary}
          </p>
          <div className="mt-4 space-y-4">
            {groups.map((group) => (
              <div key={group.id}>
                <p className="font-mono text-xs text-primary">{group.title}</p>
                <ul className="mt-2 space-y-1.5">
                  {group.items.map((layer) => (
                    <li
                      key={`${layer.layer}-${layer.chosen.component.id}`}
                      className="flex items-center gap-2 font-mono text-xs text-muted-foreground"
                    >
                      <TechLogo
                        componentId={layer.chosen.component.id}
                        name={layer.chosen.component.name}
                        size="sm"
                      />
                      {layer.chosen.component.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

export function ResultView({ result }: { result: RecommendationResult }) {
  const { bestOverall, alternatives, profile } = result;
  const [technical, setTechnical] = useState(profile.role !== "founder");

  const visibleLayers = useMemo(() => {
    if (technical) {
      return bestOverall.layers;
    }
    return bestOverall.layers.filter((item) => item.layer !== "observability");
  }, [bestOverall.layers, technical]);

  const groups = groupLayers(visibleLayers);

  return (
    <article>
      <p className="font-mono text-xs text-primary">
        Best Overall Recommendation
      </p>
      <h1 className="mt-3 font-mono text-2xl leading-snug tracking-tight text-balance sm:text-4xl">
        {bestOverall.title}
      </h1>
      <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted-foreground">
        {technical ? bestOverall.summary : bestOverall.plainSummary}
      </p>
      <p className="mt-3 font-mono text-xs text-muted-foreground">
        Match score {bestOverall.score} / 100
      </p>
      <div className="mt-6">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setTechnical((value) => !value)}
        >
          {technical ? "Show plain language" : "Show technical detail"}
        </Button>
      </div>
      <StackOverview layers={visibleLayers} />
      {groups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`${group.id}-heading`}
          className="mt-14"
        >
          <h2
            id={`${group.id}-heading`}
            className="text-sm font-medium text-muted-foreground"
          >
            {group.title}
          </h2>
          <div className="mt-6">
            {group.items.map((item) => (
              <LayerRow
                key={`${item.layer}-${item.chosen.component.id}`}
                item={item}
                technical={technical}
              />
            ))}
          </div>
        </section>
      ))}
      <ScalingTimeline story={bestOverall.scaling} />
      {alternatives.length > 0 ? (
        <section aria-labelledby="alt-heading" className="mt-14">
          <h2
            id="alt-heading"
            className="text-sm font-medium text-muted-foreground"
          >
            Other ways to slice it
          </h2>
          <div className="mt-4 flex flex-col gap-2">
            {alternatives.map((item) => (
              <PerspectiveCard
                key={item.perspective ?? item.title}
                item={item}
                technical={technical}
              />
            ))}
          </div>
        </section>
      ) : null}
      <ResultActions />
    </article>
  );
}
