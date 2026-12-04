
"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  HOUSE,
  databaseInfo,
  decodeScenario,
  encodeScenario,
  calculateCarbon,
  formatNumber,
} from "../../lib/carbon";

function ResultsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  const scenario = useMemo(
    () => decodeScenario(query),
    [query]
  );

  const { results, total, intensity } = useMemo(
    () => calculateCarbon(
      scenario.quantities,
      scenario.customMaterials
    ),
    [scenario]
  );

  const largest = total > 0
    ? results.reduce(
        (a, b) => b.emissions > a.emissions ? b : a
      )
    : null;

  const compareUrl = `/compare?${encodeScenario(
    scenario.quantities,
    scenario.customMaterials
  )}`;

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      <header className="border-b bg-white shadow-sm">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-500 text-xl font-bold text-white">
              C
            </span>
            <span className="text-xl font-extrabold">
              <span className="text-emerald-700">Carbon</span>
              Estimator
            </span>
          </Link>
          <Link
            href="/calculator"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 font-semibold text-emerald-900"
          >
            ← Back to Calculator
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <p className="font-semibold text-emerald-700">
          Embodied Carbon Analysis
        </p>

        <h1 className="mt-3 text-4xl font-bold">
          Your Carbon Results
        </h1>

        <p className="mt-4 text-slate-600">
          Selected-material emissions for the hypothetical
          small residential house in downtown Calgary.
        </p>

        <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-7">
          <h2 className="text-2xl font-bold text-emerald-950">
            {HOUSE.name}
          </h2>
          <p className="mt-2 text-emerald-900">
            {HOUSE.location}
          </p>
          <p className="mt-3 text-sm text-emerald-800">
            Floor area: {HOUSE.floorArea} m² ·
            Assessment boundary: A1–A3 ·
            Selected materials: {results.length}
          </p>
        </section>

        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Total Estimated Emissions",
              value: formatNumber(total),
              unit: "kg CO₂e",
            },
            {
              title: "Carbon Intensity",
              value: formatNumber(intensity),
              unit: "kg CO₂e/m²",
            },
            {
              title: "Largest Contributor",
              value: largest?.name ?? "None",
              unit: largest
                ? `${formatNumber(largest.emissions)} kg CO₂e`
                : "No emissions",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border bg-white p-7 shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {item.title}
              </p>
              <p className="mt-4 break-words text-2xl font-bold text-emerald-800">
                {item.value}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {item.unit}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-2xl border bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-bold">
            Emissions by Material
          </h2>

          <div className="mt-8 space-y-6">
            {results.map((material) => {
              const percentage = total > 0
                ? material.emissions / total * 100
                : 0;

              return (
                <div key={material.id}>
                  <div className="mb-3 flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {material.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {material.custom
                          ? "Custom · User-provided factor"
                          : "ICE Educational factor"}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600">
                      {formatNumber(material.emissions)}
                      {" "}kg CO₂e · {formatNumber(percentage)}%
                    </p>
                  </div>

                  <div className="h-5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-teal-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {results.length === 0 && (
              <p className="text-slate-500">
                No materials were selected.
              </p>
            )}
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="p-7">
            <h2 className="text-2xl font-bold">
              Detailed Material Report
            </h2>
            <p className="mt-2 text-slate-600">
              ICE reference factors and user-provided custom factors
              are identified separately.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4">Material</th>
                  <th className="p-4">Mass</th>
                  <th className="p-4">Emission Factor</th>
                  <th className="p-4">Emissions</th>
                </tr>
              </thead>
              <tbody>
                {results.map((material) => (
                  <tr key={material.id} className="border-t">
                    <td className="p-4">
                      <p className="font-semibold">
                        {material.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {material.source}
                      </p>
                    </td>
                    <td className="p-4">
                      {formatNumber(material.quantity)} kg
                    </td>
                    <td className="p-4">
                      {formatNumber(material.factor)}
                      {" "}kg CO₂e/kg
                    </td>
                    <td className="p-4 font-semibold text-emerald-800">
                      {formatNumber(material.emissions)}
                      {" "}kg CO₂e
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 bg-emerald-50">
                <tr>
                  <td colSpan={3} className="p-4 font-bold">
                    Total Estimated Emissions
                  </td>
                  <td className="p-4 font-bold text-emerald-900">
                    {formatNumber(total)} kg CO₂e
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-7">
          <h2 className="text-xl font-bold text-emerald-950">
            Carbon Data Sources
          </h2>
          <p className="mt-3 text-sm text-emerald-900">
            <strong>Reference database:</strong> {databaseInfo.name}
          </p>
          <p className="mt-2 text-sm text-emerald-900">
            <strong>Publisher:</strong> {databaseInfo.publisher}
          </p>
          <p className="mt-2 text-sm text-emerald-900">
            <strong>License:</strong> {databaseInfo.license}
          </p>
          <p className="mt-4 text-sm leading-6 text-emerald-900">
            Custom material factors were entered by the user and
            have not been verified against the ICE database or
            manufacturer environmental product declarations.
          </p>
        </section>

        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm leading-7 text-amber-900">
          <strong>Educational use only.</strong> Material quantities
          are hypothetical. ICE factors are not Calgary-specific.
          Results cover selected A1–A3 material-production emissions,
          not a complete building lifecycle assessment.
        </section>

        <div className="mt-9 flex flex-wrap gap-4">
          <Link
            href="/calculator"
            className="rounded-xl bg-emerald-700 px-6 py-4 font-semibold text-white"
          >
            New Calculation
          </Link>
          <Link
            href={compareUrl}
            className="rounded-xl border border-emerald-700 bg-white px-6 py-4 font-semibold text-emerald-800"
          >
            Compare Material Scenarios →
          </Link>
          <Link
            href="/"
            className="rounded-xl border bg-white px-6 py-4 font-semibold"
          >
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<p className="p-10">Loading results...</p>}>
      <ResultsContent />
    </Suspense>
  );
}
