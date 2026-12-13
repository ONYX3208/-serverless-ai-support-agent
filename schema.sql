-- Demonstration schema only. No production records.
CREATE TABLE IF NOT EXISTS faq (
 topic TEXT PRIMARY KEY,
 answer TEXT NOT NULL,
 approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0,1))
);
CREATE TABLE IF NOT EXISTS claims (event_id TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS daily_usage (day TEXT PRIMARY KEY, attempts INTEGER NOT NULL CHECK(attempts >= 0));
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT OR IGNORE INTO settings VALUES ('enabled','false');
INSERT OR IGNORE INTO faq VALUES ('shipping','This fictional store ships within its demo service area.',1),('returns','Contact the fictional support team for return instructions.',1),('hours','Demo support hours are Monday through Friday.',1);
