
import iceData from "../data/ice-factors.json";

export type Material = {
  id: string;
  name: string;
  unit: string;
  factor: number;
  source: string;
};

export type Quantities = Record<string, number>;

export const HOUSE = {
  name: "Small Residential House",
  location: "Downtown Calgary, Alberta, Canada",
  floorArea: 120,
  description:
    "A hypothetical 120 m² house used for educational embodied carbon calculations.",
} as const;

// The material factors are sourced from ICE Educational V5.0.
export const materials: Material[] = [
  {
    id: "concrete",
    name: iceData.factors.concrete.name,
    unit: "kg",
    factor: iceData.factors.concrete.factor,
    source: iceData.factors.concrete.source,
  },
  {
    id: "steel",
    name: iceData.factors.steel.name,
    unit: "kg",
    factor: iceData.factors.steel.factor,
    source: iceData.factors.steel.source,
  },
  {
    id: "timber",
    name: iceData.factors.timber.name,
    unit: "kg",
    factor: iceData.factors.timber.factor,
    source: iceData.factors.timber.source,
  },
  {
    id: "glass",
    name: iceData.factors.glass.name,
    unit: "kg",
    factor: iceData.factors.glass.factor,
    source: iceData.factors.glass.source,
  },
  {
    id: "brick",
    name: iceData.factors.brick.name,
    unit: "kg",
    factor: iceData.factors.brick.factor,
    source: iceData.factors.brick.source,
  },
];

// Example quantities expressed as MASS in kilograms.
// These are hypothetical values, not verified house measurements.
export const housePreset: Quantities = {
  concrete: 40000,
  steel: 750,
  timber: 4500,
  glass: 500,
  brick: 1500,
};

export function cleanQuantity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100000000, Math.max(0, value));
}

// Emissions = material mass × emission factor
export function calculateCarbon(quantities: Quantities) {
  const results = materials.map((material) => {
    const quantity = cleanQuantity(
      quantities[material.id] ?? 0
    );

    const emissions = quantity * material.factor;

    return {
      ...material,
      quantity,
      emissions,
    };
  });

  const total = results.reduce(
    (sum, material) => sum + material.emissions,
    0
  );

  const intensity = total / HOUSE.floorArea;

  return {
    results,
    total,
    intensity,
  };
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-CA", {
    maximumFractionDigits: 2,
  });
}

export function encodeQuantities(
  quantities: Quantities
): string {
  const params = new URLSearchParams();

  materials.forEach((material) => {
    params.set(
      material.id,
      String(cleanQuantity(quantities[material.id] ?? 0))
    );
  });

  return params.toString();
}

export function decodeQuantities(
  query: string
): Quantities {
  const params = new URLSearchParams();

  // Parse the query that comes from the calculator.
  const incoming = new URLSearchParams(query);

  materials.forEach((material) => {
    const value = incoming.get(material.id);

    params.set(
      material.id,
      value === null
        ? String(housePreset[material.id])
        : value
    );
  });

  return Object.fromEntries(
    materials.map((material) => [
      material.id,
      cleanQuantity(
        Number(params.get(material.id))
      ),
    ])
  );
}

export const databaseInfo = {
  name: iceData.database,
  publisher: iceData.publisher,
  scope: iceData.scope,
  license: iceData.license,
};
