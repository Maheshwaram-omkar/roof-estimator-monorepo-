import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./db.js";
import Config from "../models/Config.js";
import User from "../models/User.js";
import Lead from "../models/Lead.js";

const config = {
  config_version: 3,
  business: { name: "Northline Roofing & Exteriors", region: "Columbus, OH", currency: "USD" },
  contactFields: [
    { key: "name", label: "Your name", type: "text", required: true },
    { key: "phone", label: "Phone number", type: "tel", required: true },
    { key: "email", label: "Email address", type: "email", required: true }
  ],
  questions: [
    { key: "roof_area", label: "Roughly how big is your roof?", type: "number", unit: "sq ft", required: true, min: 300, max: 12000, active: true },
    { key: "material", label: "What material do you want?", type: "select", required: true, active: true, options: [
      { value: "asphalt_3tab", label: "Asphalt shingle - 3-tab", rate_per_sqft: 4.25 },
      { value: "asphalt_arch", label: "Asphalt shingle - architectural", rate_per_sqft: 5.90 },
      { value: "metal_standing", label: "Standing seam metal", rate_per_sqft: 12.40 },
      { value: "cedar_shake", label: "Cedar shake", rate_per_sqft: 11.10 }
    ]},
    { key: "pitch", label: "How steep is the roof?", type: "select", required: true, active: true, options: [
      { value: "low", label: "Low - you could walk on it", multiplier: 1.0 },
      { value: "medium", label: "Medium", multiplier: 1.12 },
      { value: "steep", label: "Steep - not walkable", multiplier: 1.30 }
    ]},
    { key: "layers", label: "How many layers of old roofing are on there now?", type: "select", required: true, active: true, options: [
      { value: "0", label: "None - new build", tear_off_per_sqft: 0 },
      { value: "1", label: "One layer", tear_off_per_sqft: 1.15 },
      { value: "2", label: "Two or more layers", tear_off_per_sqft: 2.05 }
    ]},
    { key: "stories", label: "How many stories is the house?", type: "select", required: true, active: true, options: [
      { value: "1", label: "Single storey", multiplier: 1.0 },
      { value: "2", label: "Two storeys", multiplier: 1.08 },
      { value: "3", label: "Three or more", multiplier: 1.18 }
    ]}
  ],
  modifiers: { waste_factor: 0.10, permit_flat_fee: 350, range_spread_pct: 12 }
};

const historicalLeads = [
  { id: "ld_1041", captured_at: "2026-06-02T14:20:11Z", config_version: 3, name: "Ana Ruiz", phone: "+1-614-555-0148", email: "aruiz@example.com", answers: { roof_area: 2100, material: "asphalt_arch", pitch: "medium", layers: "1", stories: "2" }, estimate_low: 21480, estimate_high: 27260 },
  { id: "ld_0917", captured_at: "2026-03-18T09:02:44Z", config_version: 1, name: "Bill Tanner", phone: "+1-614-555-0192", email: "btanner@example.com", answers: { roof_area: 1450, material: "slate_natural", pitch: "steep", chimney_count: 2, gutter_replace: "yes" }, estimate_low: 38900, estimate_high: 44100 },
  { id: "ld_1102", captured_at: "2026-07-11T18:47:03Z", config_version: 3, name: "Priya Nair", phone: "+1-614-555-0177", email: "pnair@example.com", answers: { roof_area: 900, material: "metal_standing", pitch: "low", layers: "0", stories: "1" }, estimate_low: 12240, estimate_high: 15530 }
];

await connectDB();
await Config.updateOne({ config_version: 3 }, { $setOnInsert: config }, { upsert: true });

const username = process.env.OWNER_USERNAME || "admin";
const password = process.env.OWNER_PASSWORD || "change-this-password";
const passwordHash = await bcrypt.hash(password, 12);
await User.updateOne({ username }, { $set: { username, passwordHash, role: "owner" } }, { upsert: true });

for (const lead of historicalLeads) {
  await Lead.updateOne({ legacyId: lead.id }, {
    $setOnInsert: {
      legacyId: lead.id,
      captured_at: new Date(lead.captured_at),
      config_version: lead.config_version,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      answers: lead.answers,
      estimate_low: lead.estimate_low,
      estimate_high: lead.estimate_high
    }
  }, { upsert: true });
}

console.log(`Seeded configuration v3 and owner ${username}.`);
await import("mongoose").then(({ default: mongoose }) => mongoose.disconnect());
