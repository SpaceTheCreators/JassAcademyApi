import "dotenv/config";

const API_BASE_URL = process.env.API_BASE_URL || `http://127.0.0.1:${process.env.PORT || 3418}/api`;

const request = async (method, path, { token, body } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  let data = null;
  const text = await response.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  return { ok: response.ok, status: response.status, data };
};

const getCollection = async (path, key) => {
  const res = await request("GET", path);
  if (!res.ok) throw new Error(`GET ${path} failed (${res.status})`);
  return res.data?.[key] || [];
};

const ensureByName = async ({ path, key, nameField = "name", nameValue, createBody }) => {
  const list = await getCollection(path, key);
  const found = list.find((x) => x[nameField] === nameValue);
  if (found) return found;

  const create = await request("POST", path, { body: createBody });
  if (!create.ok) {
    const refreshed = await getCollection(path, key);
    const retryFound = refreshed.find((x) => x[nameField] === nameValue);
    if (retryFound) return retryFound;
    throw new Error(`POST ${path} failed (${create.status})`);
  }

  return create.data?.item || create.data?.[key?.slice(0, -1)] || create.data;
};

const ensureUser = async ({ email, password, first_name, last_name, phone }) => {
  const register = await request("POST", "/users/register", {
    body: { email, password, first_name, last_name, phone }
  });

  if (!(register.ok || register.status === 409)) {
    throw new Error(`register ${email} failed (${register.status})`);
  }

  const users = await getCollection("/users", "users");
  const user = users.find((x) => x.email === email);
  if (!user) throw new Error(`user ${email} not found after register`);

  return user;
};

const ensureRole = async (name) => {
  const roles = await getCollection("/roles", "items");
  const found = roles.find((r) => r.name === name);
  if (found) return found;

  const create = await request("POST", "/roles", { body: { name } });
  if (!create.ok) {
    const retry = await getCollection("/roles", "items");
    const retryFound = retry.find((r) => r.name === name);
    if (retryFound) return retryFound;
    throw new Error(`role ${name} create failed (${create.status})`);
  }

  return create.data.item;
};

const ensureUserRole = async (userId, roleId) => {
  const current = await getCollection("/user-roles", "items");
  const found = current.find((x) => x.user_id === userId && x.role_id === roleId);
  if (found) return found;

  const create = await request("POST", "/user-roles", { body: { user_id: userId, role_id: roleId } });
  if (!create.ok && create.status !== 400) {
    throw new Error(`user-role create failed (${create.status})`);
  }

  const refreshed = await getCollection("/user-roles", "items");
  return refreshed.find((x) => x.user_id === userId && x.role_id === roleId) || null;
};

const ensureTeacher = async ({ user_id, bio, specialties, timezone }) => {
  const list = await getCollection("/teachers", "items");
  const found = list.find((x) => x.user_id === user_id);
  if (found) return found;

  const create = await request("POST", "/teachers", {
    body: { user_id, bio, specialties, timezone, active: true }
  });
  if (!create.ok) throw new Error(`teacher create failed (${create.status})`);
  return create.data.item;
};

const ensureStudent = async ({ user_id, level }) => {
  const list = await getCollection("/students", "items");
  const found = list.find((x) => x.user_id === user_id);
  if (found) return found;

  const create = await request("POST", "/students", {
    body: { user_id, level, active: true }
  });
  if (!create.ok) throw new Error(`student create failed (${create.status})`);
  return create.data.item;
};

const ensureAssignment = async ({ student_id, teacher_id, instrument_id }) => {
  const list = await getCollection("/student-teacher-assignments", "items");
  const found = list.find(
    (x) => x.student_id === student_id && x.teacher_id === teacher_id && x.instrument_id === instrument_id && x.status === "active"
  );
  if (found) return found;

  const create = await request("POST", "/student-teacher-assignments", {
    body: { student_id, teacher_id, instrument_id, status: "active" }
  });
  if (!create.ok) throw new Error(`assignment create failed (${create.status})`);
  return create.data.item;
};

const ensureClass = async ({ student_id, teacher_id, instrument_id, room_id, created_by, title, start_at, end_at }) => {
  const list = await getCollection("/classes", "items");
  const found = list.find(
    (x) => x.student_id === student_id && x.teacher_id === teacher_id && x.instrument_id === instrument_id && x.start_at === start_at
  );
  if (found) return found;

  const create = await request("POST", "/classes", {
    body: {
      student_id,
      teacher_id,
      instrument_id,
      room_id,
      start_at,
      end_at,
      timezone: "America/Guatemala",
      modality: "in_person",
      title,
      description: "Clase creada por seed API",
      status: "scheduled",
      created_by
    }
  });

  if (!create.ok) throw new Error(`class create failed (${create.status})`);
  return create.data.item;
};

const ensureTask = async ({ student_id, teacher_id, instrument_id, class_id, created_by, title }) => {
  const list = await getCollection("/tasks", "items");
  const found = list.find((x) => x.class_id === class_id && x.title === title);
  if (found) return found;

  const create = await request("POST", "/tasks", {
    body: {
      student_id,
      teacher_id,
      instrument_id,
      class_id,
      title,
      description: "Practicar 20 minutos diarios",
      status: "open",
      created_by
    }
  });

  if (!create.ok) throw new Error(`task create failed (${create.status})`);
  return create.data.item;
};

const login = async ({ email, password }) => {
  const res = await request("POST", "/users/login", { body: { email, password } });
  if (!res.ok) throw new Error(`login failed for ${email} (${res.status})`);
  return res.data;
};

const ensureConversation = async ({ token, teacher_user_id, student_user_id }) => {
  const res = await request("POST", "/conversations/teacher-student", {
    token,
    body: { teacher_user_id, student_user_id }
  });

  if (!res.ok) throw new Error(`conversation create failed (${res.status})`);
  return res.data.conversation;
};

const sendMessage = async ({ token, conversation_id, body }) => {
  const res = await request("POST", "/messages", { token, body: { conversation_id, body } });
  if (!res.ok) throw new Error(`send message failed (${res.status})`);
  return res.data.data;
};

const main = async () => {
  const health = await request("GET", "/health");
  if (!health.ok) {
    throw new Error(`API not reachable at ${API_BASE_URL}`);
  }

  const admin = await ensureUser({
    email: "admin@jassacademy.com",
    password: "Admin123*",
    first_name: "Admin",
    last_name: "Jass"
  });

  const teacherSeeds = [
    { email: "ana.teacher@jassacademy.com", first_name: "Ana", last_name: "Lopez", password: "Pass123*", bio: "Docente de piano", specialties: ["piano"], timezone: "America/Guatemala" },
    { email: "carlos.teacher@jassacademy.com", first_name: "Carlos", last_name: "Mendez", password: "Pass123*", bio: "Docente de guitarra", specialties: ["guitarra"], timezone: "America/Guatemala" },
    { email: "sofia.teacher@jassacademy.com", first_name: "Sofia", last_name: "Ramirez", password: "Pass123*", bio: "Docente de violin", specialties: ["violin"], timezone: "America/Guatemala" }
  ];

  const studentSeeds = [
    { email: "diego.student@jassacademy.com", first_name: "Diego", last_name: "Perez", password: "Pass123*", level: "beginner" },
    { email: "maria.student@jassacademy.com", first_name: "Maria", last_name: "Garcia", password: "Pass123*", level: "intermediate" }
  ];

  const adminRole = await ensureRole("admin");
  const teacherRole = await ensureRole("teacher");
  const studentRole = await ensureRole("student");

  await ensureUserRole(admin.id, adminRole.id);

  const teachers = [];
  for (const seed of teacherSeeds) {
    const user = await ensureUser(seed);
    await ensureUserRole(user.id, teacherRole.id);
    const teacher = await ensureTeacher({
      user_id: user.id,
      bio: seed.bio,
      specialties: seed.specialties,
      timezone: seed.timezone
    });
    teachers.push({ user, teacher, password: seed.password });
  }

  const students = [];
  for (const seed of studentSeeds) {
    const user = await ensureUser(seed);
    await ensureUserRole(user.id, studentRole.id);
    const student = await ensureStudent({ user_id: user.id, level: seed.level });
    students.push({ user, student, password: seed.password });
  }

  const piano = await ensureByName({ path: "/instruments", key: "items", nameValue: "Piano", createBody: { name: "Piano", active: true } });
  const guitarra = await ensureByName({ path: "/instruments", key: "items", nameValue: "Guitarra", createBody: { name: "Guitarra", active: true } });
  const violin = await ensureByName({ path: "/instruments", key: "items", nameValue: "Violin", createBody: { name: "Violin", active: true } });

  const roomA = await ensureByName({ path: "/rooms", key: "items", nameValue: "Salon A", createBody: { name: "Salon A", capacity: 8, active: true } });
  const roomB = await ensureByName({ path: "/rooms", key: "items", nameValue: "Salon B", createBody: { name: "Salon B", capacity: 6, active: true } });

  const diego = students.find((x) => x.user.email === "diego.student@jassacademy.com");
  const instrumentByIndex = [piano, guitarra, violin];
  const roomByIndex = [roomA, roomB, roomA];

  for (let i = 0; i < teachers.length; i += 1) {
    const teacher = teachers[i];
    const instrument = instrumentByIndex[i % instrumentByIndex.length];
    const room = roomByIndex[i % roomByIndex.length];

    await ensureAssignment({
      student_id: diego.student.id,
      teacher_id: teacher.teacher.id,
      instrument_id: instrument.id
    });

    const startDate = new Date();
    startDate.setDate(startDate.getDate() + i + 1);
    startDate.setHours(15 + i, 0, 0, 0);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

    const klass = await ensureClass({
      student_id: diego.student.id,
      teacher_id: teacher.teacher.id,
      instrument_id: instrument.id,
      room_id: room.id,
      created_by: admin.id,
      title: `Clase de ${instrument.name} #${i + 1}`,
      start_at: startDate.toISOString(),
      end_at: endDate.toISOString()
    });

    await ensureTask({
      student_id: diego.student.id,
      teacher_id: teacher.teacher.id,
      instrument_id: instrument.id,
      class_id: klass.id,
      created_by: admin.id,
      title: `Tarea ${instrument.name} #${i + 1}`
    });
  }

  const diegoLogin = await login({ email: diego.user.email, password: diego.password });

  for (const teacher of teachers) {
    const conversation = await ensureConversation({
      token: diegoLogin.token,
      teacher_user_id: teacher.user.id,
      student_user_id: diego.user.id
    });

    await sendMessage({
      token: diegoLogin.token,
      conversation_id: conversation.id,
      body: `Hola profe ${teacher.user.first_name}, soy Diego. Este mensaje fue creado por seed API.`
    });

    const teacherLogin = await login({ email: teacher.user.email, password: teacher.password });
    await sendMessage({
      token: teacherLogin.token,
      conversation_id: conversation.id,
      body: `Hola Diego, recibido. Confirmamos clase de esta semana.`
    });
  }

  console.log("Seed por endpoints completado.");
  console.log(`API: ${API_BASE_URL}`);
  console.log("Usuario prueba: diego.student@jassacademy.com / Pass123*");
};

main().catch((error) => {
  console.error("Error en seed por endpoints:", error.message);
  process.exit(1);
});
