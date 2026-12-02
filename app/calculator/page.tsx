
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  HOUSE,
  materials,
  housePreset,
  calculateCarbon,
  encodeQuantities,
  formatNumber,
  cleanQuantity,
  databaseInfo,
  type Quantities,
} from "../../lib/carbon";

export default function CalculatorPage() {
  const router = useRouter();

  const [quantities, setQuantities] = useState<Quantities>({
    ...housePreset,
  });

  const [calculated, setCalculated] = useState(false);
  const [presetLoaded, setPresetLoaded] = useState(false);

  // Calculate using the ICE emission factors from lib/carbon.ts
  const { results, total, intensity } = useMemo(
    () => calculateCarbon(quantities),
    [quantities]
  );

  const largestContributor = useMemo(() => {
    if (total <= 0) return null;

    return results.reduce((largest, current) =>
      current.emissions > largest.emissions ? current : largest
    );
  }, [results, total]);

  // Update material quantities
  function updateQuantity(id: string, value: string) {
    const quantity = cleanQuantity(Number(value));

    setQuantities((previous) => ({
      ...previous,
      [id]: quantity,
    }));

    setCalculated(false);
    setPresetLoaded(false);
  }

  // Load example material quantities
  function loadPreset() {
    setQuantities({ ...housePreset });
    setCalculated(false);
    setPresetLoaded(true);
  }

  // Reset all quantities
  function resetCalculator() {
    const emptyQuantities: Quantities = {};

    materials.forEach((material) => {
      emptyQuantities[material.id] = 0;
    });

    setQuantities(emptyQuantities);
    setCalculated(false);
    setPresetLoaded(false);
  }

  // Calculate embodied carbon
  function handleCalculate() {
    setCalculated(true);
  }

  // Navigate to full results with current material quantities
  function handleViewResults() {
    const query = encodeQuantities(quantities);
    router.push(`/results?${query}`);
  }

  // Navigate to material comparison
  function handleCompare() {
    const query = encodeQuantities(quantities);
    router.push(`/compare?${query}`);
  }

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      {/* NAVIGATION */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-500 text-xl font-bold text-white shadow-md">
              C
            </span>

            <span>
              <span className="block text-xl font-extrabold tracking-tight">
                <span className="text-emerald-700">Carbon</span>
                Estimator
              </span>

              <span className="block text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Embodied Carbon Tool
              </span>
            </span>
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
          >
            ← Back to Home
          </Link>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* PAGE HEADING */}
        <div className="mb-10">
          <p className="font-semibold text-emerald-700">
            Embodied Carbon Calculator
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            Calculate Building Emissions
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
            Explore the estimated embodied carbon emissions of a small
            residential house in downtown Calgary using material emission
            factors from the ICE Database Educational V5.0.
          </p>
        </div>

        {/* PROJECT INFORMATION */}
        <section className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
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

          <div className="mt-5 flex flex-wrap gap-4">
            <div className="rounded-xl bg-white px-5 py-4">
              <p className="text-xs text-slate-500">
                Floor Area
              </p>

              <p className="mt-1 text-xl font-bold text-emerald-800">
                {HOUSE.floorArea} m²
              </p>
            </div>

            <div className="rounded-xl bg-white px-5 py-4">
              <p className="text-xs text-slate-500">
                Material Categories
              </p>

              <p className="mt-1 text-xl font-bold text-emerald-800">
                {materials.length}
              </p>
            </div>

            <div className="rounded-xl bg-white px-5 py-4">
              <p className="text-xs text-slate-500">
                Assessment Boundary
              </p>

              <p className="mt-1 text-xl font-bold text-emerald-800">
                A1–A3
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-6 text-emerald-900">
            This project uses a hypothetical house design and example material
            quantities. The emission factors are obtained from the educational
            ICE database and are not specific to Calgary suppliers.
          </p>
        </section>

        {/* CALCULATOR GRID */}
        <div className="grid items-start gap-8 lg:grid-cols-3">
          {/* LEFT COLUMN */}
          <div className="space-y-8 lg:col-span-2">
            {/* BUILDING INFORMATION */}
            <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold">
                1. Building Information
              </h2>

              <p className="mt-2 text-slate-600">
                The building type and location are fixed to match the
                current project scope.
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Building Type
                  </label>

                  <div className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800">
                    {HOUSE.name}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Location
                  </label>

                  <div className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800">
                    Downtown Calgary, Alberta
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Floor Area
                  </label>

                  <div className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800">
                    {HOUSE.floorArea} m²
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Emission Factor Database
                  </label>

                  <div className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800">
                    ICE Educational V5.0
                  </div>
                </div>
              </div>

              {/* BUILDING PRESET */}
              <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                <h3 className="text-xl font-bold text-emerald-900">
                  Building Material Presets
                </h3>

                <p className="mt-3 text-sm leading-7 text-emerald-800">
                  Load example material quantities for the small Calgary
                  house. You can modify these values to explore how
                  different material choices affect embodied carbon emissions.
                </p>

                <button
                  type="button"
                  onClick={loadPreset}
                  className="mt-5 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800"
                >
                  Load Building Preset
                </button>

                {presetLoaded && (
                  <p
                    className="mt-4 text-sm font-semibold text-emerald-800"
                    role="status"
                  >
                    Example material quantities loaded successfully.
                  </p>
                )}
              </div>
            </section>

            {/* MATERIAL INPUTS */}
            <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">
                    2. Building Materials
                  </h2>

                  <p className="mt-2 text-slate-600">
                    Enter the mass of each building material in kilograms.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetCalculator}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Clear Quantities
                </button>
              </div>

              <div className="mt-7 space-y-5">
                {materials.map((material) => (
                  <div
                    key={material.id}
                    className="rounded-xl border border-slate-200 p-5 transition hover:border-emerald-300"
                  >
                    <div className="grid items-start gap-5 sm:grid-cols-2">
                      {/* MATERIAL INFORMATION */}
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {material.name}
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                          ICE Emission Factor
                        </p>

                        <p className="mt-1 font-semibold text-emerald-800">
                          {material.factor.toFixed(5)} kg CO₂e/kg
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                          Source: {material.source}
                        </p>
                      </div>

                      {/* QUANTITY INPUT */}
                      <div>
                        <label
                          htmlFor={material.id}
                          className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                          Material Mass (kg)
                        </label>

                        <input
                          id={material.id}
                          type="number"
                          min="0"
                          step="any"
                          value={quantities[material.id] ?? 0}
                          onChange={(event) =>
                            updateQuantity(
                              material.id,
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                        />

                        <p className="mt-2 text-xs text-slate-500">
                          Enter the total mass of this material used in
                          the hypothetical house.
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* CALCULATE BUTTON */}
              <button
                type="button"
                onClick={handleCalculate}
                className="mt-8 w-full rounded-xl bg-emerald-700 px-6 py-4 text-lg font-bold text-white shadow-md transition hover:bg-emerald-800"
              >
                Calculate Embodied Carbon
              </button>
            </section>
          </div>

          {/* RIGHT COLUMN — RESULTS */}
          <aside className="lg:sticky lg:top-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold">
                3. Carbon Results
              </h2>

              {!calculated ? (
                <div className="mt-7 rounded-xl bg-slate-50 px-5 py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
                    CO₂
                  </div>

                  <h3 className="mt-5 font-semibold text-slate-800">
                    Ready to Calculate
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Enter your building material quantities and click
                    Calculate Embodied Carbon to view your results.
                  </p>
                </div>
              ) : (
                <div className="mt-7">
                  {/* TOTAL EMISSIONS */}
                  <div className="rounded-xl bg-emerald-50 p-5">
                    <p className="text-sm font-semibold text-emerald-800">
                      Total Estimated Embodied Carbon
                    </p>

                    <p className="mt-3 break-words text-4xl font-extrabold text-emerald-900">
                      {formatNumber(total)}
                    </p>

                    <p className="mt-2 text-sm font-semibold text-emerald-800">
                      kg CO₂e
                    </p>
                  </div>

                  {/* EMISSIONS PER M² */}
                  <div className="mt-4 rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">
                      Carbon Intensity
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {formatNumber(intensity)}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      kg CO₂e/m²
                    </p>
                  </div>

                  {/* LARGEST CONTRIBUTOR */}
                  {largestContributor && (
                    <div className="mt-4 rounded-xl border border-slate-200 p-5">
                      <p className="text-sm text-slate-500">
                        Largest Material Contributor
                      </p>

                      <p className="mt-2 text-lg font-bold text-slate-900">
                        {largestContributor.name}
                      </p>

                      <p className="mt-1 text-sm text-slate-600">
                        {formatNumber(largestContributor.emissions)}
                        {" "}kg CO₂e
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {formatNumber(
                          (largestContributor.emissions / total) * 100
                        )}
                        % of total emissions
                      </p>
                    </div>
                  )}

                  {/* MATERIAL BREAKDOWN */}
                  <div className="mt-8">
                    <h3 className="text-lg font-bold">
                      Material Breakdown
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Estimated emissions for each material.
                    </p>

                    <div className="mt-6 space-y-5">
                      {results.map((material) => {
                        const percentage =
                          total > 0
                            ? (material.emissions / total) * 100
                            : 0;

                        return (
                          <div key={material.id}>
                            <div className="mb-2 flex justify-between gap-3 text-sm">
                              <span className="font-medium text-slate-700">
                                {material.name}
                              </span>

                              <span className="font-semibold text-slate-900">
                                {formatNumber(material.emissions)}
                              </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-emerald-600 transition-all"
                                style={{
                                  width: `${percentage}%`,
                                }}
                              />
                            </div>

                            <p className="mt-1 text-right text-xs text-slate-500">
                              {formatNumber(percentage)}%
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* FULL RESULTS BUTTON */}
                  <button
                    type="button"
                    onClick={handleViewResults}
                    className="mt-8 w-full rounded-xl bg-emerald-700 px-5 py-4 font-semibold text-white transition hover:bg-emerald-800"
                  >
                    View Full Results →
                  </button>

                  {/* COMPARISON BUTTON */}
                  <button
                    type="button"
                    onClick={handleCompare}
                    className="mt-3 w-full rounded-xl border border-emerald-700 bg-white px-5 py-4 font-semibold text-emerald-800 transition hover:bg-emerald-50"
                  >
                    Compare Material Scenarios →
                  </button>
                </div>
              )}

              {/* DATABASE SOURCE */}
              <div className="mt-8 border-t border-slate-200 pt-6">
                <h3 className="text-sm font-bold text-slate-800">
                  Emission Factor Source
                </h3>

                <p className="mt-3 text-sm text-slate-600">
                  {databaseInfo.name}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  Publisher: {databaseInfo.publisher}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  Scope: {databaseInfo.scope}
                </p>

                <p className="mt-1 text-sm font-medium text-emerald-700">
                  {databaseInfo.license}
                </p>
              </div>

              {/* DISCLAIMER */}
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs leading-6 text-amber-900">
                  <strong>Educational Use Only:</strong> Emission factors
                  are sourced from Circular Ecology&apos;s ICE Database
                  Educational V5.0. Material quantities are hypothetical,
                  and the factors are not verified for Calgary-specific
                  construction suppliers. Results cover selected materials
                  at the A1–A3 production stages only and do not represent
                  a complete building lifecycle assessment.
                </p>
              </div>
            </section>
          </aside>
        </div>

        {/* COMPARISON SECTION */}
        <section className="mt-12 rounded-2xl bg-emerald-900 p-8 text-white sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold">
                Want to Compare Material Choices?
              </h2>

              <p className="mt-4 leading-7 text-emerald-100">
                Compare two material scenarios for the same small
                Calgary house. Explore how changing material quantities
                affects estimated embodied carbon emissions while
                keeping the building&apos;s floor area constant.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCompare}
              className="rounded-xl bg-white px-7 py-4 font-bold text-emerald-900 transition hover:bg-emerald-100"
            >
              Compare Two Scenarios →
            </button>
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
