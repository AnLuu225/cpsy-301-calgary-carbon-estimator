
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  materials,
  buildingTypes,
  countries,
  buildingPresets,
  calculateCarbon,
} from "../../lib/carbon";

type BuildingConfiguration = {
  type: string;
  country: string;
  floorArea: number;
  quantities: Record<string, number>;
};

// Fictional example floor areas; replace with sourced data for real projects.
const floorAreaPresets: Record<string, number> = {
  "Residential House": 150,
  "Apartment Building": 1200,
  "Office Building": 1800,
  School: 2500,
  "Commercial Building": 3000,
};

function createBuilding(
  type: string
): BuildingConfiguration {
  return {
    type,
    country: "Canada",
    floorArea: floorAreaPresets[type] ?? 150,
    quantities: { ...buildingPresets[type] },
  };
}

function formatNumber(value: number) {
  return value.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
}

export default function ComparePage() {
  const [buildingA, setBuildingA] = useState(
    createBuilding("Residential House")
  );

  const [buildingB, setBuildingB] = useState(
    createBuilding("Office Building")
  );

  const [showResults, setShowResults] = useState(false);

  const resultA = useMemo(
    () => calculateCarbon(buildingA.quantities),
    [buildingA.quantities]
  );

  const resultB = useMemo(
    () => calculateCarbon(buildingB.quantities),
    [buildingB.quantities]
  );

  const difference = Math.abs(
    resultA.total - resultB.total
  );

  const largerTotal = Math.max(
    resultA.total,
    resultB.total
  );

  const percentageDifference =
    largerTotal > 0
      ? (difference / largerTotal) * 100
      : 0;

  const lowerBuilding =
    resultA.total < resultB.total
      ? "Building A"
      : resultB.total < resultA.total
        ? "Building B"
        : "Both buildings are equal";

  // Carbon intensity shows emissions relative to each building's floor area.
  const intensityA = buildingA.floorArea > 0
    ? resultA.total / buildingA.floorArea
    : null;
  const intensityB = buildingB.floorArea > 0
    ? resultB.total / buildingB.floorArea
    : null;

  const validIntensities = intensityA !== null && intensityB !== null;
  const largerIntensity = validIntensities
    ? Math.max(intensityA, intensityB)
    : 0;
  const intensityDifference = validIntensities
    ? Math.abs(intensityA - intensityB)
    : null;
  const intensityPercentageDifference =
    intensityDifference !== null && largerIntensity > 0
      ? (intensityDifference / largerIntensity) * 100
      : null;
  const lowerIntensityBuilding = !validIntensities
    ? "Not available"
    : intensityA < intensityB
      ? "Building A"
      : intensityB < intensityA
        ? "Building B"
        : "Both buildings are equal";

  const updateFloorArea = (building: "A" | "B", value: number) => {
    const setter = building === "A" ? setBuildingA : setBuildingB;
    setter((previous) => ({
      ...previous,
      floorArea: Number.isFinite(value) ? Math.max(0, value) : 0,
    }));
    setShowResults(false);
  };

  const updateBuilding = (
    building: "A" | "B",
    field: "type" | "country",
    value: string
  ) => {
    const setter =
      building === "A" ? setBuildingA : setBuildingB;

    setter((previous) => ({
      ...previous,
      [field]: value,
    }));

    setShowResults(false);
  };

  const updateQuantity = (
    building: "A" | "B",
    materialId: string,
    value: number
  ) => {
    const setter =
      building === "A" ? setBuildingA : setBuildingB;

    setter((previous) => ({
      ...previous,
      quantities: {
        ...previous.quantities,
        [materialId]:
          Number.isFinite(value)
            ? Math.max(0, value)
            : 0,
      },
    }));

    setShowResults(false);
  };

  const loadPreset = (building: "A" | "B") => {
    const setter =
      building === "A" ? setBuildingA : setBuildingB;

    setter((previous) => ({
      ...previous,
      floorArea: floorAreaPresets[previous.type] ?? 150,
      quantities: {
        ...buildingPresets[previous.type],
      },
    }));

    setShowResults(false);
  };

  const resetComparison = () => {
    setBuildingA(createBuilding("Residential House"));
    setBuildingB(createBuilding("Office Building"));
    setShowResults(false);
  };

  const renderBuilding = (
    building: BuildingConfiguration,
    label: "A" | "B"
  ) => (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Building {label}
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            Building Information
          </h2>
        </div>

        <span className="rounded-xl bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
          {label}
        </span>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor={`building-${label}`}
            className="mb-2 block font-medium"
          >
            Building Type
          </label>

          <select
            id={`building-${label}`}
            value={building.type}
            onChange={(event) =>
              updateBuilding(
                label,
                "type",
                event.target.value
              )
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
          >
            {buildingTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`country-${label}`}
            className="mb-2 block font-medium"
          >
            Country
          </label>

          <select
            id={`country-${label}`}
            value={building.country}
            onChange={(event) =>
              updateBuilding(
                label,
                "country",
                event.target.value
              )
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
          >
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        {/* Added floor area input without modifying existing descriptions */}
        <div>
          <label
            htmlFor={`floor-area-${label}`}
            className="mb-2 block font-medium"
          >
            Floor Area (m²)
          </label>
          <input
            id={`floor-area-${label}`}
            type="number"
            min="0"
            step="any"
            value={building.floorArea}
            onChange={(event) =>
              updateFloorArea(label, Number(event.target.value))
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
          />
          <p className="mt-2 text-sm text-slate-500">
            Enter the total floor area of this building.
            This allows us to compare embodied carbon emissions per square metre.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm text-emerald-900">
            You can easily populate example material quantities depending on the building type you've chosen. These quantities are just for illustration and can be modified as needed.
          </p>

          <button
            type="button"
            onClick={() => loadPreset(label)}
            className="mt-4 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Load Building Preset
          </button>
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h3 className="mb-2 text-xl font-bold">
            Building Materials
          </h3>

          <p className="mb-5 text-sm text-slate-600">
            Please enter the quantity used for each material.
          </p>

          <div className="space-y-4">
            {materials.map((material) => (
              <div
                key={material.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <label
                  htmlFor={`${label}-${material.id}`}
                  className="block font-semibold"
                >
                  {material.name}
                </label>

                <p className="mt-1 text-xs text-slate-500">
                  Example factor: {material.factor} kg CO₂e/
                  {material.unit}
                </p>

                <div className="mt-3">
                  <label
                    htmlFor={`${label}-${material.id}`}
                    className="mb-2 block text-sm text-slate-600"
                  >
                    Quantity ({material.unit})
                  </label>

                  <input
                    id={`${label}-${material.id}`}
                    type="number"
                    min="0"
                    step="any"
                    value={
                      building.quantities[material.id] ?? 0
                    }
                    onChange={(event) =>
                      updateQuantity(
                        label,
                        material.id,
                        Number(event.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 shadow-md">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/30 bg-white/20 text-lg font-bold text-white">
                C
              </div>
            </div>

            <div>
              <p className="text-xl font-extrabold tracking-tight">
                <span className="text-emerald-700">
                  Carbon
                </span>
                Estimator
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
            <span>←</span>
            <span>Back to Calculator</span>
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* Page Introduction */}
        <div className="mb-10">
          <p className="font-semibold text-emerald-700">
            Embodied Carbon Comparison
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Compare Two Buildings
          </h1>

          <p className="mt-4 max-w-3xl text-slate-600">
            Let's take a closer look at the estimated embodied carbon emissions of two different buildings and see how the materials chosen for each one influence their overall environmental impact.
          </p>
        </div>

        {/* Building Forms */}
        <div className="grid gap-8 lg:grid-cols-2">
          {renderBuilding(buildingA, "A")}
          {renderBuilding(buildingB, "B")}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => setShowResults(true)}
            className="rounded-xl bg-emerald-700 px-8 py-4 font-semibold text-white shadow-md transition hover:bg-emerald-800"
          >
            Compare Carbon Emissions →
          </button>

          <button
            type="button"
            onClick={resetComparison}
            className="rounded-xl border border-slate-300 bg-white px-8 py-4 font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Reset Comparison
          </button>
        </div>

        {/* Comparison Results */}
        {showResults && (
          <section
            id="comparison-results"
            className="mt-12 space-y-8"
          >
            <div>
              <p className="font-semibold text-emerald-700">
                Carbon Comparison Results
              </p>

              <h2 className="mt-3 text-3xl font-bold">
                Your Building Comparison
              </h2>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <p className="text-sm text-slate-500">
                  Building A
                </p>

                <p className="mt-2 text-sm font-medium text-slate-700">
                  {buildingA.type}
                </p>

                <p className="mt-5 break-words text-3xl font-bold text-emerald-800">
                  {formatNumber(resultA.total)}
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  kg CO₂e
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <p className="text-sm text-slate-500">
                  Building B
                </p>

                <p className="mt-2 text-sm font-medium text-slate-700">
                  {buildingB.type}
                </p>

                <p className="mt-5 break-words text-3xl font-bold text-teal-700">
                  {formatNumber(resultB.total)}
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  kg CO₂e
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <p className="text-sm text-slate-500">
                  Absolute Difference
                </p>

                <p className="mt-5 break-words text-3xl font-bold">
                  {formatNumber(difference)}
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  kg CO₂e
                </p>

                <p className="mt-3 text-xs text-slate-500">
                  {formatNumber(percentageDifference)}%
                  of the larger total
                </p>
              </div>
            </div>

            {/* Result Interpretation */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-7">
              <h3 className="text-xl font-bold text-emerald-900">
                Comparison Summary
              </h3>

              <p className="mt-3 leading-7 text-emerald-900">
                {lowerBuilding ===
                "Both buildings are equal" ? (
                  <>
                    Both buildings have the same estimated
                    embodied carbon emissions.
                  </>
                ) : (
                  <>
                    <strong>{lowerBuilding}</strong> has
                    the lower estimated total emissions
                    for the entered material quantities.
                  </>
                )}
              </p>

              <p className="mt-4 text-sm leading-6 text-emerald-800">
                The difference is based on the material
                quantities entered for each building.
                Different building sizes and intended uses
                can make direct total-emissions comparisons
                misleading.
              </p>
            </div>

            {/* Visual Comparison */}
            <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="text-2xl font-bold">
                Total Carbon Comparison
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Visual comparison of estimated embodied
                carbon emissions.
              </p>

              <div className="mt-8 space-y-7">
                {[
                  {
                    label: "Building A",
                    total: resultA.total,
                    color: "bg-emerald-700",
                  },
                  {
                    label: "Building B",
                    total: resultB.total,
                    color: "bg-teal-500",
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-3 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold">
                        {item.label}
                      </span>

                      <span className="text-sm text-slate-600">
                        {formatNumber(item.total)} kg CO₂e
                      </span>
                    </div>

                    <div className="h-6 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{
                          width: `${
                            largerTotal > 0
                              ? (item.total / largerTotal) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Floor Area Comparison */}
            <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="text-2xl font-bold">Floor Area Carbon Comparison</h3>
              <p className="mt-2 text-sm text-slate-600">
                Compare embodied carbon intensity based on each building's floor area.
              </p>

              <div className="mt-7 grid gap-5 md:grid-cols-2">
                {[
                  { label: "Building A", area: buildingA.floorArea, intensity: intensityA, color: "text-emerald-800", bg: "bg-emerald-50" },
                  { label: "Building B", area: buildingB.floorArea, intensity: intensityB, color: "text-teal-800", bg: "bg-teal-50" },
                ].map((item) => (
                  <div key={item.label} className={`rounded-xl p-6 ${item.bg}`}>
                    <p className={`text-sm font-semibold ${item.color}`}>{item.label}</p>
                    <p className="mt-2 text-sm text-slate-600">
                      Floor Area: {formatNumber(item.area)} m²
                    </p>
                    <p className={`mt-5 break-words text-3xl font-bold ${item.color}`}>
                      {item.intensity !== null ? formatNumber(item.intensity) : "N/A"}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">kg CO₂e/m²</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 space-y-7">
                {[
                  { label: "Building A", intensity: intensityA, color: "bg-emerald-700" },
                  { label: "Building B", intensity: intensityB, color: "bg-teal-500" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-3 flex flex-wrap justify-between gap-2">
                      <span className="font-semibold">{item.label}</span>
                      <span className="text-sm text-slate-600">
                        {item.intensity !== null
                          ? `${formatNumber(item.intensity)} kg CO₂e/m²`
                          : "N/A"}
                      </span>
                    </div>
                    <div className="h-6 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{
                          width: `${largerIntensity > 0 && item.intensity !== null
                            ? (item.intensity / largerIntensity) * 100
                            : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-xl bg-slate-50 p-5">
                <h4 className="font-semibold">Floor Area Comparison Summary</h4>
                {validIntensities ? (
                  <>
                    <p className="mt-3 text-sm leading-6 text-slate-700">
                      {lowerIntensityBuilding === "Both buildings are equal" ? (
                        <>Both buildings have the same estimated embodied carbon intensity per square metre.</>
                      ) : (
                        <><strong>{lowerIntensityBuilding}</strong> has the lower estimated embodied carbon intensity per square metre.</>
                      )}
                    </p>
                    <p className="mt-3 text-sm text-slate-600">
                      Difference: {formatNumber(intensityDifference ?? 0)} kg CO₂e/m²
                      {intensityPercentageDifference !== null && (
                        <> ({formatNumber(intensityPercentageDifference)}% of the larger intensity)</>
                      )}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-amber-800">
                    Please enter a floor area greater than zero for both buildings to compare carbon intensity.
                  </p>
                )}
              </div>
            </section>

            {/* Material Comparison */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="p-7">
                <h3 className="text-2xl font-bold">
                  Material Emissions Comparison
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  Compare the estimated contribution of each
                  material in both buildings.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead className="bg-slate-100 text-sm text-slate-600">
                    <tr>
                      <th className="px-6 py-4">Material</th>
                      <th className="px-6 py-4">
                        Building A
                      </th>
                      <th className="px-6 py-4">
                        Building B
                      </th>
                      <th className="px-6 py-4">
                        Difference
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {materials.map((material, index) => {
                      const emissionA =
                        resultA.results[index].emissions;

                      const emissionB =
                        resultB.results[index].emissions;

                      const materialDifference =
                        Math.abs(emissionA - emissionB);

                      return (
                        <tr
                          key={material.id}
                          className="border-t border-slate-100"
                        >
                          <td className="px-6 py-4 font-medium">
                            {material.name}
                          </td>

                          <td className="px-6 py-4">
                            {formatNumber(emissionA)}
                          </td>

                          <td className="px-6 py-4">
                            {formatNumber(emissionB)}
                          </td>

                          <td className="px-6 py-4 font-semibold">
                            {formatNumber(materialDifference)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="px-6 py-4 text-xs text-slate-500">
                All emissions and differences are shown
                in kg CO₂e.
              </p>
            </section>

            {/* Limitations */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
              <strong>Educational Demonstration:</strong>{" "}
              This comparison relies on example emission factors and quantities of building materials. Choosing different countries won’t alter these factors. Keep in mind that the examples provided don’t reflect standardized building sizes or a full lifecycle assessment. Therefore, the results shouldn’t be used for any professional engineering or procurement decisions.
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
