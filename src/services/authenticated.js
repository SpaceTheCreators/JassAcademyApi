"use strict";

import jwt from "jsonwebtoken";

const ensureAuth = (req, res, next) => {
  if (!req.headers.authorization) {
    return res.status(403).send({ message: 'Does not contain "Authorization" header' });
  }

  try {
    const [bearer, token] = req.headers.authorization.split(" ");
    if (!bearer || bearer.toLowerCase() !== "bearer" || !token) {
      return res.status(403).send({ message: "Invalid Authorization header format" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET || "secret");

    if (Math.floor(Date.now() / 1000) >= payload.exp) {
      return res.status(401).send({ message: "Expired token" });
    }

    req.user = payload;
    return next();
  } catch (error) {
    return res.status(400).send({ message: "Invalid token", error: error.message });
  }
};

export const authServices = { ensureAuth };