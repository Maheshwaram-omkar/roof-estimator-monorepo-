import Config from "../models/Config.js";

export async function getCurrentConfig(req, res) {
  const config = await Config.findOne().sort({ config_version: -1 }).lean();
  if (!config) return res.status(404).json({ message: "No estimator configuration found." });
  res.json({ config });
}

function validateConfig(config) {
  if (!config?.questions?.length) throw new Error("At least one question is required.");
  for (const question of config.questions) {
    if (!question.key || !question.label) throw new Error("Every question needs a key and label.");
    if (!["number", "select"].includes(question.type)) throw new Error(`Unsupported field type: ${question.type}`);
    if (question.type === "select" && !question.options?.length) throw new Error(`Question ${question.key} needs options.`);
  }
  const active = config.questions.filter((q) => q.active);
  if (!active.some((q) => q.key === "roof_area")) throw new Error("Roof area must remain active.");
  if (!config.modifiers || config.modifiers.waste_factor < 0 || config.modifiers.range_spread_pct < 0 || config.modifiers.permit_flat_fee < 0) {
    throw new Error("Modifiers cannot be negative.");
  }
}

export async function publishConfig(req, res) {
  const current = await Config.findOne().sort({ config_version: -1 });
  if (!current) return res.status(404).json({ message: "No current configuration exists." });

  try {
    validateConfig(req.body);
    const nextVersion = current.config_version + 1;
    const clean = {
      ...req.body,
      _id: undefined,
      config_version: nextVersion
    };
    const created = await Config.create(clean);
    res.status(201).json({ config: created.toObject() });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not publish configuration." });
  }
}
