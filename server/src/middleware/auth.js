import jwt from "jsonwebtoken";

export function requireOwner(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Owner token is required." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "owner") {
      return res.status(403).json({ message: "Owner access is required." });
    }
    req.owner = payload;
    next();
  } catch {
    return res.status(401).json({ message: "Owner token is invalid or expired." });
  }
}
