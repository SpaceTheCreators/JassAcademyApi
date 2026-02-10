"use strict";

import { Users } from "../models/index.js";
import { encrypt, checkPassword, validateData } from "../utils/utils.js";
import createToken from "../services/jwt.js";

const register = async (req, res) => {
  try {
    const data = req.body;
    const required = {
      password: data.password,
      email_or_phone: data.email || data.phone
    };

    const validation = validateData(required);
    if (validation) return res.status(409).send(validation);

    const exists = await Users.findOne({
      where: data.email ? { email: data.email } : { phone: data.phone }
    });

    if (exists) return res.status(409).send({ message: "Credenciales ya registradas" });

    const user = await Users.create({
      email: data.email || null,
      phone: data.phone || null,
      password_hash: await encrypt(data.password),
      first_name: data.first_name || null,
      last_name: data.last_name || null,
      avatar_url: data.avatar_url || null,
      is_active: true,
      is_locked: false
    });

    return res.status(201).send({ message: "Usuario creado", user });
  } catch (error) {
    return res.status(500).send({ message: "Error creando usuario", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const validation = validateData({ password, email_or_phone: email || phone });
    if (validation) return res.status(400).send(validation);

    const user = await Users.findOne({
      where: email ? { email, is_active: true } : { phone, is_active: true }
    });

    if (!user) return res.status(404).send({ message: "Usuario no encontrado" });
    if (user.is_locked) return res.status(423).send({ message: "Usuario bloqueado" });

    const validPassword = await checkPassword(password, user.password_hash);
    if (!validPassword) return res.status(401).send({ message: "Credenciales invalidas" });

    await user.update({ last_login_at: new Date() });

    const token = await createToken(user);
    return res.status(200).send({ message: "Login exitoso", token, user });
  } catch (error) {
    return res.status(500).send({ message: "Error iniciando sesion", error: error.message });
  }
};

const list = async (_req, res) => {
  try {
    const users = await Users.findAll({ attributes: { exclude: ["password_hash"] } });
    return res.status(200).send({ users });
  } catch (error) {
    return res.status(500).send({ message: "Error obteniendo usuarios", error: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const user = await Users.findByPk(req.params.id, { attributes: { exclude: ["password_hash"] } });
    if (!user) return res.status(404).send({ message: "Usuario no encontrado" });
    return res.status(200).send({ user });
  } catch (error) {
    return res.status(500).send({ message: "Error obteniendo usuario", error: error.message });
  }
};

const update = async (req, res) => {
  try {
    const user = await Users.findByPk(req.params.id);
    if (!user) return res.status(404).send({ message: "Usuario no encontrado" });

    const data = { ...req.body };
    delete data.password_hash;

    if (data.password) {
      data.password_hash = await encrypt(data.password);
      delete data.password;
    }

    await user.update(data);
    const safeUser = await Users.findByPk(req.params.id, { attributes: { exclude: ["password_hash"] } });
    return res.status(200).send({ message: "Usuario actualizado", user: safeUser });
  } catch (error) {
    return res.status(400).send({ message: "Error actualizando usuario", error: error.message });
  }
};

const remove = async (req, res) => {
  try {
    const user = await Users.findByPk(req.params.id);
    if (!user) return res.status(404).send({ message: "Usuario no encontrado" });
    await user.destroy();
    return res.status(200).send({ message: "Usuario eliminado" });
  } catch (error) {
    return res.status(500).send({ message: "Error eliminando usuario", error: error.message });
  }
};

export const UsersController = { register, login, list, getById, update, remove };