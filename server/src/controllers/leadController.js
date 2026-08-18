import Config from "../models/Config.js";
import Lead from "../models/Lead.js";
import { calculateEstimate } from "../services/calculation.js";

export async function createLead(req, res) {
  try {
    const { configVersion, answers, contact } = req.body || {};
    if (!configVersion || !answers || !contact) {
      return res.status(400).json({ message: "Configuration version, answers, and contact details are required." });
    }

    // Pin calculation to the exact config version the visitor loaded.
    // This prevents an owner edit from changing a homeowner's result mid-flow.
    const config = await Config.findOne({ config_version: configVersion }).lean();
    if (!config) return res.status(409).json({ message: "That estimator version is no longer available. Please refresh and try again." });

    const email = String(contact.email || "").trim();
    const name = String(contact.name || "").trim();
    const phone = String(contact.phone || "").trim();

    if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please provide a valid name, phone, and email." });
    }

    const estimate = calculateEstimate(config, answers);
    const lead = await Lead.create({
      captured_at: new Date(),
      config_version: config.config_version,
      name,
      phone,
      email,
      answers,
      estimate_low: estimate.estimate_low,
      estimate_high: estimate.estimate_high
    });

    res.status(201).json({
      id: lead._id,
      name,
      estimate_low: estimate.estimate_low,
      estimate_high: estimate.estimate_high,
      config_version: config.config_version
    });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not calculate estimate." });
  }
}

export async function listLeads(req, res) {
  const leads = await Lead.find().sort({ captured_at: -1 }).lean();
  res.json({ leads });
}
