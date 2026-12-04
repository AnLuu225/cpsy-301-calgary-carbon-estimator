
"use client";

import {
  Suspense,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  HOUSE,
  materials,
  databaseInfo,
  decodeScenario,
  calculateCarbon,
  cleanQuantity,
  createCustomMaterial,
  formatNumber,
  getSelectedMaterials,
  type Material,
  type Quantities,
} from "../../lib/carbon";

type Side = "A" | "B";

function CompareContent() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  const initial = useMemo(
    () => decodeScenario(query),
    [query]
  );

  return (
    <Comparison
      key={query}
      initialQuantities={initial.quantities}
      initialCustomMaterials={initial.customMaterials}
    />
  );
}

function Comparison({
  initialQuantities,
  initialCustomMaterials,
}: {
  initialQuantities: Quantities;
  initialCustomMaterials: Material[];
}) {
  const [baseline, setBaseline] = useState<Quantities>({
    ...initialQuantities,
  });
  const [alternative, setAlternative] = useState<Quantities>({
    ...initialQuantities,
  });

  const [customMaterials, setCustomMaterials] = useState<Material[]>(
    [...initialCustomMaterials]
  );

  const [newName, setNewName] = useState<Record<Side, string>>({
    A: "",
    B: "",
  });
  const [newMass, setNewMass] = useState<Record<Side, string>>({
    A: "",
    B: "",
  });
  const [newFactor, setNewFactor] = useState<Record<Side, string>>({
    A: "",
    B: "",
  });
  const [errors, setErrors] = useState<Record<Side, string>>({
    A: "",
    B: "",
  });
  const [catalogChoices, setCatalogChoices] =
    useState<Record<Side, string>>({ A: "", B: "" });

  const [showResults, setShowResults] = useState(false);

  const resultA = useMemo(
    () => calculateCarbon(baseline, customMaterials),
    [baseline, customMaterials]
  );
  const resultB = useMemo(
    () => calculateCarbon(alternative, customMaterials),
    [alternative, customMaterials]
  );

  const difference = resultB.total - resultA.total;
  const absoluteDifference = Math.abs(difference);
  const percentage = resultA.total > 0
    ? difference / resultA.total * 100
    : null;

  function updateQuantity(side: Side, id: string, value: string) {
    const setter = side === "A" ? setBaseline : setAlternative;

    setter((prev) => ({
      ...prev,
      [id]: cleanQuantity(Number(value)),
    }));
    setShowResults(false);
  }

  function removeMaterial(side: Side, id: string) {
    const setter = side === "A" ? setBaseline : setAlternative;

    setter((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    setShowResults(false);
  }

  function addCatalog(side: Side) {
    const id = catalogChoices[side];
    if (!id) return;

    const setter = side === "A" ? setBaseline : setAlternative;
    setter((prev) => ({ ...prev, [id]: 0 }));

    setCatalogChoices((prev) => ({ ...prev, [side]: "" }));
    setShowResults(false);
  }

  function addCustom(side: Side, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = newName[side].trim();
    const massText = newMass[side].trim();
    const factorText = newFactor[side].trim();
    const mass = Number(massText);
    const factor = Number(factorText);

    const values = side === "A" ? baseline : alternative;
    const existing = getSelectedMaterials(values, customMaterials);

    if (
      !name ||
      name.length > 80 ||
      !massText ||
      !factorText ||
      !Number.isFinite(mass) ||
      !Number.isFinite(factor) ||
      mass < 0 ||
      factor < 0 ||
      mass > 100000000 ||
      factor > 1000000
    ) {
      setErrors((prev) => ({
        ...prev,
        [side]: "Enter a valid name, mass, and emission factor.",
      }));
      return;
    }

    if (
      existing.some(
        (m) => m.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      setErrors((prev) => ({
        ...prev,
        [side]: "A selected material already uses this name.",
      }));
      return;
    }

    const material = createCustomMaterial(name, factor);

    setCustomMaterials((prev) => [...prev, material]);

    const setter = side === "A" ? setBaseline : setAlternative;
    setter((prev) => ({
      ...prev,
      [material.id]: mass,
    }));

    setNewName((prev) => ({ ...prev, [side]: "" }));
    setNewMass((prev) => ({ ...prev, [side]: "" }));
    setNewFactor((prev) => ({ ...prev, [side]: "" }));
    setErrors((prev) => ({ ...prev, [side]: "" }));
    setShowResults(false);
  }

  function scenarioPanel(side: Side) {
    const values = side === "A" ? baseline : alternative;
    const selected = getSelectedMaterials(values, customMaterials);

    const available = materials.filter(
      (material) => !(material.id in values)
    );

    return (
      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-emerald-700">
          Scenario {side}
        </p>
        <h2 className="mt-2 text-2xl font-bold">
          {side === "A" ? "Baseline Materials" : "Alternative Materials"}
        </h2>

        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm">
          <p><strong>House:</strong> {HOUSE.name}</p>
          <p className="mt-2">
            <strong>Floor Area:</strong> {HOUSE.floorArea} m²
          </p>
          <p className="mt-2">
            <strong>Location:</strong> {HOUSE.location}
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {selected.map((material) => (
            <div
              key={material.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex justify-between gap-3">
                <div>
                  <h3 className="font-bold">{material.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {material.custom
                      ? "Custom · User-provided factor"
                      : "ICE Educational factor"}
                  </p>
                  <p className="mt-2 text-sm">
                    {formatNumber(material.factor)} kg CO₂e/kg
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeMaterial(side, material.id)}
                  className="h-fit text-sm font-semibold text-red-600"
                >
                  Remove
                </button>
              </div>

              <label
                htmlFor={`${side}-${material.id}`}
                className="mt-4 block text-sm font-semibold"
              >
                Material Mass (kg)
              </label>
              <input
                id={`${side}-${material.id}`}
                type="number"
                min="0"
                step="any"
                value={values[material.id] ?? 0}
                onChange={(event) =>
                  updateQuantity(side, material.id, event.target.value)
                }
                className="mt-2 w-full rounded-xl border px-4 py-3"
              />
            </div>
          ))}

          {selected.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-5 text-slate-500">
              No materials selected.
            </p>
          )}
        </div>

        {/* ADD ICE MATERIAL */}
        <div className="mt-6 rounded-xl bg-emerald-50 p-5">
          <h3 className="font-bold text-emerald-900">
            Add ICE Material
          </h3>
          <select
            aria-label={`ICE material for Scenario ${side}`}
            value={catalogChoices[side]}
            onChange={(event) =>
              setCatalogChoices((prev) => ({
                ...prev,
                [side]: event.target.value,
              }))
            }
            className="mt-3 w-full rounded-xl border bg-white px-4 py-3"
          >
            <option value="">Select material...</option>
            {available.map((material) => (
              <option key={material.id} value={material.id}>
                {material.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => addCatalog(side)}
            disabled={!catalogChoices[side]}
            className="mt-3 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            Add ICE Material
          </button>
        </div>

        {/* ADD MANUAL MATERIAL */}
        <form
          onSubmit={(event) => addCustom(side, event)}
          className="mt-6 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50 p-5"
        >
          <h3 className="font-bold text-teal-900">
            + Add Custom Material
          </h3>

          <div className="mt-4 space-y-3">
            <div>
              <label
                htmlFor={`${side}-new-name`}
                className="text-sm font-semibold"
              >
                Material Name
              </label>
              <input
                id={`${side}-new-name`}
                value={newName[side]}
                maxLength={80}
                onChange={(event) =>
                  setNewName((prev) => ({
                    ...prev,
                    [side]: event.target.value,
                  }))
                }
                placeholder="e.g. Hempcrete"
                className="mt-1 w-full rounded-xl border bg-white px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor={`${side}-new-mass`}
                className="text-sm font-semibold"
              >
                Mass (kg)
              </label>
              <input
                id={`${side}-new-mass`}
                type="number"
                min="0"
                step="any"
                value={newMass[side]}
                onChange={(event) =>
                  setNewMass((prev) => ({
                    ...prev,
                    [side]: event.target.value,
                  }))
                }
                className="mt-1 w-full rounded-xl border bg-white px-4 py-3"
              />
            </div>

            <div>
              <label
                htmlFor={`${side}-new-factor`}
                className="text-sm font-semibold"
              >
                Emission Factor (kg CO₂e/kg)
              </label>
              <input
                id={`${side}-new-factor`}
                type="number"
                min="0"
                step="any"
                value={newFactor[side]}
                onChange={(event) =>
                  setNewFactor((prev) => ({
                    ...prev,
                    [side]: event.target.value,
                  }))
                }
                className="mt-1 w-full rounded-xl border bg-white px-4 py-3"
              />
            </div>
          </div>

          {errors[side] && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {errors[side]}
            </p>
          )}

          <button
            type="submit"
            className="mt-4 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white"
          >
            + Add Custom Material
          </button>
        </form>
      </section>
    );
  }

  const allResultIds = new Set([
    ...resultA.results.map((m) => m.id),
    ...resultB.results.map((m) => m.id),
  ]);

  const combinedMaterials = [
    ...materials,
    ...customMaterials,
  ].filter((m) => allResultIds.has(m.id));

  function emissionFor(
    side: Side,
    id: string
  ): number {
    const result = side === "A" ? resultA : resultB;
    return result.results.find((m) => m.id === id)?.emissions ?? 0;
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
            href="/calculator"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 font-semibold text-emerald-900"
          >
            ← Back to Calculator
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <p className="font-semibold text-emerald-700">
          Embodied Carbon Comparison
        </p>
        <h1 className="mt-3 text-4xl font-bold">
          Compare Material Scenarios
        </h1>
        <p className="mt-4 max-w-3xl text-slate-600">
          Compare two material configurations for the same
          {` ${HOUSE.floorArea} m² `}house in downtown Calgary.
          Each scenario can contain different ICE or custom materials.
        </p>

        <div className="mt-9 grid gap-8 lg:grid-cols-2">
          {scenarioPanel("A")}
          {scenarioPanel("B")}
        </div>

        <button
          type="button"
          onClick={() => setShowResults(true)}
          className="mt-8 rounded-xl bg-emerald-700 px-8 py-4 font-bold text-white hover:bg-emerald-800"
        >
          Compare Carbon Emissions →
        </button>

        {showResults && (
          <section className="mt-12 space-y-8">
            <h2 className="text-3xl font-bold">
              Carbon Comparison Results
            </h2>

            <div className="grid gap-5 md:grid-cols-3">
              {[
                { label: "Scenario A", value: resultA.total },
                { label: "Scenario B", value: resultB.total },
                {
                  label: "Absolute Difference",
                  value: absoluteDifference,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border bg-white p-7"
                >
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-4 text-3xl font-bold text-emerald-800">
                    {formatNumber(item.value)}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    kg CO₂e
                  </p>
                </div>
              ))}
            </div>

            <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-7">
              <h3 className="text-xl font-bold text-emerald-950">
                Comparison Summary
              </h3>
              <p className="mt-3 text-emerald-900">
                {difference < 0
                  ? "Scenario B has lower estimated emissions."
                  : difference > 0
                  ? "Scenario B has higher estimated emissions."
                  : "Both scenarios have equal estimated emissions."}
              </p>
              <p className="mt-3 text-sm text-emerald-900">
                {percentage === null
                  ? "Percentage unavailable when baseline is zero."
                  : `Change from baseline: ${
                      percentage > 0 ? "+" : ""
                    }${formatNumber(percentage)}%.`}
              </p>
            </section>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                { label: "Scenario A", value: resultA.intensity },
                { label: "Scenario B", value: resultB.intensity },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border bg-white p-7"
                >
                  <p className="text-sm text-slate-500">
                    {item.label} Carbon Intensity
                  </p>
                  <p className="mt-4 text-3xl font-bold text-emerald-800">
                    {formatNumber(item.value)}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    kg CO₂e/m²
                  </p>
                </div>
              ))}
            </div>

            <section className="overflow-hidden rounded-2xl border bg-white">
              <div className="p-7">
                <h3 className="text-2xl font-bold">
                  Material Comparison
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-4">Material</th>
                      <th className="p-4">Scenario A</th>
                      <th className="p-4">Scenario B</th>
                      <th className="p-4">Difference (B − A)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {combinedMaterials.map((material) => {
                      const a = emissionFor("A", material.id);
                      const b = emissionFor("B", material.id);

                      return (
                        <tr key={material.id} className="border-t">
                          <td className="p-4">
                            <p className="font-semibold">
                              {material.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {material.custom
                                ? "User-provided factor"
                                : "ICE factor"}
                            </p>
                          </td>
                          <td className="p-4">{formatNumber(a)}</td>
                          <td className="p-4">{formatNumber(b)}</td>
                          <td className="p-4">{formatNumber(b - a)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="p-4 text-xs text-slate-500">
                All emissions are in kg CO₂e.
              </p>
            </section>
          </section>
        )}

        <section className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm leading-7 text-amber-900">
          <strong>Educational use only.</strong> ICE factors come
          from {` ${databaseInfo.name}`}. Custom factors are
          provided by users and are not verified. This is a
          simplified material-production estimate, not a complete
          lifecycle assessment.
        </section>
      </main>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<p className="p-10">Loading comparison...</p>}>
      <CompareContent />
    </Suspense>
  );
}
