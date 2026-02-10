"use strict";

import bcrypt from "bcrypt";

const validateData = (data) => {
  const invalid = Object.entries(data).find(([, value]) => value === undefined || value === null || value === "");
  if (invalid) {
    return { message: `El campo ${invalid[0]} es requerido` };
  }
  return null;
};

const encrypt = async (password) => bcrypt.hash(password, 10);

const checkPassword = async (password, hash) => bcrypt.compare(password, hash);

export { validateData, encrypt, checkPassword };