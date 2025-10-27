const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log("okok = ", authHeader);

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  let token = authHeader.split(" ")[1];
  
  // Remove quotes if they exist
  if (token.startsWith('"') && token.endsWith('"')) {
    token = token.slice(1, -1);
  }
  
  console.log("token = ", token);

  try {
    const decoded = jwt.verify(token, process.env.TOKEN);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    console.log("deco", decoded);
    
    next();
  } catch (err) {
    console.error("Token verification error:", err);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

module.exports = authMiddleware;