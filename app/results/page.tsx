
"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  HOUSE,
  calculateCarbon,
  decodeQuantities,
  encodeQuantities,
  formatNumber,
  databaseInfo,
} from "../../lib/carbon";

function ResultsContent() {
  const searchParams = useSearchParams();

  const query = searchParams.toString();

  // Read the quantities passed from the calculator
  const quantities = useMemo(
    () => decodeQuantities(query),
    [query]
  );

  // Calculate emissions using ICE database factors
  const { results, total, intensity } = useMemo(
    () => calculateCarbon(quantities),
    [quantities]
  );

  // Identify the material producing the most emissions
  const largestContributor = useMemo(() => {
    if (total <= 0 || results.length === 0) {
      return null;
    }

    return results.reduce((largest, current) =>
      current.emissions > largest.emissions
        ? current
        : largest
    );
  }, [results, total]);

  // Calculate each material's percentage contribution
  const materialBreakdown = useMemo(() => {
    return results.map((material) => ({
      ...material,
      percentage:
        total > 0
          ? (material.emissions / total) * 100
          : 0,
    }));
  }, [results, total]);

  const comparisonUrl =
    `/compare?${encodeQuantities(quantities)}`;

  const calculatorUrl = "/calculator";

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-500 text-xl font-bold text-white shadow-md">
              C
            </span>

            <span>
              <span className="block text-xl font-extrabold tracking-tight">
                <span className="text-emerald-700">
                  Carbon
                </span>
                Estimator
              </span>

              <span className="block text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Embodied Carbon Tool
              </span>
            </span>
          </Link>

          <Link
            href={calculatorUrl}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
          >
            ← Back to Calculator
          </Link>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* PAGE TITLE */}
        <section>
          <p className="font-semibold text-emerald-700">
            Embodied Carbon Analysis
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            Your Carbon Results
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
            Explore the estimated embodied carbon emissions
            associated with the materials used in our hypothetical
            small residential house in downtown Calgary.
          </p>
        </section>

        {/* HOUSE INFORMATION */}
        <section className="mt-9 rounded-2xl border border-emerald-200 bg-emerald-50 p-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
              Calgary House Project
            </span>

            <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-emerald-800">
              Educational Prototype
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-bold text-emerald-950">
            {HOUSE.name}
          </h2>

          <p className="mt-2 text-emerald-900">
            {HOUSE.location}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-5">
              <p className="text-sm text-slate-500">
                Floor Area
              </p>

              <p className="mt-2 text-xl font-bold text-emerald-800">
                {HOUSE.floorArea} m²
              </p>
            </div>

            <div className="rounded-xl bg-white p-5">
              <p className="text-sm text-slate-500">
                Assessment Boundary
              </p>

              <p className="mt-2 text-xl font-bold text-emerald-800">
                A1–A3
              </p>
            </div>

            <div className="rounded-xl bg-white p-5">
              <p className="text-sm text-slate-500">
                Database
              </p>

              <p className="mt-2 text-lg font-bold text-emerald-800">
                ICE Educational V5.0
              </p>
            </div>
          </div>
        </section>

        {/* SUMMARY CARDS */}
        <section className="mt-8 grid gap-6 md:grid-cols-3">
          {/* TOTAL EMISSIONS */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Total Estimated Embodied Carbon
            </p>

            <p className="mt-5 break-words text-4xl font-extrabold text-emerald-800">
              {formatNumber(total)}
            </p>

            <p className="mt-2 font-semibold text-slate-600">
              kg CO₂e
            </p>

            <p className="mt-5 text-sm leading-6 text-slate-500">
              Estimated material-production emissions for the
              selected construction materials.
            </p>
          </div>

          {/* LARGEST CONTRIBUTOR */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Largest Material Contributor
            </p>

            {largestContributor ? (
              <>
                <p className="mt-5 text-2xl font-extrabold text-emerald-800">
                  {largestContributor.name}
                </p>

                <p className="mt-3 font-semibold text-slate-700">
                  {formatNumber(largestContributor.emissions)}
                  {" "}kg CO₂e
                </p>

                <p className="mt-4 text-sm text-slate-500">
                  {formatNumber(
                    (largestContributor.emissions / total) * 100
                  )}
                  % of total estimated emissions
                </p>
              </>
            ) : (
              <p className="mt-5 text-lg font-semibold text-slate-500">
                No emissions calculated
              </p>
            )}
          </div>

          {/* CARBON INTENSITY */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Carbon Intensity
            </p>

            <p className="mt-5 break-words text-4xl font-extrabold text-emerald-800">
              {formatNumber(intensity)}
            </p>

            <p className="mt-2 font-semibold text-slate-600">
              kg CO₂e/m²
            </p>

            <p className="mt-5 text-sm leading-6 text-slate-500">
              Total selected-material emissions divided by the
              house&apos;s {HOUSE.floorArea} m² floor area.
            </p>
          </div>
        </section>

        {/* EMISSIONS BREAKDOWN */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div>
            <h2 className="text-2xl font-bold">
              Emissions by Material
            </h2>

            <p className="mt-3 text-slate-600">
              This chart shows how much each building material
              contributes to the total estimated embodied
              carbon emissions.
            </p>
          </div>

          <div className="mt-9 space-y-7">
            {materialBreakdown.map((material) => (
              <div key={material.id}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {material.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatNumber(material.quantity)} kg of material
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      {formatNumber(material.emissions)} kg CO₂e
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {formatNumber(material.percentage)}%
                    </p>
                  </div>
                </div>

                <div className="h-5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-teal-500 transition-all"
                    style={{
                      width: `${material.percentage}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 rounded-xl bg-emerald-50 p-5">
            <p className="text-sm leading-7 text-emerald-900">
              <strong>Understanding this chart:</strong> Materials
              with longer bars have a greater contribution to
              the calculated emissions. The results depend on
              both the quantity entered and the emission factor
              associated with each material.
            </p>
          </div>
        </section>

        {/* DETAILED MATERIAL REPORT */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-7">
            <h2 className="text-2xl font-bold">
              Detailed Material Report
            </h2>

            <p className="mt-3 text-slate-600">
              Review the material masses, ICE emission factors,
              and calculated carbon emissions used in this estimate.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-100 text-sm text-slate-600">
                <tr>
                  <th className="px-6 py-4">
                    Material
                  </th>

                  <th className="px-6 py-4">
                    Mass
                  </th>

                  <th className="px-6 py-4">
                    ICE Factor
                  </th>

                  <th className="px-6 py-4">
                    Emissions
                  </th>

                  <th className="px-6 py-4">
                    Contribution
                  </th>
                </tr>
              </thead>

              <tbody>
                {materialBreakdown.map((material) => (
                  <tr
                    key={material.id}
                    className="border-t border-slate-100"
                  >
                    <td className="px-6 py-5 font-semibold text-slate-800">
                      {material.name}
                    </td>

                    <td className="px-6 py-5 text-slate-700">
                      {formatNumber(material.quantity)} kg
                    </td>

                    <td className="px-6 py-5 text-slate-700">
                      {material.factor.toFixed(5)}
                      <span className="block text-xs text-slate-500">
                        kg CO₂e/kg
                      </span>
                    </td>

                    <td className="px-6 py-5 font-semibold text-emerald-800">
                      {formatNumber(material.emissions)}
                      <span className="block text-xs text-slate-500">
                        kg CO₂e
                      </span>
                    </td>

                    <td className="px-6 py-5 text-slate-700">
                      {formatNumber(material.percentage)}%
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot className="border-t-2 border-slate-200 bg-emerald-50">
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-5 font-bold text-emerald-950"
                  >
                    Total Estimated Embodied Carbon
                  </td>

                  <td className="px-6 py-5 font-extrabold text-emerald-900">
                    {formatNumber(total)} kg CO₂e
                  </td>

                  <td className="px-6 py-5 font-semibold text-emerald-900">
                    {total > 0 ? "100%" : "0%"}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* HOW THE CALCULATION WORKS */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-bold">
            How We Calculate Embodied Carbon
          </h2>

          <p className="mt-4 leading-7 text-slate-600">
            For each selected material, the application multiplies
            its mass in kilograms by the corresponding ICE emission
            factor, expressed in kg CO₂e per kilogram of material.
          </p>

          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <p className="text-sm font-semibold text-emerald-800">
              Calculation Formula
            </p>

            <p className="mt-4 text-lg font-bold text-emerald-950">
              Material Mass × ICE Emission Factor = Material Emissions
            </p>

            <p className="mt-3 text-sm text-emerald-800">
              kg × (kg CO₂e/kg) = kg CO₂e
            </p>
          </div>

          <p className="mt-6 leading-7 text-slate-600">
            Individual material emissions are added together to
            determine the total. Carbon intensity is then calculated
            by dividing the total by the house&apos;s floor area.
          </p>

          <div className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-700">
            <strong>Carbon Intensity:</strong>{" "}
            {formatNumber(total)} kg CO₂e ÷ {HOUSE.floorArea} m²
            = {formatNumber(intensity)} kg CO₂e/m²
          </div>
        </section>

        {/* DATABASE INFORMATION */}
        <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-7">
          <h2 className="text-2xl font-bold text-emerald-950">
            Carbon Data Source
          </h2>

          <p className="mt-4 text-emerald-900">
            The emission factors used in this calculation come
            from the following educational database:
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-white p-5">
              <p className="text-sm text-slate-500">
                Database
              </p>

              <p className="mt-2 font-bold text-slate-900">
                {databaseInfo.name}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5">
              <p className="text-sm text-slate-500">
                Publisher
              </p>

              <p className="mt-2 font-bold text-slate-900">
                {databaseInfo.publisher}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5">
              <p className="text-sm text-slate-500">
                Assessment Boundary
              </p>

              <p className="mt-2 font-bold text-slate-900">
                {databaseInfo.scope}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5">
              <p className="text-sm text-slate-500">
                Usage License
              </p>

              <p className="mt-2 font-bold text-emerald-800">
                {databaseInfo.license}
              </p>
            </div>
          </div>

          <p className="mt-6 text-sm leading-7 text-emerald-900">
            Material quantities are hypothetical. The ICE factors
            represent reference data and have not been verified
            for individual manufacturers, suppliers, or construction
            practices in Calgary.
          </p>

          <a
            href="https://circularecology.com/terms-of-use.html"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline hover:text-emerald-950"
          >
            View Circular Ecology Terms of Use
          </a>
        </section>

        {/* LIMITATIONS */}
        <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-7">
          <h2 className="text-xl font-bold text-amber-950">
            Important Limitations
          </h2>

          <p className="mt-4 leading-7 text-amber-900">
            This calculation is intended for educational purposes
            only. It estimates A1–A3 material-production emissions
            for five selected material categories and does not
            represent a complete building lifecycle assessment.
          </p>

          <ul className="mt-4 list-disc space-y-2 pl-6 text-sm leading-7 text-amber-900">
            <li>
              Example material quantities are not based on a
              verified architectural or structural design.
            </li>

            <li>
              The ICE database factors are not specific to
              Calgary-based manufacturers or suppliers.
            </li>

            <li>
              Transport to the construction site, construction
              activities, operation, and end-of-life impacts
              are not included.
            </li>

            <li>
              Results should not be used for professional
              engineering, procurement, or commercial carbon
              assessments.
            </li>
          </ul>
        </section>

        {/* NEXT ACTIONS */}
        <section className="mt-10 rounded-2xl bg-emerald-900 p-8 text-white sm:p-10">
          <h2 className="text-2xl font-bold">
            Explore Your Building&apos;s Carbon Impact
          </h2>

          <p className="mt-4 max-w-3xl leading-7 text-emerald-100">
            Modify your material quantities or compare two scenarios
            to explore how different material choices affect
            the estimated carbon emissions of the same small
            residential house.
          </p>

          <div className="mt-7 flex flex-wrap gap-4">
            <Link
              href={calculatorUrl}
              className="rounded-xl bg-white px-7 py-4 font-semibold text-emerald-900 transition hover:bg-emerald-100"
            >
              New Calculation
            </Link>

            <Link
              href={comparisonUrl}
              className="rounded-xl border border-emerald-300 px-7 py-4 font-semibold text-white transition hover:bg-emerald-800"
            >
              Compare Material Scenarios →
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-emerald-300 px-7 py-4 font-semibold text-white transition hover:bg-emerald-800"
            >
              Return Home
            </Link>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-14 border-t border-slate-200 pt-7 text-center text-sm text-slate-500">
          <p>
            Embodied Carbon Estimator — Calgary Residential House Project
          </p>

          <p className="mt-2">
            ICE Database Educational V5.0 | Educational Prototype
          </p>
        </footer>
      </main>
    </div>
  );
}

// Suspense is required when useSearchParams is used in this route.
export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f7f4]">
          <p className="text-lg font-semibold text-emerald-800">
            Loading carbon results...
          </p>
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
