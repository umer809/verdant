import { HOUSEPLANTS } from "./species-house.js";
import { GARDEN } from "./species-garden.js";
import { WILD } from "./species-wild.js";

export const SPECIES = [...HOUSEPLANTS, ...GARDEN, ...WILD];

export const TYPES = ["All", "Houseplant", "Succulent", "Flowering", "Herb", "Tree", "Edible"];

const typeGroup = (s) => {
  const t = s.type.toLowerCase();
  if (t.includes("succulent")) return "Succulent";
  if (t.includes("herb")) return "Herb";
  if (t.includes("flower") || t.includes("bulb") || t.includes("perennial") || t.includes("annual")) return "Flowering";
  if (t.includes("tree") || t.includes("climber") || t.includes("shrub") || t.includes("grass")) return "Tree";
  if (t.includes("vegetable") || t.includes("fruit")) return "Edible";
  return "Houseplant";
};

SPECIES.forEach((s) => { s.group = typeGroup(s); });

export const GENERIC = {
  id: "generic",
  name: "Unidentified plant",
  sci: "Species pending review",
  family: "—",
  type: "Plant",
  group: "Flowering",
  form: "broad",
  art: { bg: "#10261a", l1: "#3f7a4f", l2: "#8fce86", bloom: "#e8e0b8" },
  difficulty: "Moderate",
  light: "Bright indirect", lightLevel: 2, waterDays: 7, waterText: "Weekly",
  humidity: "50–70%", temp: "18–26°C", soil: "Well-draining potting mix",
  fertilizer: "Monthly during growth",
  toxic: false, petSafe: false, native: "—",
  blurb: "Identified by Verdant Vision. This species isn't in Verdant's offline care library yet, so the plan below is a safe general routine — refine it as you learn your plant.",
  tips: ["Check the top 3 cm of soil before watering.", "Give bright, indirect light while it settles in.", "Watch new growth for the first two weeks."],
  problems: ["Yellow leaves usually mean too much water.", "Crispy edges usually mean dry air."],
  tags: ["New species"]
};

export const getSpecies = (id) => SPECIES.find((s) => s.id === id) || GENERIC;

export function searchSpecies(query = "", filter = "All") {
  const q = query.trim().toLowerCase();
  return SPECIES.filter((s) => {
    const inFilter = filter === "All" ? true : s.group === filter;
    if (!inFilter) return false;
    if (!q) return true;
    return (s.name + " " + s.sci + " " + s.family + " " + s.tags.join(" ")).toLowerCase().includes(q);
  });
}

export function plantOfDay() {
  const day = Math.floor(Date.now() / 86400000);
  return SPECIES[day % SPECIES.length];
}

// Deterministic "demo" identification used when no identification service is
// configured. It is explicitly surfaced in the UI as a demo, never as a real
// AI result.
export function demoIdentify(seed = Date.now()) {
  const n = Math.abs(Math.floor(Math.sin(seed % 100000) * 10000));
  const top = SPECIES[n % SPECIES.length];
  const second = SPECIES[(n + 7) % SPECIES.length];
  const third = SPECIES[(n + 19) % SPECIES.length];
  return {
    demo: true,
    bestMatch: top.name,
    scientific: top.sci,
    score: 0.78 + ((n % 17) / 100),
    speciesId: top.id,
    alternatives: [
      { name: second.name, scientific: second.sci, score: 0.42 + ((n % 9) / 100) },
      { name: third.name, scientific: third.sci, score: 0.21 + ((n % 7) / 100) }
    ],
    provider: "Verdant demo engine"
  };
}
