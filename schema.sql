CREATE TABLE suggestions (id INTEGER PRIMARY KEY, created TEXT NOT NULL DEFAULT (datetime('now')), person INTEGER, person_name TEXT, sender TEXT, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new');
CREATE TABLE events (id INTEGER PRIMARY KEY, created TEXT NOT NULL DEFAULT (datetime('now')), device TEXT, kind TEXT, country TEXT, action TEXT NOT NULL, who INTEGER, who_name TEXT, person INTEGER, person_name TEXT, detail TEXT);
CREATE INDEX events_created ON events (created);
