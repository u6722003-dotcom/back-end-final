import jwt from "jsonwebtoken";

// Verify JWT token from request header
export function verifyToken(req) {
  const authHeader = req.headers.get("authorization");

  if (!authHeader) {
    return null;
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (err) {
    return null;
  }
}

// Require authentication
export function requireAuth(req) {
  const user = verifyToken(req);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

// Require ADMIN role
export function requireAdmin(req) {
  const user = requireAuth(req);

  if (user.role !== "ADMIN") {
    throw new Error("Forbidden: Admin only");
  }

  return user;
}