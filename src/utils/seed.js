"use strict";

import { Roles, Users } from "../models/index.js";
import { UserRoles } from "../models/index.js";
import { encrypt } from "./utils.js";

const defaultRoles = ["admin", "teacher", "student"];

const seedDefaults = async () => {
  for (const roleName of defaultRoles) {
    await Roles.findOrCreate({ where: { name: roleName }, defaults: { name: roleName } });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) return;

  const [admin] = await Users.findOrCreate({
    where: { email: adminEmail },
    defaults: {
      email: adminEmail,
      password_hash: await encrypt(adminPassword),
      first_name: "Admin",
      last_name: "System",
      is_active: true,
      is_locked: false
    }
  });

  const adminRole = await Roles.findOne({ where: { name: "admin" } });
  if (adminRole) {
    await UserRoles.findOrCreate({
      where: {
        user_id: admin.id,
        role_id: adminRole.id
      },
      defaults: {
        user_id: admin.id,
        role_id: adminRole.id
      }
    });
  }
};

export { seedDefaults };
