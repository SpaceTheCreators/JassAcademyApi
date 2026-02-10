CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE,
  phone text UNIQUE,
  password_hash text NOT NULL,
  password_alg text NOT NULL DEFAULT 'bcrypt',

  first_name text,
  last_name text,
  avatar_url text,

  is_active boolean DEFAULT true,
  is_locked boolean DEFAULT false,

  last_login_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE TABLE auth_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  refresh_token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  ip_address text,
  user_agent text,
  revoked_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL
);

CREATE TABLE user_roles (
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  role_id uuid REFERENCES roles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  bio text,
  specialties text[],
  timezone text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  level text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE instruments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  active boolean DEFAULT true
);

CREATE TABLE rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  capacity int,
  active boolean DEFAULT true
);

CREATE TABLE student_teacher_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES teachers(id) ON DELETE RESTRICT,
  instrument_id uuid REFERENCES instruments(id) ON DELETE RESTRICT,

  status text DEFAULT 'active',
  start_date date DEFAULT CURRENT_DATE,
  end_date date,

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE UNIQUE INDEX uq_active_assignment
  ON student_teacher_assignments(student_id, instrument_id)
  WHERE status = 'active';

CREATE TABLE student_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  instrument_id uuid REFERENCES instruments(id) ON DELETE RESTRICT,

  current_stage text,
  meta jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  UNIQUE (student_id, instrument_id)
);

CREATE TABLE progress_ownership_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  progress_id uuid REFERENCES student_progress(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES teachers(id) ON DELETE RESTRICT,
  start_at timestamptz DEFAULT now(),
  end_at timestamptz
);

CREATE UNIQUE INDEX uq_active_progress_owner
  ON progress_ownership_history(progress_id)
  WHERE end_at IS NULL;

CREATE TABLE progress_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  progress_id uuid REFERENCES student_progress(id) ON DELETE CASCADE,
  author_user_id uuid REFERENCES users(id),
  visibility text DEFAULT 'teacher_only',
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES teachers(id) ON DELETE RESTRICT,
  instrument_id uuid REFERENCES instruments(id) ON DELETE RESTRICT,
  room_id uuid REFERENCES rooms(id) ON DELETE SET NULL,

  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  timezone text,

  modality text DEFAULT 'in_person',
  meeting_url text,
  meeting_meta jsonb DEFAULT '{}'::jsonb,

  title text,
  description text,
  meta jsonb DEFAULT '{}'::jsonb,

  status text DEFAULT 'scheduled',
  cancel_reason text,

  created_by uuid REFERENCES users(id),
  version int DEFAULT 1,

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  CHECK (end_at > start_at)
);

CREATE TABLE class_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid REFERENCES classes(id) ON DELETE CASCADE,
  change_type text,
  old_start_at timestamptz,
  new_start_at timestamptz,
  reason text,
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE class_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid REFERENCES classes(id) ON DELETE CASCADE,
  author_user_id uuid REFERENCES users(id),
  visibility text DEFAULT 'teacher_only',
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE recurrence_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  teacher_id uuid REFERENCES teachers(id),
  student_id uuid REFERENCES students(id),
  instrument_id uuid REFERENCES instruments(id),
  room_id uuid REFERENCES rooms(id),

  rrule_text text NOT NULL,
  dtstart timestamptz NOT NULL,
  until timestamptz,
  timezone text NOT NULL,

  modality text DEFAULT 'in_person',
  meeting_url text,
  meeting_meta jsonb DEFAULT '{}'::jsonb,
  meta jsonb DEFAULT '{}'::jsonb,

  is_active boolean DEFAULT true,
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE recurrence_instances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recurrence_rule_id uuid REFERENCES recurrence_rules(id) ON DELETE CASCADE,
  class_id uuid REFERENCES classes(id) ON DELETE CASCADE,
  occurrence_date date,
  UNIQUE (recurrence_rule_id, occurrence_date)
);

CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  student_id uuid REFERENCES students(id),
  teacher_id uuid REFERENCES teachers(id),
  instrument_id uuid REFERENCES instruments(id),
  class_id uuid REFERENCES classes(id),

  title text NOT NULL,
  description text,
  due_at timestamptz,

  status text DEFAULT 'open',
  completed_at timestamptz,

  meta jsonb DEFAULT '{}'::jsonb,
  created_by uuid REFERENCES users(id),

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE task_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  author_user_id uuid REFERENCES users(id),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  teacher_id uuid REFERENCES teachers(id),
  student_id uuid REFERENCES students(id),
  class_id uuid REFERENCES classes(id),
  created_at timestamptz DEFAULT now()
);

CREATE UNIQUE INDEX uq_teacher_student_chat
  ON conversations(teacher_id, student_id)
  WHERE type = 'teacher_student';

CREATE UNIQUE INDEX uq_class_chat
  ON conversations(class_id)
  WHERE type = 'class';

CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE,
  sender_user_id uuid REFERENCES users(id),
  body text NOT NULL,
  meta jsonb DEFAULT '{}'::jsonb,
  sent_at timestamptz DEFAULT now()
);

CREATE TABLE message_receipts (
  message_id uuid REFERENCES messages(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id),
  read_at timestamptz DEFAULT now(),
  PRIMARY KEY (message_id, user_id)
);