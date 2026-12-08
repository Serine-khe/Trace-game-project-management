-- One PostgreSQL server, one database per service: auth-service and
-- game-service never read each other's tables.
CREATE DATABASE trace_auth;
CREATE DATABASE trace_game;
