CREATE TABLE events (
 id INTEGER PRIMARY KEY, run TEXT NOT NULL, data TEXT NOT NULL UNIQUE
);
CREATE TABLE responses (
 provider TEXT NOT NULL, response TEXT NOT NULL, data TEXT NOT NULL,
 PRIMARY KEY(provider,response)
);
CREATE TABLE assignments (
 provider TEXT NOT NULL, response TEXT NOT NULL, run TEXT NOT NULL, data TEXT NOT NULL,
 PRIMARY KEY(provider,response),
 FOREIGN KEY(provider,response) REFERENCES responses(provider,response) ON DELETE CASCADE
);
CREATE TABLE cursors (source TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE gaps (run TEXT NOT NULL, reason TEXT NOT NULL, UNIQUE(run,reason));
CREATE TABLE observations (run TEXT NOT NULL, data TEXT NOT NULL, UNIQUE(run,data));
CREATE TABLE deleted (id TEXT PRIMARY KEY);
PRAGMA user_version=1;
