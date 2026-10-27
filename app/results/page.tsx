"use client";

import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  materials,
  calculateCarbon,
  buildingTypes,
  countries,
} from "../../lib/carbon";

const colors: Record<string, string> = {
  concrete: "bg-emerald-700",
  steel: "bg-teal-500",
  timber: "bg-lime-500",
  glass: "bg-sky-500",
  brick: "bg-amber-500",
};

function ResultsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  const { building, country, results, total } = useMemo(() => {
    const params = new URLSearchParams(query);
    const selectedBuilding = params.get("building") ?? "";
    const selectedCountry = params.get("country") ?? "";

    const quantities: Record<string, number> = {};

    materials.forEach((material) => {
      const rawValue = params.get(material.id);
      const value = rawValue === null ? 0 : Number(rawValue);

      quantities[material.id] =
        Number.isFinite(value) && value >= 0 ? value : 0;
    });

    return {
      building: buildingTypes.includes(selectedBuilding)
        ? selectedBuilding
        : "Not specified",
      country: countries.includes(selectedCountry)
        ? selectedCountry
        : "Not specified",
      ...calculateCarbon(quantities),
    };
  }, [query]);

  const biggestContributor = results.reduce(
    (biggest, current) =>
      current.emissions > biggest.emissions ? current : biggest,
    results[0]
  );

  const formatNumber = (value: number) =>
    value.toLocaleString(undefined, {
      maximumFractionDigits: 2,
    });

  const drivingDistance = total / 0.2;

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 shadow-md">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/30 bg-white/20 text-lg font-bold text-white">
                C
              </div>
            </div>

            <div>
              <p className="text-xl font-extrabold tracking-tight text-slate-900">
                <span className="text-emerald-700">Carbon</span>Estimator
              </p>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Embodied Carbon Tool
              </p>
            </div>
          </Link>

          <Link
            href="/calculator"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-100"
          >
            <span>Back to Calculator</span>
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10">
          <p className="font-semibold text-emerald-700">
            Embodied Carbon Analysis
          </p>

          <h1 className="mt-3 text-4xl font-bold">Your Carbon Results</h1>

          <p className="mt-4 text-slate-600">
            Explore the estimated embodied carbon emissions associated with your
            selected building materials.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Estimated Embodied Carbon
            </p>

            <p className="mt-4 break-words text-3xl font-bold text-emerald-800">
              {formatNumber(total)}
            </p>

            <p className="mt-2 text-slate-600">kg CO₂e</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="text-sm text-slate-500">Largest Contributor</p>

            <p className="mt-4 text-2xl font-bold">
              {total > 0 ? biggestContributor.name : "None"}
            </p>

            <p className="mt-2 text-slate-600">
              {total > 0
                ? `${formatNumber(
                    (biggestContributor.emissions / total) * 100
                  )}% of total emissions`
                : "No emissions entered"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="text-sm text-slate-500">Selected Building</p>

            <p className="mt-4 text-xl font-bold">{building}</p>

            <p className="mt-2 text-slate-600">{country}</p>
          </div>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-bold">Emissions by Material</h2>

          <p className="mt-2 text-slate-600">
            A breakdown of each building material&apos;s estimated
            contribution to the total emissions.
          </p>

          <div className="mt-8 space-y-6">
            {results.map((material) => {
              const percentage =
                total > 0 ? (material.emissions / total) * 100 : 0;

              return (
                <div key={material.id}>
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <span className="font-semibold">{material.name}</span>

                    <span className="text-sm text-slate-600">
                      {formatNumber(material.emissions)} kg CO₂e
                    </span>
                  </div>

                  <div className="h-5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${colors[material.id]}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>

                  <p className="mt-2 text-right text-sm text-slate-500">
                    {formatNumber(percentage)}%
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-7">
            <h2 className="text-2xl font-bold">Detailed Material Report</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-100 text-sm text-slate-600">
                <tr>
                  <th className="px-6 py-4">Material</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Emission Factor</th>
                  <th className="px-6 py-4">Emissions</th>
                </tr>
              </thead>

              <tbody>
                {results.map((material) => (
                  <tr
                    key={material.id}
                    className="border-t border-slate-100"
                  >
                    <td className="px-6 py-4 font-medium">{material.name}</td>

                    <td className="px-6 py-4">
                      {formatNumber(material.quantity)} {material.unit}
                    </td>

                    <td className="px-6 py-4">
                      {material.factor} kg CO₂e/{material.unit}
                    </td>

                    <td className="px-6 py-4 font-semibold">
                      {formatNumber(material.emissions)} kg CO₂e
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 rounded-2xl bg-emerald-900 p-8 text-white">
          <h2 className="text-2xl font-bold">
            Putting Carbon Into Perspective
          </h2>

          <p className="mt-4 text-emerald-100">
            Your estimated emissions are equivalent to approximately:
          </p>

          <p className="mt-7 break-words text-4xl font-bold">
            {formatNumber(drivingDistance)}
          </p>

          <p className="mt-2 text-lg">
            Kilometres driven by an example passenger car
          </p>

          <p className="mt-6 text-sm leading-6 text-emerald-100">
            This example assumes 0.2 kg CO₂e per kilometre.
            The comparison is illustrative and should not be
            interpreted as a verified vehicle-specific estimate.
          </p>
        </section>

        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
          <strong>Educational Demonstration:</strong> This dashboard
          uses illustrative emission factors and simplified calculations.
          The results do not represent a complete building lifecycle
          assessment and should not be used for professional decisions.
        </section>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/calculator"
            className="rounded-xl bg-emerald-700 px-7 py-4 font-semibold text-white transition hover:bg-emerald-800"
          >
            New Calculation
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-slate-300 bg-white px-7 py-4 font-semibold transition hover:bg-slate-100"
          >
            Return Home
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f5f7f4] p-12">
          Loading carbon results...
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}