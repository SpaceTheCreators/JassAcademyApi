import "dotenv/config";
import { sequelize } from "../configs/sql.js";
import {
  Users,
  Roles,
  UserRoles,
  Teachers,
  Students,
  Instruments,
  Rooms,
  StudentTeacherAssignments,
  StudentProgress,
  ProgressOwnershipHistory,
  ProgressNotes,
  Classes,
  ClassChanges,
  ClassNotes,
  RecurrenceRules,
  RecurrenceInstances,
  Tasks,
  TaskComments,
  Conversations,
  Messages,
  MessageReceipts
} from "../src/models/index.js";
import { encrypt } from "../src/utils/utils.js";

const ensureUser = async ({ email, first_name, last_name, password, phone = null }) => {
  const [user, created] = await Users.findOrCreate({
    where: { email },
    defaults: {
      email,
      phone,
      password_hash: await encrypt(password),
      first_name,
      last_name,
      is_active: true,
      is_locked: false
    }
  });

  if (!created) {
    await user.update({ first_name, last_name, phone, is_active: true, is_locked: false });
  }

  return user;
};

const ensureRole = async (name) => {
  const [role] = await Roles.findOrCreate({ where: { name }, defaults: { name } });
  return role;
};

const ensureUserRole = async (userId, roleId) => {
  await UserRoles.findOrCreate({
    where: { user_id: userId, role_id: roleId },
    defaults: { user_id: userId, role_id: roleId }
  });
};

const main = async () => {
  try {
    await sequelize.authenticate();

    const adminRole = await ensureRole("admin");
    const teacherRole = await ensureRole("teacher");
    const studentRole = await ensureRole("student");

    const admin = await ensureUser({
      email: "admin@jassacademy.com",
      first_name: "Admin",
      last_name: "Jass",
      password: "Admin123*"
    });
    await ensureUserRole(admin.id, adminRole.id);

    const teacherSeeds = [
      { email: "ana.teacher@jassacademy.com", first_name: "Ana", last_name: "Lopez", password: "Pass123*", bio: "Especialista en piano.", specialties: ["piano", "teoria"], timezone: "America/Guatemala" },
      { email: "carlos.teacher@jassacademy.com", first_name: "Carlos", last_name: "Mendez", password: "Pass123*", bio: "Especialista en guitarra.", specialties: ["guitarra", "armonía"], timezone: "America/Guatemala" },
      { email: "sofia.teacher@jassacademy.com", first_name: "Sofia", last_name: "Ramirez", password: "Pass123*", bio: "Especialista en violin.", specialties: ["violin", "lectura"], timezone: "America/Guatemala" }
    ];

    const studentSeeds = [
      { email: "diego.student@jassacademy.com", first_name: "Diego", last_name: "Perez", password: "Pass123*", level: "beginner" },
      { email: "maria.student@jassacademy.com", first_name: "Maria", last_name: "Garcia", password: "Pass123*", level: "intermediate" },
      { email: "lucas.student@jassacademy.com", first_name: "Lucas", last_name: "Hernandez", password: "Pass123*", level: "beginner" },
      { email: "valeria.student@jassacademy.com", first_name: "Valeria", last_name: "Diaz", password: "Pass123*", level: "advanced" },
      { email: "nicolas.student@jassacademy.com", first_name: "Nicolas", last_name: "Castillo", password: "Pass123*", level: "intermediate" },
      { email: "camila.student@jassacademy.com", first_name: "Camila", last_name: "Ruiz", password: "Pass123*", level: "beginner" }
    ];

    const teachers = [];
    for (const item of teacherSeeds) {
      const user = await ensureUser(item);
      await ensureUserRole(user.id, teacherRole.id);

      const [teacher] = await Teachers.findOrCreate({
        where: { user_id: user.id },
        defaults: {
          user_id: user.id,
          bio: item.bio,
          specialties: item.specialties,
          timezone: item.timezone,
          active: true
        }
      });

      teachers.push({ user, teacher });
    }

    const students = [];
    for (const item of studentSeeds) {
      const user = await ensureUser(item);
      await ensureUserRole(user.id, studentRole.id);

      const [student] = await Students.findOrCreate({
        where: { user_id: user.id },
        defaults: {
          user_id: user.id,
          level: item.level,
          active: true
        }
      });

      students.push({ user, student });
    }

    const instrumentNames = ["Piano", "Guitarra", "Violin", "Bateria", "Canto"];
    const instruments = [];
    for (const name of instrumentNames) {
      const [instrument] = await Instruments.findOrCreate({
        where: { name },
        defaults: { name, active: true }
      });
      instruments.push(instrument);
    }

    const roomNames = [
      { name: "Salon A", capacity: 8 },
      { name: "Salon B", capacity: 6 },
      { name: "Salon C", capacity: 10 }
    ];

    const rooms = [];
    for (const roomSeed of roomNames) {
      const [room] = await Rooms.findOrCreate({
        where: { name: roomSeed.name },
        defaults: { name: roomSeed.name, capacity: roomSeed.capacity, active: true }
      });
      rooms.push(room);
    }

    const assignments = [];
    for (let i = 0; i < students.length; i += 1) {
      const teacher = teachers[i % teachers.length].teacher;
      const student = students[i].student;
      const instrument = instruments[i % instruments.length];

      const [assignment] = await StudentTeacherAssignments.findOrCreate({
        where: {
          student_id: student.id,
          teacher_id: teacher.id,
          instrument_id: instrument.id,
          status: "active"
        },
        defaults: {
          student_id: student.id,
          teacher_id: teacher.id,
          instrument_id: instrument.id,
          status: "active",
          start_date: new Date().toISOString().slice(0, 10)
        }
      });

      assignments.push({ assignment, teacher, student, instrument });
    }

    const progressList = [];
    for (const item of assignments) {
      const [progress] = await StudentProgress.findOrCreate({
        where: {
          student_id: item.student.id,
          instrument_id: item.instrument.id
        },
        defaults: {
          student_id: item.student.id,
          instrument_id: item.instrument.id,
          current_stage: "Etapa 1",
          meta: { score: 0, goals: ["Tecnica basica", "Ritmo"] }
        }
      });

      progressList.push({ progress, teacher: item.teacher });
    }

    for (const item of progressList) {
      await ProgressOwnershipHistory.findOrCreate({
        where: {
          progress_id: item.progress.id,
          teacher_id: item.teacher.id,
          end_at: null
        },
        defaults: {
          progress_id: item.progress.id,
          teacher_id: item.teacher.id,
          start_at: new Date(),
          end_at: null
        }
      });

      const existingNote = await ProgressNotes.findOne({
        where: {
          progress_id: item.progress.id,
          author_user_id: admin.id,
          content: "Buen avance inicial, mantener practica diaria."
        }
      });

      if (!existingNote) {
        await ProgressNotes.create({
          progress_id: item.progress.id,
          author_user_id: admin.id,
          visibility: "teacher_only",
          content: "Buen avance inicial, mantener practica diaria."
        });
      }
    }

    const now = new Date();
    const classes = [];

    for (let i = 0; i < assignments.length; i += 1) {
      const item = assignments[i];
      const room = rooms[i % rooms.length];
      const startAt = new Date(now.getTime() + (i + 1) * 24 * 60 * 60 * 1000);
      startAt.setHours(16 + (i % 3), 0, 0, 0);
      const endAt = new Date(startAt.getTime() + 60 * 60 * 1000);

      const [klass] = await Classes.findOrCreate({
        where: {
          student_id: item.student.id,
          teacher_id: item.teacher.id,
          instrument_id: item.instrument.id,
          start_at: startAt
        },
        defaults: {
          student_id: item.student.id,
          teacher_id: item.teacher.id,
          instrument_id: item.instrument.id,
          room_id: room.id,
          start_at: startAt,
          end_at: endAt,
          timezone: "America/Guatemala",
          modality: "in_person",
          title: `Clase de ${item.instrument.name}`,
          description: "Sesion practica semanal",
          status: i % 5 === 0 ? "completed" : "scheduled",
          created_by: admin.id,
          meta: { seeded: true }
        }
      });

      classes.push({ klass, assignment: item });
    }

    for (const item of classes.slice(0, 2)) {
      const existsChange = await ClassChanges.findOne({
        where: {
          class_id: item.klass.id,
          change_type: "reschedule",
          reason: "Ajuste de horario por evento academico"
        }
      });

      if (!existsChange) {
        await ClassChanges.create({
          class_id: item.klass.id,
          change_type: "reschedule",
          old_start_at: item.klass.start_at,
          new_start_at: new Date(new Date(item.klass.start_at).getTime() + 30 * 60 * 1000),
          reason: "Ajuste de horario por evento academico",
          created_by: admin.id
        });
      }

      const existsNote = await ClassNotes.findOne({
        where: {
          class_id: item.klass.id,
          author_user_id: admin.id,
          content: "Repasar escalas mayores para la siguiente clase."
        }
      });

      if (!existsNote) {
        await ClassNotes.create({
          class_id: item.klass.id,
          author_user_id: admin.id,
          visibility: "teacher_only",
          content: "Repasar escalas mayores para la siguiente clase."
        });
      }
    }

    for (const item of classes.slice(0, 3)) {
      const [rule] = await RecurrenceRules.findOrCreate({
        where: {
          teacher_id: item.assignment.teacher.id,
          student_id: item.assignment.student.id,
          instrument_id: item.assignment.instrument.id,
          dtstart: item.klass.start_at
        },
        defaults: {
          teacher_id: item.assignment.teacher.id,
          student_id: item.assignment.student.id,
          instrument_id: item.assignment.instrument.id,
          room_id: item.klass.room_id,
          rrule_text: "FREQ=WEEKLY;COUNT=8",
          dtstart: item.klass.start_at,
          timezone: "America/Guatemala",
          modality: "in_person",
          created_by: admin.id
        }
      });

      await RecurrenceInstances.findOrCreate({
        where: {
          recurrence_rule_id: rule.id,
          occurrence_date: new Date(item.klass.start_at).toISOString().slice(0, 10)
        },
        defaults: {
          recurrence_rule_id: rule.id,
          class_id: item.klass.id,
          occurrence_date: new Date(item.klass.start_at).toISOString().slice(0, 10)
        }
      });
    }

    for (const item of classes.slice(0, 5)) {
      const [task] = await Tasks.findOrCreate({
        where: {
          student_id: item.assignment.student.id,
          teacher_id: item.assignment.teacher.id,
          class_id: item.klass.id,
          title: "Practicar ejercicio semanal"
        },
        defaults: {
          student_id: item.assignment.student.id,
          teacher_id: item.assignment.teacher.id,
          instrument_id: item.assignment.instrument.id,
          class_id: item.klass.id,
          title: "Practicar ejercicio semanal",
          description: "Practicar 20 minutos diarios con metronomo.",
          due_at: new Date(new Date(item.klass.start_at).getTime() + 5 * 24 * 60 * 60 * 1000),
          status: "open",
          created_by: admin.id,
          meta: { seeded: true }
        }
      });

      const existsComment = await TaskComments.findOne({
        where: {
          task_id: task.id,
          author_user_id: admin.id,
          content: "Sube video corto para revisar postura."
        }
      });

      if (!existsComment) {
        await TaskComments.create({
          task_id: task.id,
          author_user_id: admin.id,
          content: "Sube video corto para revisar postura."
        });
      }
    }

    const conversations = [];
    for (const item of assignments) {
      const [conversation] = await Conversations.findOrCreate({
        where: {
          type: "teacher_student",
          teacher_id: item.teacher.id,
          student_id: item.student.id
        },
        defaults: {
          type: "teacher_student",
          teacher_id: item.teacher.id,
          student_id: item.student.id
        }
      });

      conversations.push({
        conversation,
        teacherUserId: teachers.find((x) => x.teacher.id === item.teacher.id).user.id,
        studentUserId: students.find((x) => x.student.id === item.student.id).user.id
      });
    }

    for (const item of classes.slice(0, 3)) {
      const [conversation] = await Conversations.findOrCreate({
        where: { type: "class", class_id: item.klass.id },
        defaults: {
          type: "class",
          class_id: item.klass.id,
          teacher_id: item.assignment.teacher.id,
          student_id: item.assignment.student.id
        }
      });

      conversations.push({
        conversation,
        teacherUserId: teachers.find((x) => x.teacher.id === item.assignment.teacher.id).user.id,
        studentUserId: students.find((x) => x.student.id === item.assignment.student.id).user.id
      });
    }

    for (const item of conversations) {
      const existingCount = await Messages.count({ where: { conversation_id: item.conversation.id } });
      if (existingCount >= 3) continue;

      const firstMessage = await Messages.create({
        conversation_id: item.conversation.id,
        sender_user_id: item.teacherUserId,
        body: "Hola, esta semana trabajaremos tecnica y ritmo.",
        meta: { seeded: true }
      });

      const secondMessage = await Messages.create({
        conversation_id: item.conversation.id,
        sender_user_id: item.studentUserId,
        body: "Perfecto profe, estare practicando todos los dias.",
        meta: { seeded: true }
      });

      const thirdMessage = await Messages.create({
        conversation_id: item.conversation.id,
        sender_user_id: item.teacherUserId,
        body: "Excelente, nos vemos en la proxima clase.",
        meta: { seeded: true }
      });

      await MessageReceipts.findOrCreate({
        where: { message_id: firstMessage.id, user_id: item.studentUserId },
        defaults: { message_id: firstMessage.id, user_id: item.studentUserId, read_at: new Date() }
      });

      await MessageReceipts.findOrCreate({
        where: { message_id: secondMessage.id, user_id: item.teacherUserId },
        defaults: { message_id: secondMessage.id, user_id: item.teacherUserId, read_at: new Date() }
      });

      await MessageReceipts.findOrCreate({
        where: { message_id: thirdMessage.id, user_id: item.studentUserId },
        defaults: { message_id: thirdMessage.id, user_id: item.studentUserId, read_at: new Date() }
      });
    }

    console.log("Seed ficticio completado correctamente.");
    console.log("Usuarios de prueba:");
    console.log("- admin@jassacademy.com / Admin123*");
    console.log("- ana.teacher@jassacademy.com / Pass123*");
    console.log("- diego.student@jassacademy.com / Pass123*");
  } catch (error) {
    console.error("Error ejecutando seed ficticio:", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

main();
