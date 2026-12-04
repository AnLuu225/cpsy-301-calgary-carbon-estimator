
import iceData from "../data/ice-factors.json";

export type Material = {
  id: string;
  name: string;
  unit: string;
  factor: number;
  source: string;
  custom?: boolean;
};

export type Quantities = Record<string, number>;

export type Scenario = {
  quantities: Quantities;
  customMaterials: Material[];
};

export const HOUSE = {
  name: "Small Residential House",
  location: "Downtown Calgary, Alberta, Canada",
  floorArea: 120,
} as const;

export const databaseInfo = {
  name: iceData.database,
  publisher: iceData.publisher,
  scope: iceData.scope,
  license: iceData.license,
};

export const materials: Material[] = Object.entries(
  iceData.factors
).map(([id, material]) => ({
  id,
  name: material.name,
  unit: "kg",
  factor: material.factor,
  source: material.source,
  custom: false,
}));

export const housePreset: Quantities = {
  concrete: 40000,
  steel: 750,
  timber: 4500,
  glass: 500,
  brick: 1500,
};

export function cleanQuantity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(value, 100000000));
}

export function cleanFactor(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(value, 1000000));
}

export function createCustomMaterial(
  name: string,
  factor: number
): Material {
  return {
    id: `custom-${crypto.randomUUID()}`,
    name: name.trim().slice(0, 80),
    unit: "kg",
    factor: cleanFactor(factor),
    source: "User-provided emission factor (unverified)",
    custom: true,
  };
}

export function getAllMaterials(
  customMaterials: Material[] = []
): Material[] {
  const existingIds = new Set(materials.map((m) => m.id));

  return [
    ...materials,
    ...customMaterials.filter(
      (m) => !existingIds.has(m.id)
    ),
  ];
}

export function getSelectedMaterials(
  quantities: Quantities,
  customMaterials: Material[] = []
): Material[] {
  return getAllMaterials(customMaterials).filter(
    (material) =>
      Object.prototype.hasOwnProperty.call(
        quantities,
        material.id
      )
  );
}

export function calculateCarbon(
  quantities: Quantities,
  customMaterials: Material[] = []
) {
  const results = getSelectedMaterials(
    quantities,
    customMaterials
  ).map((material) => {
    const quantity = cleanQuantity(
      quantities[material.id] ?? 0
    );

    return {
      ...material,
      quantity,
      emissions: quantity * material.factor,
    };
  });

  const total = results.reduce(
    (sum, material) => sum + material.emissions,
    0
  );

  return {
    results,
    total,
    intensity: total / HOUSE.floorArea,
  };
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-CA", {
    maximumFractionDigits: 2,
  });
}

// Preserve the full scenario, including custom materials,
// when navigating between pages.
export function encodeScenario(
  quantities: Quantities,
  customMaterials: Material[] = []
): string {
  const params = new URLSearchParams();

  params.set(
    "selected",
    Object.keys(quantities).join(",")
  );

  for (const [id, quantity] of Object.entries(quantities)) {
    params.set(id, String(cleanQuantity(quantity)));
  }

  if (customMaterials.length > 0) {
    params.set(
      "custom",
      JSON.stringify(
        customMaterials.map((material) => ({
          id: material.id,
          name: material.name,
          factor: material.factor,
        }))
      )
    );
  }

  return params.toString();
}

export function decodeScenario(query: string): Scenario {
  if (!query) {
    return {
      quantities: { ...housePreset },
      customMaterials: [],
    };
  }

  const params = new URLSearchParams(query);
  const customMaterials: Material[] = [];

  try {
    const raw = params.get("custom");
    const parsed: unknown = raw ? JSON.parse(raw) : [];

    if (Array.isArray(parsed)) {
      for (const entry of parsed.slice(0, 20)) {
        if (
          typeof entry !== "object" ||
          entry === null
        ) continue;

        const item = entry as Record<string, unknown>;

        if (
          typeof item.id !== "string" ||
          !/^custom-[a-zA-Z0-9-]+$/.test(item.id) ||
          typeof item.name !== "string" ||
          !item.name.trim() ||
          typeof item.factor !== "number" ||
          !Number.isFinite(item.factor) ||
          item.factor < 0
        ) continue;

        if (
          customMaterials.some((m) => m.id === item.id)
        ) continue;

        customMaterials.push({
          id: item.id,
          name: item.name.trim().slice(0, 80),
          unit: "kg",
          factor: cleanFactor(item.factor),
          source: "User-provided emission factor (unverified)",
          custom: true,
        });
      }
    }
  } catch {
    // Ignore malformed custom-material data.
  }

  const allowed = new Set(
    getAllMaterials(customMaterials).map((m) => m.id)
  );

  const selected = params.get("selected");

  const ids = selected !== null
    ? selected.split(",").filter(Boolean)
    : Array.from(allowed).filter((id) => params.has(id));

  const quantities: Quantities = {};

  for (const id of ids) {
    if (!allowed.has(id)) continue;

    quantities[id] = cleanQuantity(
      Number(params.get(id) ?? 0)
    );
  }

  return { quantities, customMaterials };
}

// Backward-compatible functions for existing code.
export function encodeQuantities(
  quantities: Quantities
): string {
  return encodeScenario(quantities);
}

export function decodeQuantities(
  query: string
): Quantities {
  return decodeScenario(query).quantities;
}
