"use strict";

import { DataTypes } from "@sequelize/core";
import { sequelize } from "../../configs/sql.js";

const Users = sequelize.define(
  "users",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    email: { type: DataTypes.TEXT, unique: true },
    phone: { type: DataTypes.TEXT, unique: true },
    password_hash: { type: DataTypes.TEXT, allowNull: false },
    password_alg: { type: DataTypes.TEXT, allowNull: false, defaultValue: "bcrypt" },
    first_name: { type: DataTypes.TEXT },
    last_name: { type: DataTypes.TEXT },
    avatar_url: { type: DataTypes.TEXT },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_locked: { type: DataTypes.BOOLEAN, defaultValue: false },
    last_login_at: { type: DataTypes.DATE },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  {
    tableName: "users",
    timestamps: false,
    validate: {
      hasEmailOrPhone() {
        if (!this.email && !this.phone) {
          throw new Error("email or phone is required");
        }
      }
    }
  }
);

const AuthSessions = sequelize.define(
  "auth_sessions",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    refresh_token_hash: { type: DataTypes.TEXT, allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    ip_address: { type: DataTypes.TEXT },
    user_agent: { type: DataTypes.TEXT },
    revoked_at: { type: DataTypes.DATE },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "auth_sessions", timestamps: false }
);

const Roles = sequelize.define(
  "roles",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.TEXT, unique: true, allowNull: false }
  },
  { tableName: "roles", timestamps: false }
);

const UserRoles = sequelize.define(
  "user_roles",
  {
    user_id: { type: DataTypes.UUID, primaryKey: true },
    role_id: { type: DataTypes.UUID, primaryKey: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "user_roles", timestamps: false }
);

const Teachers = sequelize.define(
  "teachers",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    bio: { type: DataTypes.TEXT },
    specialties: { type: DataTypes.ARRAY(DataTypes.TEXT) },
    timezone: { type: DataTypes.TEXT },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "teachers", timestamps: false }
);

const Students = sequelize.define(
  "students",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    level: { type: DataTypes.TEXT },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "students", timestamps: false }
);

const Instruments = sequelize.define(
  "instruments",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.TEXT, unique: true, allowNull: false },
    active: { type: DataTypes.BOOLEAN, defaultValue: true }
  },
  { tableName: "instruments", timestamps: false }
);

const Rooms = sequelize.define(
  "rooms",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.TEXT, unique: true, allowNull: false },
    capacity: { type: DataTypes.INTEGER },
    active: { type: DataTypes.BOOLEAN, defaultValue: true }
  },
  { tableName: "rooms", timestamps: false }
);

const StudentTeacherAssignments = sequelize.define(
  "student_teacher_assignments",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    status: { type: DataTypes.TEXT, defaultValue: "active" },
    start_date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
    end_date: { type: DataTypes.DATEONLY },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  {
    tableName: "student_teacher_assignments",
    timestamps: false,
    indexes: [
      {
        unique: true,
        name: "uq_active_assignment",
        fields: ["student_id", "instrument_id"],
        where: { status: "active" }
      }
    ]
  }
);

const StudentProgress = sequelize.define(
  "student_progress",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    current_stage: { type: DataTypes.TEXT },
    meta: { type: DataTypes.JSONB, defaultValue: {} },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  {
    tableName: "student_progress",
    timestamps: false,
    indexes: [{ unique: true, fields: ["student_id", "instrument_id"] }]
  }
);

const ProgressOwnershipHistory = sequelize.define(
  "progress_ownership_history",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    start_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    end_at: { type: DataTypes.DATE }
  },
  {
    tableName: "progress_ownership_history",
    timestamps: false,
    indexes: [{ unique: true, name: "uq_active_progress_owner", fields: ["progress_id"], where: { end_at: null } }]
  }
);

const ProgressNotes = sequelize.define(
  "progress_notes",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    visibility: { type: DataTypes.TEXT, defaultValue: "teacher_only" },
    content: { type: DataTypes.TEXT, allowNull: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "progress_notes", timestamps: false }
);

const Classes = sequelize.define(
  "classes",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    start_at: { type: DataTypes.DATE, allowNull: false },
    end_at: { type: DataTypes.DATE, allowNull: false },
    timezone: { type: DataTypes.TEXT },
    modality: { type: DataTypes.TEXT, defaultValue: "in_person" },
    meeting_url: { type: DataTypes.TEXT },
    meeting_meta: { type: DataTypes.JSONB, defaultValue: {} },
    title: { type: DataTypes.TEXT },
    description: { type: DataTypes.TEXT },
    meta: { type: DataTypes.JSONB, defaultValue: {} },
    status: { type: DataTypes.TEXT, defaultValue: "scheduled" },
    cancel_reason: { type: DataTypes.TEXT },
    version: { type: DataTypes.INTEGER, defaultValue: 1 },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  {
    tableName: "classes",
    timestamps: false,
    validate: {
      validTimeRange() {
        if (this.end_at && this.start_at && this.end_at <= this.start_at) {
          throw new Error("end_at must be greater than start_at");
        }
      }
    }
  }
);

const ClassChanges = sequelize.define(
  "class_changes",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    change_type: { type: DataTypes.TEXT },
    old_start_at: { type: DataTypes.DATE },
    new_start_at: { type: DataTypes.DATE },
    reason: { type: DataTypes.TEXT },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "class_changes", timestamps: false }
);

const ClassNotes = sequelize.define(
  "class_notes",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    visibility: { type: DataTypes.TEXT, defaultValue: "teacher_only" },
    content: { type: DataTypes.TEXT, allowNull: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "class_notes", timestamps: false }
);

const RecurrenceRules = sequelize.define(
  "recurrence_rules",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    rrule_text: { type: DataTypes.TEXT, allowNull: false },
    dtstart: { type: DataTypes.DATE, allowNull: false },
    until: { type: DataTypes.DATE },
    timezone: { type: DataTypes.TEXT, allowNull: false },
    modality: { type: DataTypes.TEXT, defaultValue: "in_person" },
    meeting_url: { type: DataTypes.TEXT },
    meeting_meta: { type: DataTypes.JSONB, defaultValue: {} },
    meta: { type: DataTypes.JSONB, defaultValue: {} },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "recurrence_rules", timestamps: false }
);

const RecurrenceInstances = sequelize.define(
  "recurrence_instances",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    occurrence_date: { type: DataTypes.DATEONLY }
  },
  {
    tableName: "recurrence_instances",
    timestamps: false,
    indexes: [{ unique: true, fields: ["recurrence_rule_id", "occurrence_date"] }]
  }
);

const Tasks = sequelize.define(
  "tasks",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    title: { type: DataTypes.TEXT, allowNull: false },
    description: { type: DataTypes.TEXT },
    due_at: { type: DataTypes.DATE },
    status: { type: DataTypes.TEXT, defaultValue: "open" },
    completed_at: { type: DataTypes.DATE },
    meta: { type: DataTypes.JSONB, defaultValue: {} },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "tasks", timestamps: false }
);

const TaskComments = sequelize.define(
  "task_comments",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    content: { type: DataTypes.TEXT, allowNull: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "task_comments", timestamps: false }
);

const Conversations = sequelize.define(
  "conversations",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    type: { type: DataTypes.TEXT, allowNull: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  {
    tableName: "conversations",
    timestamps: false,
    indexes: [
      { unique: true, name: "uq_teacher_student_chat", fields: ["teacher_id", "student_id"], where: { type: "teacher_student" } },
      { unique: true, name: "uq_class_chat", fields: ["class_id"], where: { type: "class" } }
    ]
  }
);

const Messages = sequelize.define(
  "messages",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    body: { type: DataTypes.TEXT, allowNull: false },
    meta: { type: DataTypes.JSONB, defaultValue: {} },
    sent_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "messages", timestamps: false }
);

const MessageReceipts = sequelize.define(
  "message_receipts",
  {
    message_id: { type: DataTypes.UUID, primaryKey: true },
    user_id: { type: DataTypes.UUID, primaryKey: true },
    read_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  { tableName: "message_receipts", timestamps: false }
);

Users.hasMany(AuthSessions, { foreignKey: { name: "user_id" } });
AuthSessions.belongsTo(Users, { foreignKey: "user_id" });

Users.belongsToMany(Roles, {
  through: UserRoles,
  foreignKey: "user_id",
  otherKey: "role_id",
  inverse: { as: "users" }
});

Users.hasOne(Teachers, { foreignKey: "user_id" });
Teachers.belongsTo(Users, { foreignKey: "user_id" });

Users.hasOne(Students, { foreignKey: "user_id" });
Students.belongsTo(Users, { foreignKey: "user_id" });

Students.hasMany(StudentTeacherAssignments, { foreignKey: { name: "student_id" } });
StudentTeacherAssignments.belongsTo(Students, { foreignKey: "student_id" });
Teachers.hasMany(StudentTeacherAssignments, { foreignKey: "teacher_id" });
StudentTeacherAssignments.belongsTo(Teachers, { foreignKey: "teacher_id" });
Instruments.hasMany(StudentTeacherAssignments, { foreignKey: "instrument_id" });
StudentTeacherAssignments.belongsTo(Instruments, { foreignKey: "instrument_id" });

Students.hasMany(StudentProgress, { foreignKey: { name: "student_id" } });
StudentProgress.belongsTo(Students, { foreignKey: "student_id" });
Instruments.hasMany(StudentProgress, { foreignKey: "instrument_id" });
StudentProgress.belongsTo(Instruments, { foreignKey: "instrument_id" });

StudentProgress.hasMany(ProgressOwnershipHistory, { foreignKey: { name: "progress_id" } });
ProgressOwnershipHistory.belongsTo(StudentProgress, { foreignKey: "progress_id" });
Teachers.hasMany(ProgressOwnershipHistory, { foreignKey: "teacher_id" });
ProgressOwnershipHistory.belongsTo(Teachers, { foreignKey: "teacher_id" });

StudentProgress.hasMany(ProgressNotes, { foreignKey: { name: "progress_id" } });
ProgressNotes.belongsTo(StudentProgress, { foreignKey: "progress_id" });
Users.hasMany(ProgressNotes, { foreignKey: "author_user_id" });
ProgressNotes.belongsTo(Users, { foreignKey: "author_user_id" });

Students.hasMany(Classes, { foreignKey: { name: "student_id" } });
Classes.belongsTo(Students, { foreignKey: "student_id" });
Teachers.hasMany(Classes, { foreignKey: "teacher_id" });
Classes.belongsTo(Teachers, { foreignKey: "teacher_id" });
Instruments.hasMany(Classes, { foreignKey: "instrument_id" });
Classes.belongsTo(Instruments, { foreignKey: "instrument_id" });
Rooms.hasMany(Classes, { foreignKey: "room_id" });
Classes.belongsTo(Rooms, { foreignKey: "room_id" });
Users.hasMany(Classes, { foreignKey: "created_by" });
Classes.belongsTo(Users, { foreignKey: "created_by" });

Classes.hasMany(ClassChanges, { foreignKey: { name: "class_id" } });
ClassChanges.belongsTo(Classes, { foreignKey: "class_id" });
Users.hasMany(ClassChanges, { foreignKey: "created_by" });
ClassChanges.belongsTo(Users, { foreignKey: "created_by" });

Classes.hasMany(ClassNotes, { foreignKey: { name: "class_id" } });
ClassNotes.belongsTo(Classes, { foreignKey: "class_id" });
Users.hasMany(ClassNotes, { foreignKey: "author_user_id" });
ClassNotes.belongsTo(Users, { foreignKey: "author_user_id" });

Teachers.hasMany(RecurrenceRules, { foreignKey: "teacher_id" });
RecurrenceRules.belongsTo(Teachers, { foreignKey: "teacher_id" });
Students.hasMany(RecurrenceRules, { foreignKey: "student_id" });
RecurrenceRules.belongsTo(Students, { foreignKey: "student_id" });
Instruments.hasMany(RecurrenceRules, { foreignKey: "instrument_id" });
RecurrenceRules.belongsTo(Instruments, { foreignKey: "instrument_id" });
Rooms.hasMany(RecurrenceRules, { foreignKey: "room_id" });
RecurrenceRules.belongsTo(Rooms, { foreignKey: "room_id" });
Users.hasMany(RecurrenceRules, { foreignKey: "created_by" });
RecurrenceRules.belongsTo(Users, { foreignKey: "created_by" });

RecurrenceRules.hasMany(RecurrenceInstances, { foreignKey: { name: "recurrence_rule_id" } });
RecurrenceInstances.belongsTo(RecurrenceRules, { foreignKey: "recurrence_rule_id" });
Classes.hasMany(RecurrenceInstances, { foreignKey: { name: "class_id" } });
RecurrenceInstances.belongsTo(Classes, { foreignKey: "class_id" });

Students.hasMany(Tasks, { foreignKey: "student_id" });
Tasks.belongsTo(Students, { foreignKey: "student_id" });
Teachers.hasMany(Tasks, { foreignKey: "teacher_id" });
Tasks.belongsTo(Teachers, { foreignKey: "teacher_id" });
Instruments.hasMany(Tasks, { foreignKey: "instrument_id" });
Tasks.belongsTo(Instruments, { foreignKey: "instrument_id" });
Classes.hasMany(Tasks, { foreignKey: "class_id" });
Tasks.belongsTo(Classes, { foreignKey: "class_id" });
Users.hasMany(Tasks, { foreignKey: "created_by" });
Tasks.belongsTo(Users, { foreignKey: "created_by" });

Tasks.hasMany(TaskComments, { foreignKey: { name: "task_id" } });
TaskComments.belongsTo(Tasks, { foreignKey: "task_id" });
Users.hasMany(TaskComments, { foreignKey: "author_user_id" });
TaskComments.belongsTo(Users, { foreignKey: "author_user_id" });

Teachers.hasMany(Conversations, { foreignKey: "teacher_id" });
Conversations.belongsTo(Teachers, { foreignKey: "teacher_id" });
Students.hasMany(Conversations, { foreignKey: "student_id" });
Conversations.belongsTo(Students, { foreignKey: "student_id" });
Classes.hasMany(Conversations, { foreignKey: "class_id" });
Conversations.belongsTo(Classes, { foreignKey: "class_id" });

Conversations.hasMany(Messages, { foreignKey: { name: "conversation_id" } });
Messages.belongsTo(Conversations, { foreignKey: "conversation_id" });
Users.hasMany(Messages, { foreignKey: "sender_user_id" });
Messages.belongsTo(Users, { foreignKey: "sender_user_id" });

Messages.belongsToMany(Users, {
  as: "readers",
  through: MessageReceipts,
  foreignKey: "message_id",
  otherKey: "user_id",
  inverse: { as: "read_messages" }
});

export {
  Users,
  AuthSessions,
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
};
