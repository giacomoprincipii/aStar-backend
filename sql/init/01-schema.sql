CREATE DATABASE astar;

\c astar;

CREATE TYPE stat as enum (
    'pending',
    'approved',
    'rejected'
);

CREATE TABLE users (
    id UUID NOT NULL PRIMARY KEY,
    name TEXT NOT NULL,
    surname TEXT NOT NULL,
    admin BOOLEAN NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    credit NUMERIC(7, 3) NOT NULL
);

CREATE TABLE grids (
    id UUID NOT NULL PRIMARY KEY,
    size INTEGER[] NOT NULL,
    instance JSONB NOT NULL,
    user_id UUID REFERENCES users(id) NOT NULL
);

CREATE TABLE requests (
    id SERIAL NOT NULL PRIMARY KEY,
    create_date TIMESTAMP NOT NULL,
    status stat NOT NULL,
    modifies INTEGER[][] NOT NULL,
    grid_id UUID REFERENCES grids(id) NOT NULL,
    user_id UUID REFERENCES users(id) NOT NULL
);

CREATE TABLE oldgrids (
    id UUID NOT NULL PRIMARY KEY,
    matrix INTEGER[][] NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    request_id INTEGER REFERENCES requests(id) NOT NULL
);
