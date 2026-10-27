
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  materials,
  buildingTypes,
  countries,
  buildingPresets,
  calculateCarbon,
} from "../../lib/carbon";

export default function CalculatorPage() {
  const router = useRouter();

  const [buildingType, setBuildingType] = useState("Residential House");
  const [country, setCountry] = useState("Canada");

  const [quantities, setQuantities] = useState<Record<string, number>>({
    ...buildingPresets["Residential House"],
  });

  const [calculated, setCalculated] = useState(false);
  const [presetLoaded, setPresetLoaded] = useState(false);

  const { results, total } = useMemo(() => {
    return calculateCarbon(quantities);
  }, [quantities]);

  const updateQuantity = (id: string, value: number) => {
    setQuantities((previous) => ({
      ...previous,
      [id]: Number.isFinite(value) ? Math.max(0, value) : 0,
    }));

    setCalculated(false);
    setPresetLoaded(false);
  };

  const loadBuildingPreset = () => {
    const preset = buildingPresets[buildingType];

    if (!preset) return;

    setQuantities({ ...preset });
    setCalculated(false);
    setPresetLoaded(true);
  };

  const openDashboard = () => {
    const params = new URLSearchParams();

    params.set("building", buildingType);
    params.set("country", country);

    materials.forEach((material) => {
      params.set(
        material.id,
        String(quantities[material.id] ?? 0)
      );
    });

    router.push(`/results?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      {/* Navigation */}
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
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-100"
          >
            <span className="text-base">←</span>
            <span>Back to Home</span>
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10">
          <p className="font-semibold text-emerald-700">
            Embodied Carbon Calculator
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Calculate Building Emissions
          </h1>

          <p className="mt-4 max-w-3xl text-slate-600">
            Please select your building details and enter material quantities
            to estimate embodied carbon emissions.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <section className="space-y-8 lg:col-span-2">
            {/* Building configuration */}
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold">
                1. Building Information
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="building"
                    className="mb-2 block font-medium"
                  >
                    Building Type
                  </label>

                  <select
                    id="building"
                    value={buildingType}
                    onChange={(e) => {
                      setBuildingType(e.target.value);
                      setCalculated(false);
                      setPresetLoaded(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
                  >
                    {buildingTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="country"
                    className="mb-2 block font-medium"
                  >
                    Country
                  </label>

                  <select
                    id="country"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setCalculated(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
                  >
                    {countries.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-500">
                We're noting the building type and country for context. However, these details won't affect the emission factors in this initial demonstration.
              </p>

              {/* New Building Preset Feature */}
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                <h3 className="text-lg font-semibold text-emerald-900">
                  Building Material Presets
                </h3>

                <p className="mt-2 text-sm leading-6 text-emerald-800">
                  You can automatically fill in example material quantities
                  based on the building type you've selected.
                  These quantities are illustrative and can be edited.
                </p>

                <button
                  type="button"
                  onClick={loadBuildingPreset}
                  className="mt-4 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                  Load Building Preset
                </button>

                {presetLoaded && (
                  <p
                    role="status"
                    className="mt-3 text-sm font-medium text-emerald-800"
                  >
                    The example material quantities for {buildingType} have
                    been loaded successfully.
                  </p>
                )}
              </div>
            </div>

            {/* Materials */}
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold">
                2. Building Materials
              </h2>

              <p className="mt-2 text-slate-600">
                Please enter the quantity used for each material.
              </p>

              <div className="mt-6 space-y-4">
                {materials.map((material) => (
                  <div
                    key={material.id}
                    className="grid items-center gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2"
                  >
                    <div>
                      <h3 className="font-semibold">
                        {material.name}
                      </h3>

                      <p className="text-sm text-slate-500">
                        Example factor: {material.factor} kg CO₂e/{material.unit}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor={material.id}
                        className="mb-1 block text-sm text-slate-600"
                      >
                        Quantity ({material.unit})
                      </label>

                      <input
                        id={material.id}
                        type="number"
                        min="0"
                        step="any"
                        value={quantities[material.id]}
                        onChange={(e) =>
                          updateQuantity(
                            material.id,
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-3"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCalculated(true)}
                className="mt-8 w-full rounded-xl bg-emerald-700 px-6 py-4 font-semibold text-white transition hover:bg-emerald-800"
              >
                Calculate Embodied Carbon
              </button>
            </div>
          </section>

          {/* Results */}
          <aside className="lg:col-span-1">
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold">
                3. Carbon Results
              </h2>

              {!calculated ? (
                <div className="mt-8 rounded-xl bg-slate-50 p-6 text-center text-slate-500">
                  Please enter your building materials and click Calculate
                  to view your estimated emissions.
                </div>
              ) : (
                <div className="mt-6">
                  <p className="text-sm text-slate-500">
                    Total Estimated Embodied Carbon
                  </p>

                  <p className="mt-2 break-words text-4xl font-bold text-emerald-800">
                    {total.toLocaleString(undefined, {
                      maximumFractionDigits: 2,
                    })}
                  </p>

                  <p className="mt-1 font-medium text-slate-600">
                    kg CO₂e
                  </p>

                  <div className="mt-8 space-y-5">
                    {results.map((material) => {
                      const percentage =
                        total > 0
                          ? (material.emissions / total) * 100
                          : 0;

                      return (
                        <div key={material.id}>
                          <div className="mb-2 flex justify-between gap-3 text-sm">
                            <span>{material.name}</span>

                            <span className="font-semibold">
                              {material.emissions.toLocaleString(undefined, {
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-emerald-600"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-8 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
                    <strong>Building:</strong> {buildingType}
                    <br />
                    <strong>Country:</strong> {country}
                  </div>

                  <button
                    type="button"
                    onClick={openDashboard}
                    className="mt-6 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
                  >
                    View Full Results →
                  </button>
                </div>
              )}

              <p className="mt-6 text-xs leading-5 text-slate-500">
                This is just an educational demonstration. All the emission factors provided here are purely illustrative and haven't been verified against any regional or supplier data. So, keep in mind that these results shouldn't be used for engineering, procurement, or lifecycle assessment decisions.
              </p>
            </div>
          </aside>
          <div className="mx-auto max-w-6xl px-6 pb-12">
            <div className="rounded-2xl bg-emerald-900 p-8 text-white">
              <h2 className="text-2xl font-bold">
                Want to Compare Two Buildings?
              </h2>

              <p className="mt-3 max-w-2xl text-emerald-100">
                Compare building materials and estimated embodied carbon
                emissions to understand the differences between
                two building configurations.
              </p>

              <Link
                href="/compare"
                className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-emerald-900 transition hover:bg-emerald-100"
              >
                Compare Two Buildings
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
