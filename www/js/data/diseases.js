export const SYMPTOMS = [
  { id: "yellow-lower", label: "Yellow lower leaves" },
  { id: "brown-spots", label: "Brown spots" },
  { id: "brown-tips", label: "Crispy brown tips" },
  { id: "wilting", label: "Wilting / drooping" },
  { id: "mushy", label: "Mushy stems or soil" },
  { id: "white-powder", label: "White powdery coating" },
  { id: "webbing", label: "Fine webbing" },
  { id: "sticky", label: "Sticky residue" },
  { id: "holes", label: "Chewed holes" },
  { id: "silver", label: "Silver streaks / scarring" },
  { id: "curling", label: "Curling leaves" },
  { id: "pale", label: "Pale, faded growth" },
  { id: "leggy", label: "Long, leggy stems" },
  { id: "leaf-drop", label: "Sudden leaf drop" },
  { id: "no-growth", label: "No new growth" },
  { id: "black-stems", label: "Black stems at base" }
];

export const CONDITIONS = [
  {
    id: "root-rot", name: "Overwatering & root rot", category: "Watering", severity: 4,
    summary: "Soggy soil has starved the roots of oxygen. This is the most common houseplant killer, and it moves fast.",
    symptoms: { mushy: 5, "yellow-lower": 3, wilting: 2, "black-stems": 4, "leaf-drop": 2, "no-growth": 1 },
    context: { overwatered: 4 },
    causes: ["Watering on a schedule instead of checking soil", "No drainage hole", "Heavy, compacted potting mix", "A cachepot trapping water"],
    steps: [
      { when: "Today", text: "Stop watering and move the pot to a warm, bright spot with airflow." },
      { when: "Today", text: "Slide the plant out and inspect roots. Healthy roots are firm and pale; rotten roots are brown, mushy and smell." },
      { when: "Today", text: "Trim rotten roots with sterile scissors, dust with cinnamon, and repot in fresh, airy mix in a pot with drainage." },
      { when: "This week", text: "Do not water for 5–7 days. Then water only when the top 3–5 cm is dry." },
      { when: "Ongoing", text: "Water by weight and touch, not by calendar. Empty the saucer 20 minutes after watering." }
    ],
    prevention: ["Always use a pot with drainage", "Let the top layer dry between waterings", "Use chunky, airy substrate"],
    seeVet: false
  },
  {
    id: "underwatering", name: "Underwatering / drought stress", category: "Watering", severity: 2,
    summary: "The plant is running dry. Leaves lose turgor, edges crisp, and growth stalls — but most plants recover quickly.",
    symptoms: { "brown-tips": 4, curling: 3, wilting: 3, drooping: 3, "leaf-drop": 2, "dry-soil": 4 },
    context: { underwatered: 4 },
    causes: ["Watering too little or too shallowly", "Very fast-draining mix in a hot room", "Pot too small for the root mass", "Missing waterings during heatwaves"],
    steps: [
      { when: "Today", text: "Water slowly and thoroughly until it runs from the drainage holes." },
      { when: "Today", text: "If the soil is hydrophobic, soak the whole pot in a basin for 20 minutes, then drain." },
      { when: "This week", text: "Check the soil every 2 days and water when the top 2–3 cm is dry." },
      { when: "Ongoing", text: "Group plants to raise humidity and reduce transpiration." }
    ],
    prevention: ["Feel the soil before watering", "Use a moisture meter for tricky plants", "Increase watering in heat and active growth"],
    seeVet: false
  },
  {
    id: "powdery-mildew", name: "Powdery mildew", category: "Fungal", severity: 3,
    summary: "A white, flour-like fungus coating the leaves. It spreads in still, humid air and can stunt new growth.",
    symptoms: { "white-powder": 5, "yellow-spots": 2, curling: 2, "leaf-drop": 1 },
    context: {},
    causes: ["Poor airflow and crowded foliage", "High humidity with cool nights", "Wet leaves left overnight"],
    steps: [
      { when: "Today", text: "Isolate the plant and remove the worst affected leaves with sterile scissors." },
      { when: "Today", text: "Wipe remaining leaves with a 1:10 milk-and-water solution or a sulfur-based fungicide." },
      { when: "This week", text: "Increase airflow with a fan on low and space plants apart. Repeat treatment every 7 days for 3 weeks." },
      { when: "Ongoing", text: "Water at soil level and avoid wetting foliage in the evening." }
    ],
    prevention: ["Space plants for airflow", "Water the soil, not the leaves", "Avoid crowding and overfeeding"],
    seeVet: false
  },
  {
    id: "spider-mites", name: "Spider mites", category: "Pest", severity: 3,
    summary: "Tiny sap-sucking mites that leave fine webbing and stippled, yellowing leaves. They explode in dry, warm air.",
    symptoms: { webbing: 5, "yellow-spots": 3, pale: 2, "brown-spots": 1, curling: 1, "leaf-drop": 1 },
    context: {},
    causes: ["Dry indoor air", "Warm, still rooms", "New plants brought in without quarantine"],
    steps: [
      { when: "Today", text: "Isolate the plant and rinse both sides of the leaves in the shower." },
      { when: "Today", text: "Spray thoroughly with insecticidal soap or neem oil, covering leaf undersides." },
      { when: "This week", text: "Repeat every 3 days for 2 weeks to break the egg cycle. Raise humidity around the plant." },
      { when: "Ongoing", text: "Wipe leaves weekly and quarantine new arrivals for 2 weeks." }
    ],
    prevention: ["Raise humidity for tropical plants", "Inspect leaf undersides weekly", "Quarantine new plants"],
    seeVet: false
  },
  {
    id: "aphids", name: "Aphids", category: "Pest", severity: 2,
    summary: "Small green or black insects clustered on new shoots, leaving sticky honeydew and distorted growth.",
    symptoms: { sticky: 4, curling: 3, "yellow-spots": 2, "no-growth": 1, holes: 1 },
    context: {},
    causes: ["Outdoor plants brought inside", "New plants not quarantined", "Overfeeding with nitrogen"],
    steps: [
      { when: "Today", text: "Blast the plant with a firm jet of water, focusing on shoot tips and leaf undersides." },
      { when: "Today", text: "Apply insecticidal soap; repeat after 5–7 days." },
      { when: "This week", text: "Remove heavily infested shoots and check neighbouring plants." },
      { when: "Ongoing", text: "Encourage ladybirds outdoors; inspect new growth weekly." }
    ],
    prevention: ["Inspect new plants before bringing them in", "Avoid excess nitrogen", "Grow companion flowers outdoors"],
    seeVet: false
  },
  {
    id: "mealybugs", name: "Mealybugs", category: "Pest", severity: 3,
    summary: "White, cottony insects hiding in leaf joints. They sap vigour and leave sticky honeydew behind.",
    symptoms: { "white-powder": 3, sticky: 3, "yellow-lower": 2, "no-growth": 2, "leaf-drop": 1 },
    context: {},
    causes: ["Warm, sheltered indoor conditions", "New plants not quarantined", "Crowded foliage"],
    steps: [
      { when: "Today", text: "Dab each insect with a cotton bud dipped in 70% isopropyl alcohol." },
      { when: "Today", text: "Follow with insecticidal soap or neem oil, including leaf joints and stems." },
      { when: "This week", text: "Repeat every 7 days for 3–4 weeks; eggs hide in the soil surface too." },
      { when: "Ongoing", text: "Check new growth and leaf joints every week." }
    ],
    prevention: ["Quarantine new plants", "Inspect leaf joints weekly", "Keep airflow moving"],
    seeVet: false
  },
  {
    id: "leaf-spot", name: "Fungal leaf spot", category: "Fungal", severity: 3,
    summary: "Brown or black spots, often with a yellow halo, spreading across wet foliage. Usually bacterial or fungal.",
    symptoms: { "brown-spots": 5, "yellow-spots": 3, "leaf-drop": 2, "yellow-lower": 1 },
    context: {},
    causes: ["Overhead watering", "Wet leaves overnight", "Poor airflow and overcrowding"],
    steps: [
      { when: "Today", text: "Remove affected leaves and discard them — do not compost." },
      { when: "Today", text: "Apply a copper or sulfur fungicide according to the label." },
      { when: "This week", text: "Water only at soil level and improve airflow. Keep leaves dry." },
      { when: "Ongoing", text: "Sterilise tools between plants and avoid splashing soil onto leaves." }
    ],
    prevention: ["Water at the base", "Space plants apart", "Sterilise pruning tools"],
    seeVet: false
  },
  {
    id: "sunburn", name: "Sunburn / light shock", category: "Environmental", severity: 2,
    summary: "Bleached, papery patches where leaves were suddenly exposed to direct sun after low-light conditions.",
    symptoms: { "brown-spots": 3, pale: 3, curling: 2, "brown-tips": 2 },
    context: { bright: 2 },
    causes: ["Moving a shade plant straight into direct sun", "Sun through glass magnified by heat", "Sudden heatwave"],
    steps: [
      { when: "Today", text: "Move the plant one metre back from the window or to filtered light." },
      { when: "Today", text: "Do not remove scorched leaves unless fully dry — they still photosynthesise." },
      { when: "This week", text: "Acclimatise gradually: 30 minutes more light each week." },
      { when: "Ongoing", text: "Use a sheer curtain during peak afternoon sun." }
    ],
    prevention: ["Acclimatise plants slowly", "Avoid direct afternoon sun in summer", "Watch heat build-up behind glass"],
    seeVet: false
  },
  {
    id: "nutrient-deficiency", name: "Nutrient deficiency", category: "Nutrient", severity: 2,
    summary: "Pale or yellowing leaves with green veins usually mean nitrogen, iron or magnesium is running low.",
    symptoms: { "yellow-lower": 4, pale: 4, "no-growth": 2, "brown-tips": 1 },
    context: {},
    causes: ["No feeding during active growth", "Exhausted potting soil", "Wrong soil pH locking up iron", "Overwatering leaching nutrients"],
    steps: [
      { when: "Today", text: "Check soil moisture first — overwatering mimics deficiency." },
      { when: "Today", text: "Feed with a balanced liquid fertiliser at half strength." },
      { when: "This week", text: "For yellow leaves with green veins, use a chelated iron feed." },
      { when: "Ongoing", text: "Feed every 2–4 weeks during spring and summer; stop in winter." }
    ],
    prevention: ["Feed during active growth", "Refresh potting mix every 2 years", "Check pH for acid-loving plants"],
    seeVet: false
  },
  {
    id: "low-light", name: "Light starvation (etiolation)", category: "Environmental", severity: 2,
    summary: "Long, pale, stretched stems and stalled growth: the plant is reaching for light it cannot find.",
    symptoms: { leggy: 5, pale: 3, "no-growth": 3, "leaf-drop": 1 },
    context: { dark: 3 },
    causes: ["A spot too far from the window", "Deep shade", "Light blocked by curtains or furniture"],
    steps: [
      { when: "Today", text: "Move the plant closer to a window — 1–2 metres makes a big difference." },
      { when: "Today", text: "Clean the window and prune the leggiest stems to encourage compact growth." },
      { when: "This week", text: "If natural light is limited, add a full-spectrum LED grow light for 10–12 hours a day." },
      { when: "Ongoing", text: "Rotate the pot a quarter turn each week for even growth." }
    ],
    prevention: ["Match plant to light level", "Rotate pots weekly", "Use a grow light in dark rooms"],
    seeVet: false
  },
  {
    id: "root-bound", name: "Root-bound plant", category: "Roots", severity: 2,
    summary: "Roots have filled the pot, circling tightly. Water runs straight through and growth slows or stalls.",
    symptoms: { "no-growth": 4, wilting: 2, "yellow-lower": 2, "dry-soil": 2, "leaf-drop": 1 },
    context: { rootbound: 3 },
    causes: ["Pot too small for the root mass", "Years without repotting", "Fast-growing species"],
    steps: [
      { when: "Today", text: "Check drainage holes for circling roots and slide the plant out to inspect." },
      { when: "This week", text: "Repot into a pot 2–4 cm wider, teasing roots loose first." },
      { when: "This week", text: "Water thoroughly after repotting and keep out of direct sun for a week." },
      { when: "Ongoing", text: "Check root space every spring; not every plant needs a bigger pot." }
    ],
    prevention: ["Inspect roots each spring", "Up-pot by one size only", "Refresh soil every 2 years"],
    seeVet: false
  },
  {
    id: "cold-damage", name: "Cold damage", category: "Environmental", severity: 2,
    summary: "Blackened, translucent patches after exposure to cold drafts, frost or a cold windowsill.",
    symptoms: { "leaf-drop": 3, "brown-tips": 2, curling: 3, "black-stems": 2, wilting: 1 },
    context: { cold: 3 },
    causes: ["Cold drafts from doors or windows", "Frost exposure", "Plant touching cold glass"],
    steps: [
      { when: "Today", text: "Move the plant away from the cold source and let it warm slowly — not near a radiator." },
      { when: "Today", text: "Remove only fully blackened, mushy tissue; leave borderline leaves to recover." },
      { when: "This week", text: "Reduce watering while growth is paused." },
      { when: "Ongoing", text: "Keep tropical plants above 12°C and away from draughts." }
    ],
    prevention: ["Keep plants off cold windowsills", "Seal draughts", "Bring tender plants inside before frost"],
    seeVet: false
  },
  {
    id: "thrips", name: "Thrips", category: "Pest", severity: 3,
    summary: "Slender insects that scrape leaf surfaces, leaving silvery streaks and tiny black droppings.",
    symptoms: { silver: 5, "brown-spots": 2, "leaf-drop": 2, "no-growth": 1, curling: 1 },
    context: {},
    causes: ["New plants or cut flowers brought indoors", "Warm, dry air", "Crowded foliage"],
    steps: [
      { when: "Today", text: "Shake the plant over white paper to confirm — thrips are tiny, thin and fast." },
      { when: "Today", text: "Remove affected leaves and apply insecticidal soap or spinosad to all surfaces." },
      { when: "This week", text: "Repeat every 3–5 days for 3 weeks; use blue sticky traps to monitor." },
      { when: "Ongoing", text: "Quarantine new plants and cut flowers for 2 weeks." }
    ],
    prevention: ["Quarantine new plants", "Inspect flowers before bringing inside", "Keep airflow moving"],
    seeVet: false
  }
];

const SEV = { 1: "Mild", 2: "Moderate", 3: "Significant", 4: "Severe" };

export function diagnose(symptoms = [], context = {}) {
  if (!symptoms.length) return null;
  const ranked = CONDITIONS.map((c) => {
    let score = 0;
    symptoms.forEach((id) => { score += c.symptoms[id] || 0; });
    Object.entries(context).forEach(([k, v]) => {
      if (c.context[k]) score += c.context[k] * 1.5;
    });
    return { condition: c, score };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);

  const top = ranked.slice(0, 3).map((r, i) => ({
    ...r.condition,
    match: Math.min(96, Math.round(58 + r.score * 3.2 - i * 9)),
    level: SEV[r.condition.severity]
  }));
  return top.length ? top : null;
}
