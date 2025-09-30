"use client";

import type React from "react";
import { useState, useTransition } from "react";
import { CircleCheck, CircleX, Info, Lightbulb, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const popularItems = [
  "water bottle",
  "pizza box",
  "plastic bag",
  "aluminum can",
  "cardboard",
  "coffee cup",
];

type RecycleResult =
  | {
      status: "yes" | "no";
      item: string;
      description: string;
      tip: string;
    }
  | {
      status: "unknown";
      item: string;
      description: string;
      tip: string;
    };

export function RecycleChecker() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<RecycleResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) {
      setError("Please enter an item to check.");
      setResult(null);
      return;
    }

    startTransition(async () => {
      try {
        setError(null);

        const response = await fetch("/api/is-recyclable", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ query: trimmed }),
        });

        const data = (await response.json()) as
          | RecycleResult
          | { message: string };

        if (!response.ok) {
          if ("message" in data) {
            setError(data.message);
            setResult(null);
            return;
          }

          setResult(data as RecycleResult);
          return;
        }

        setResult(data as RecycleResult);
      } catch (fetchError) {
        console.error("[RecycleChecker] fetch error", fetchError);
        setError(
          "Something went wrong while checking recyclability. Please try again."
        );
        setResult(null);
      }
    });
  };

  const handleChipClick = (value: string) => {
    setQuery(value);
    setError(null);
    setResult(null);
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
        <header className="text-center">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Can I Recycle This?
          </h1>
          <p className="mt-3 text-balance text-base leading-relaxed text-muted-foreground md:text-lg">
            Get instant answers about recyclability
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-4 text-muted-foreground">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Enter item (e.g., pizza box, water bottle)"
              className="h-12 rounded-2xl border-input bg-background pl-12 pr-4 text-base"
              aria-label="Recyclable item search"
            />
          </div>
          <Button
            type="submit"
            className="h-12 rounded-2xl px-8 text-base font-semibold"
            disabled={isPending}
          >
            {isPending ? "Checking..." : "Check"}
          </Button>
        </form>

        {error ? (
          <div className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-destructive">
            <div className="flex items-start gap-3">
              <CircleX className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">We ran into an issue</p>
                <p className="mt-1 text-sm text-destructive/80">{error}</p>
              </div>
            </div>
          </div>
        ) : null}

        {!error && result ? (
          <div className="mt-6 rounded-2xl border border-border bg-muted/20 p-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                {result.status === "yes" ? (
                  <CircleCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                ) : (
                  <CircleX
                    className="mt-0.5 h-5 w-5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className="text-lg font-semibold text-foreground">
                    <span
                      className={
                        result.status === "yes"
                          ? "text-primary"
                          : "text-destructive"
                      }
                    >
                      {result.status === "yes"
                        ? "YES"
                        : result.status === "no"
                        ? "NO"
                        : "UNKNOWN"}
                    </span>{" "}
                    - {result.item}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {result.description}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-accent/30 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                <Lightbulb
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p>
                  <span className="font-medium text-foreground">Tip:</span>{" "}
                  {result.tip}
                </p>
              </div>

              {result.status === "unknown" ? (
                <div className="flex items-start gap-3 rounded-xl bg-card px-4 py-3 text-sm text-foreground">
                  <Info
                    className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <p>
                    We’re constantly adding new guidance. Check back soon or
                    consult your local recycling authority.
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mt-10 text-center">
          <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Popular searches:
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {popularItems.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleChipClick(item)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  query.toLowerCase() === item
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
