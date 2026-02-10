"use strict";

export const buildCrudController = (Model, modelName = "registro") => {
  const list = async (_req, res) => {
    try {
      const items = await Model.findAll();
      return res.status(200).send({ items });
    } catch (error) {
      return res.status(500).send({ message: `Error obteniendo ${modelName}`, error: error.message });
    }
  };

  const getById = async (req, res) => {
    try {
      const item = await Model.findByPk(req.params.id);
      if (!item) return res.status(404).send({ message: `${modelName} no encontrado` });
      return res.status(200).send({ item });
    } catch (error) {
      return res.status(500).send({ message: `Error obteniendo ${modelName}`, error: error.message });
    }
  };

  const create = async (req, res) => {
    try {
      const item = await Model.create(req.body);
      return res.status(201).send({ message: `${modelName} creado`, item });
    } catch (error) {
      return res.status(400).send({ message: `Error creando ${modelName}`, error: error.message });
    }
  };

  const update = async (req, res) => {
    try {
      const item = await Model.findByPk(req.params.id);
      if (!item) return res.status(404).send({ message: `${modelName} no encontrado` });
      await item.update(req.body);
      return res.status(200).send({ message: `${modelName} actualizado`, item });
    } catch (error) {
      return res.status(400).send({ message: `Error actualizando ${modelName}`, error: error.message });
    }
  };

  const remove = async (req, res) => {
    try {
      const item = await Model.findByPk(req.params.id);
      if (!item) return res.status(404).send({ message: `${modelName} no encontrado` });
      await item.destroy();
      return res.status(200).send({ message: `${modelName} eliminado` });
    } catch (error) {
      return res.status(500).send({ message: `Error eliminando ${modelName}`, error: error.message });
    }
  };

  return { list, getById, create, update, remove };
};