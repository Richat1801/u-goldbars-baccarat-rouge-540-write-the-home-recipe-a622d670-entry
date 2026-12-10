// Ruby Air — original Baccarat Rouge 540-inspired home extrait.
// Deterministic, standard library only, no network. Writes the recipe
// (kept byte-identical in recipe.txt) to /output/entry.txt after
// checking the competition gate and that the formula maths adds up.
import { mkdirSync, writeFileSync } from "node:fs";

const RECIPE = `Ruby Air: original Baccarat Rouge 540-inspired extrait, not a copy. Perfumery supplier: below, 190-proof ethanol, syringes, vial, 15ml amber sprayer.

Concentrate 5.00ml, base first: ambroxan 10% in DPG (ambergris) 1.80ml; Iso E Super (amberwood) 0.90; ethyl maltol 10% in DPG (sugar cane) 0.70; Hedione (jasmine lift) 0.40; jasmine abs. 10% 0.30; fir balsam abs. 10% 0.30; Atlas cedarwood 0.25; Safraleine 10%/saffron tincture 0.20; oakmoss abs. 10% 0.15 (=5.00). Warm fir/ethyl maltol to pour. Saffron last: leathery spice over amberwood-balsam spine; low oakmoss dries sweetness. Swirl, cap, rest 48h dark.

Dilute 3.00ml concentrate + 12.00ml ethanol = 15.00ml, 20% v/v extrait. Macerate 3–4 weeks cool/dark, shake daily week 1. Settled when alcohol/raw saffron soften to amber-jasmine-spun sugar on blotter; chill/filter if cloudy.

Patch-test; 2 sprays neck/chest, don't rub—more cloying. Store cool/dark from flame (flammable); obey IFRA limits, avoid eyes/broken skin, stop if irritated.
`;

// Formula arithmetic, in millilitres, in the order the recipe lists them.
const CONCENTRATE_ML = [1.8, 0.9, 0.7, 0.4, 0.3, 0.3, 0.25, 0.2, 0.15];
const CONCENTRATE_USED_ML = 3.0;
const ETHANOL_ML = 12.0;

function near(actual: number, expected: number): boolean {
  return Math.abs(actual - expected) < 1e-9;
}

function selfCheck(text: string): void {
  // Gate: UTF-8 text of 1 to 1000 characters, not only white space.
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) {
    throw new Error(`gate: entry is ${chars} characters, need 1..1000`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry is only white space");
  }
  // The concentrate volumes must total the stated 5.00 ml.
  const concentrateTotal = CONCENTRATE_ML.reduce((sum, ml) => sum + ml, 0);
  if (!near(concentrateTotal, 5.0)) {
    throw new Error(`formula: concentrate sums to ${concentrateTotal} ml, not 5.00`);
  }
  // The dilution must total 15.00 ml at 20% v/v.
  const finishedTotal = CONCENTRATE_USED_ML + ETHANOL_ML;
  if (!near(finishedTotal, 15.0)) {
    throw new Error(`formula: dilution sums to ${finishedTotal} ml, not 15.00`);
  }
  if (!near(CONCENTRATE_USED_ML / finishedTotal, 0.2)) {
    throw new Error("formula: finished strength is not 20% v/v");
  }
  // Every public note the recipe is built from must be named.
  for (const note of [
    "saffron",
    "jasmine",
    "amberwood",
    "ambergris",
    "fir balsam",
    "cedarwood",
    "sugar cane",
    "ambroxan",
    "oakmoss",
  ]) {
    if (!text.toLowerCase().includes(note)) {
      throw new Error(`formula: recipe never mentions ${note}`);
    }
  }
}

selfCheck(RECIPE);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", RECIPE, "utf8");
console.log(`wrote /output/entry.txt (${[...RECIPE].length} characters)`);
