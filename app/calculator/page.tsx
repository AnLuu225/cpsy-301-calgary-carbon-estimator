
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  HOUSE,
  materials,
  housePreset,
  databaseInfo,
  calculateCarbon,
  cleanQuantity,
  createCustomMaterial,
  encodeScenario,
  formatNumber,
  getSelectedMaterials,
  type Material,
  type Quantities,
} from "../../lib/carbon";

export default function CalculatorPage() {
  const router = useRouter();

  const [quantities, setQuantities] = useState<Quantities>({
    ...housePreset,
  });
  const [customMaterials, setCustomMaterials] = useState<Material[]>([]);
  const [catalogChoice, setCatalogChoice] = useState("");

  const [customName, setCustomName] = useState("");
  const [customMass, setCustomMass] = useState("");
  const [customFactor, setCustomFactor] = useState("");
  const [formError, setFormError] = useState("");

  const [calculated, setCalculated] = useState(false);

  const calculation = useMemo(
    () => calculateCarbon(quantities, customMaterials),
    [quantities, customMaterials]
  );

  const selectedMaterials = getSelectedMaterials(
    quantities,
    customMaterials
  );

  const availableCatalogMaterials = materials.filter(
    (m) => !(m.id in quantities)
  );

  const largest = calculation.total > 0
    ? calculation.results.reduce(
        (a, b) => b.emissions > a.emissions ? b : a
      )
    : null;

  function updateQuantity(id: string, value: string) {
    setQuantities((prev) => ({
      ...prev,
      [id]: cleanQuantity(Number(value)),
    }));
    setCalculated(false);
  }

  function addCatalogMaterial() {
    if (!catalogChoice || catalogChoice in quantities) return;

    setQuantities((prev) => ({
      ...prev,
      [catalogChoice]: 0,
    }));

    setCatalogChoice("");
    setCalculated(false);
  }

  function addCustomMaterial(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const name = customName.trim();
    const mass = Number(customMass);
    const factor = Number(customFactor);

    if (!name) {
      setFormError("Please enter a material name.");
      return;
    }

    if (name.length > 80) {
      setFormError("Material names must be 80 characters or less.");
      return;
    }

    if (
      customMass.trim() === "" ||
      !Number.isFinite(mass) ||
      mass < 0 ||
      mass > 100000000
    ) {
      setFormError("Enter a valid material mass in kilograms.");
      return;
    }

    if (
      customFactor.trim() === "" ||
      !Number.isFinite(factor) ||
      factor < 0 ||
      factor > 1000000
    ) {
      setFormError("Enter a valid, non-negative emission factor.");
      return;
    }

    if (
      selectedMaterials.some(
        (m) => m.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      setFormError("A selected material already has that name.");
      return;
    }

    const material = createCustomMaterial(name, factor);

    setCustomMaterials((prev) => [...prev, material]);
    setQuantities((prev) => ({
      ...prev,
      [material.id]: mass,
    }));

    setCustomName("");
    setCustomMass("");
    setCustomFactor("");
    setCalculated(false);
  }

  function removeMaterial(id: string) {
    setQuantities((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    setCustomMaterials((prev) =>
      prev.filter((material) => material.id !== id)
    );

    setCalculated(false);
  }

  function loadPreset() {
    setQuantities({ ...housePreset });
    setCustomMaterials([]);
    setCatalogChoice("");
    setCalculated(false);
  }

  function clearQuantities() {
    setQuantities((prev) =>
      Object.fromEntries(
        Object.keys(prev).map((id) => [id, 0])
      )
    );
    setCalculated(false);
  }

  function goTo(path: "results" | "compare") {
    const query = encodeScenario(quantities, customMaterials);
    router.push(`/${path}?${query}`);
  }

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
            href="/"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-900"
          >
            ← Back to Home
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <p className="font-semibold text-emerald-700">
          Calgary House Project
        </p>
        <h1 className="mt-3 text-4xl font-bold">
          Calculate Building Emissions
        </h1>
        <p className="mt-4 max-w-3xl text-slate-600">
          Select ICE reference materials or manually add custom materials
          with user-provided emission factors.
        </p>

        <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <h2 className="text-2xl font-bold text-emerald-950">
            {HOUSE.name}
          </h2>
          <p className="mt-2 text-emerald-900">{HOUSE.location}</p>

          <div className="mt-5 flex flex-wrap gap-4">
            <div className="rounded-xl bg-white p-4">
              <p className="text-xs text-slate-500">Floor Area</p>
              <p className="text-xl font-bold text-emerald-800">
                {HOUSE.floorArea} m²
              </p>
            </div>
            <div className="rounded-xl bg-white p-4">
              <p className="text-xs text-slate-500">Selected Materials</p>
              <p className="text-xl font-bold text-emerald-800">
                {selectedMaterials.length}
              </p>
            </div>
          </div>
        </section>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl border bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold">
                1. Building Information
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-sm font-semibold">Building Type</p>
                  <div className="rounded-xl bg-slate-50 p-4">
                    {HOUSE.name}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold">Location</p>
                  <div className="rounded-xl bg-slate-50 p-4">
                    Downtown Calgary, Alberta
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={loadPreset}
                className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-800"
              >
                Load Building Preset
              </button>
              <p className="mt-2 text-xs text-slate-500">
                Loading the preset resets your custom materials.
              </p>
            </section>

            <section className="rounded-2xl border bg-white p-7 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">
                    2. Building Materials
                  </h2>
                  <p className="mt-2 text-slate-600">
                    All material quantities are entered in kilograms.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearQuantities}
                  className="rounded-lg border px-4 py-2 text-sm font-semibold"
                >
                  Clear Quantities
                </button>
              </div>

              <div className="mt-7 space-y-4">
                {selectedMaterials.map((material) => (
                  <div
                    key={material.id}
                    className="rounded-xl border border-slate-200 p-5"
                  >
                    <div className="flex justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold">
                          {material.name}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-emerald-700">
                          {material.custom
                            ? "CUSTOM · USER-PROVIDED FACTOR"
                            : "ICE EDUCATIONAL FACTOR"}
                        </p>
                        <p className="mt-2 text-sm">
                          {formatNumber(material.factor)} kg CO₂e/kg
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {material.source}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeMaterial(material.id)}
                        className="h-fit text-sm font-semibold text-red-600"
                      >
                        Remove
                      </button>
                    </div>

                    <label
                      htmlFor={material.id}
                      className="mt-5 block text-sm font-semibold"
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
                        updateQuantity(material.id, event.target.value)
                      }
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                <h3 className="text-xl font-bold text-emerald-900">
                  Add an ICE Catalog Material
                </h3>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <select
                    aria-label="ICE material"
                    value={catalogChoice}
                    onChange={(event) =>
                      setCatalogChoice(event.target.value)
                    }
                    className="w-full flex-1 rounded-xl border border-emerald-300 bg-white px-4 py-3"
                  >
                    <option value="">Select a material...</option>
                    {availableCatalogMaterials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={addCatalogMaterial}
                    disabled={!catalogChoice}
                    className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* MANUAL MATERIAL FORM */}
              <form
                onSubmit={addCustomMaterial}
                className="mt-7 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50 p-6"
              >
                <h3 className="text-xl font-bold text-teal-950">
                  + Add Custom Material Manually
                </h3>
                <p className="mt-2 text-sm leading-6 text-teal-900">
                  Enter the name, mass, and emission factor of a material
                  not available in the catalog. Custom factors are
                  user-provided and have not been verified.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="custom-name"
                      className="block text-sm font-semibold"
                    >
                      Material Name
                    </label>
                    <input
                      id="custom-name"
                      type="text"
                      value={customName}
                      onChange={(event) => setCustomName(event.target.value)}
                      maxLength={80}
                      placeholder="e.g. Hempcrete"
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="custom-mass"
                        className="block text-sm font-semibold"
                      >
                        Material Mass (kg)
                      </label>
                      <input
                        id="custom-mass"
                        type="number"
                        min="0"
                        step="any"
                        value={customMass}
                        onChange={(event) =>
                          setCustomMass(event.target.value)
                        }
                        placeholder="e.g. 500"
                        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="custom-factor"
                        className="block text-sm font-semibold"
                      >
                        Factor (kg CO₂e/kg)
                      </label>
                      <input
                        id="custom-factor"
                        type="number"
                        min="0"
                        step="any"
                        value={customFactor}
                        onChange={(event) =>
                          setCustomFactor(event.target.value)
                        }
                        placeholder="e.g. 0.12"
                        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                      />
                    </div>
                  </div>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="mt-4 text-sm font-semibold text-red-700"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-5 rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800"
                >
                  + Add Custom Material
                </button>
              </form>

              <button
                type="button"
                onClick={() => setCalculated(true)}
                disabled={selectedMaterials.length === 0}
                className="mt-8 w-full rounded-xl bg-emerald-700 px-6 py-4 text-lg font-bold text-white disabled:opacity-50"
              >
                Calculate Embodied Carbon
              </button>
            </section>
          </div>

          <aside className="lg:sticky lg:top-6">
            <section className="rounded-2xl border bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-bold">
                3. Carbon Results
              </h2>

              {!calculated ? (
                <p className="mt-7 rounded-xl bg-slate-50 p-7 text-center text-slate-500">
                  Add your materials and click Calculate to see the results.
                </p>
              ) : (
                <div className="mt-7">
                  <p className="text-sm text-slate-500">
                    Total Estimated Embodied Carbon
                  </p>
                  <p className="mt-3 break-words text-3xl font-bold text-emerald-800">
                    {formatNumber(calculation.total)}
                  </p>
                  <p className="text-sm text-slate-600">kg CO₂e</p>

                  <div className="mt-5 rounded-xl bg-emerald-50 p-5">
                    <p className="text-sm text-emerald-800">
                      Carbon Intensity
                    </p>
                    <p className="mt-2 text-2xl font-bold text-emerald-900">
                      {formatNumber(calculation.intensity)}
                    </p>
                    <p className="text-sm text-emerald-800">
                      kg CO₂e/m²
                    </p>
                  </div>

                  {largest && (
                    <p className="mt-5 text-sm">
                      <strong>Largest contributor:</strong>{" "}
                      {largest.name}
                    </p>
                  )}

                  <h3 className="mt-7 font-bold">
                    Material Breakdown
                  </h3>

                  <div className="mt-4 space-y-4">
                    {calculation.results.map((material) => {
                      const percentage = calculation.total > 0
                        ? material.emissions / calculation.total * 100
                        : 0;

                      return (
                        <div key={material.id}>
                          <div className="mb-2 flex justify-between gap-2 text-xs">
                            <span>{material.name}</span>
                            <span>{formatNumber(material.emissions)}</span>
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

                  <button
                    type="button"
                    onClick={() => goTo("results")}
                    className="mt-7 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white"
                  >
                    View Full Results →
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => goTo("compare")}
                className="mt-4 w-full rounded-xl border border-emerald-700 px-5 py-3 font-semibold text-emerald-800"
              >
                Compare Material Scenarios →
              </button>

              <div className="mt-7 border-t pt-5 text-xs leading-6 text-slate-500">
                <p>{databaseInfo.name}</p>
                <p>{databaseInfo.license}</p>
                <p className="mt-2">
                  User-entered custom factors are unverified.
                  Results are educational estimates, not a full LCA.
                </p>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
