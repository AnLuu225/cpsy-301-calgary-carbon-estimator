
export type Material = {
  id: string;
  name: string;
  unit: string;
  factor: number;
};

export const materials: Material[] = [
  { id: "concrete", name: "Concrete", unit: "m³", factor: 300 },
  { id: "steel", name: "Structural Steel", unit: "kg", factor: 1.85 },
  { id: "timber", name: "Timber", unit: "m³", factor: 110 },
  { id: "glass", name: "Glass", unit: "m²", factor: 25 },
  { id: "brick", name: "Bricks", unit: "kg", factor: 0.24 },
];

export const buildingTypes = [
  "Residential House",
  "Apartment Building",
  "Office Building",
  "School",
  "Commercial Building",
];

export const countries = [
  "Canada",
  "United States",
  "United Kingdom",
  "Australia",
  "Germany",
];

export type MaterialQuantities = Record<string, number>;

// Example material quantities for each building type.
// These presets are illustrative, not verified construction data.
// Building sizes are not standardized between these examples.
export const buildingPresets: Record<
  string,
  MaterialQuantities
> = {
  "Residential House": {
    concrete: 20,
    steel: 1000,
    timber: 5,
    glass: 30,
    brick: 2000,
  },

  "Apartment Building": {
    concrete: 180,
    steel: 16000,
    timber: 35,
    glass: 240,
    brick: 12000,
  },

  "Office Building": {
    concrete: 250,
    steel: 24000,
    timber: 20,
    glass: 350,
    brick: 9000,
  },

  School: {
    concrete: 300,
    steel: 20000,
    timber: 45,
    glass: 400,
    brick: 15000,
  },

  "Commercial Building": {
    concrete: 400,
    steel: 36000,
    timber: 30,
    glass: 500,
    brick: 22000,
  },
};

export function calculateCarbon(
  quantities: MaterialQuantities
) {
  const results = materials.map((material) => {
    const rawQuantity = quantities[material.id] ?? 0;

    const quantity =
      Number.isFinite(rawQuantity) && rawQuantity >= 0
        ? rawQuantity
        : 0;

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

  return { results, total };
}
