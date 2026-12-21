-- Runs at every start, before Hibernate. Hibernate adds missing tables and columns, but it does not
-- widen existing ones, so databases from before notes could be longer than 255 characters need this.
ALTER TABLE IF EXISTS node ALTER COLUMN description TYPE text;
ALTER TABLE IF EXISTS relationship ALTER COLUMN notes TYPE text;
