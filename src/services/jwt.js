"use strict";

import jwt from "jsonwebtoken";

const createToken = async (user) => {
  const payload = {
    sub: user.id,
    email: user.email,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60 * 120
  };

  return jwt.sign(payload, process.env.JWT_SECRET || "secret");
};

export default createToken;