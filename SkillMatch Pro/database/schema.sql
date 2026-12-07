CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    city VARCHAR(100),
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('cliente', 'profissional', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS professional_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,
    description TEXT,
    experience_years INTEGER DEFAULT 0,
    portfolio_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    professional_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL
        REFERENCES categories(id),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL
        REFERENCES users(id),
    professional_id INTEGER NOT NULL
        REFERENCES users(id),
    service_id INTEGER NOT NULL
        REFERENCES services(id),
    scheduled_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pendente'
        CHECK (status IN (
            'pendente',
            'confirmado',
            'concluido',
            'cancelado'
        )),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    appointment_id INTEGER NOT NULL UNIQUE
        REFERENCES appointments(id),
    client_id INTEGER NOT NULL
        REFERENCES users(id),
    professional_id INTEGER NOT NULL
        REFERENCES users(id),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    appointment_id INTEGER NOT NULL UNIQUE
        REFERENCES appointments(id),
    amount NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
    method VARCHAR(20) NOT NULL
        CHECK (method IN ('pix', 'cartao')),
    status VARCHAR(20) NOT NULL DEFAULT 'pendente'
        CHECK (status IN (
            'pendente',
            'aprovado',
            'recusado',
            'estornado'
        )),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email
ON users(email);

CREATE INDEX IF NOT EXISTS idx_services_category
ON services(category_id);

CREATE INDEX IF NOT EXISTS idx_services_professional
ON services(professional_id);

CREATE INDEX IF NOT EXISTS idx_appointments_client
ON appointments(client_id);

CREATE INDEX IF NOT EXISTS idx_appointments_professional
ON appointments(professional_id);

INSERT INTO categories (name, description)
VALUES
    ('Eletricista', 'Serviços de instalação e manutenção elétrica'),
    ('Encanador', 'Serviços hidráulicos e encanamento'),
    ('Designer', 'Design gráfico e de interiores'),
    ('Diarista', 'Serviços de limpeza e organização'),
    ('Pintor', 'Pintura residencial e comercial'),
    ('Mecânico', 'Manutenção e reparação de veículos'),
    ('Tecnologia', 'Suporte técnico e serviços de informática')
ON CONFLICT (name) DO NOTHING;

SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'payments'
ORDER BY ordinal_position;

SELECT
    conname,
    pg_get_constraintdef(oid) AS restricao
FROM pg_constraint
WHERE conrelid = 'payments'::regclass
AND conname = 'payments_status_check';

SELECT
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name IN ('users', 'professional_profiles')
ORDER BY table_name, ordinal_position;

CREATE TABLE IF NOT EXISTS professional_availability (
    id SERIAL PRIMARY KEY,
    professional_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_availability_time CHECK (end_time > start_time),
    CONSTRAINT unique_professional_schedule UNIQUE (
        professional_id,
        weekday,
        start_time
    )
);

CREATE INDEX IF NOT EXISTS idx_professional_availability
ON professional_availability (professional_id, weekday);

ALTER TABLE services
ADD COLUMN IF NOT EXISTS duration_minutes INTEGER
NOT NULL DEFAULT 60
CHECK (duration_minutes > 0 AND duration_minutes <= 1440);

ALTER TABLE users
ADD COLUMN IF NOT EXISTS account_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE appointments
DROP CONSTRAINT IF EXISTS appointments_status_check;

ALTER TABLE appointments
ADD CONSTRAINT appointments_status_check
CHECK (status IN (
    'pendente',
    'confirmado',
    'aguardando_confirmacao',
    'em_revisao',
    'concluido',
    'cancelado'
));

CREATE TABLE IF NOT EXISTS user_favorites (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    professional_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_favorite UNIQUE (client_id, professional_id),
    CONSTRAINT cannot_favorite_self CHECK (client_id <> professional_id)
);

CREATE INDEX IF NOT EXISTS idx_user_favorites_client
ON user_favorites(client_id);

CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(40) NOT NULL DEFAULT 'sistema',
    reference_id INTEGER,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_date
ON notifications(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS service_proofs (
    id SERIAL PRIMARY KEY,
    appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    professional_id INTEGER NOT NULL REFERENCES users(id),
    client_id INTEGER NOT NULL REFERENCES users(id),
    photo BYTEA NOT NULL,
    mime_type VARCHAR(30) NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
    message VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'aguardando_cliente'
        CHECK (status IN ('aguardando_cliente', 'confirmado', 'problema')),
    client_feedback VARCHAR(1000),
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_service_proofs_appointment
ON service_proofs(appointment_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS support_reports (
    id SERIAL PRIMARY KEY,
    reporter_id INTEGER NOT NULL REFERENCES users(id),
    reported_user_id INTEGER NOT NULL REFERENCES users(id),
    appointment_id INTEGER REFERENCES appointments(id) ON DELETE SET NULL,
    category VARCHAR(60) NOT NULL,
    description VARCHAR(2000) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'aberta'
        CHECK (status IN ('aberta', 'em_analise', 'resolvida')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT support_report_not_self CHECK (reporter_id <> reported_user_id)
);

CREATE INDEX IF NOT EXISTS idx_support_reports_reporter
ON support_reports(reporter_id, created_at DESC);

ALTER TABLE users
ADD COLUMN IF NOT EXISTS account_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo BYTEA;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo_mime VARCHAR(30);

CREATE TABLE IF NOT EXISTS professional_portfolio (
    id SERIAL PRIMARY KEY,
    professional_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    photo BYTEA NOT NULL,
    mime_type VARCHAR(30) NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
    caption VARCHAR(180),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_professional_portfolio_user ON professional_portfolio(professional_id, created_at DESC);

CREATE TABLE IF NOT EXISTS chat_conversations (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    professional_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chat_distinct_participants CHECK (client_id <> professional_id),
    CONSTRAINT chat_unique_pair UNIQUE (client_id, professional_id)
);
CREATE TABLE IF NOT EXISTS chat_messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation ON chat_messages(conversation_id, created_at);