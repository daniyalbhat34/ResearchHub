BEGIN;

-- Remove relationship and authentication tables first.
DROP TABLE IF EXISTS INVITATION CASCADE;
DROP TABLE IF EXISTS LAB_MEMBERSHIP CASCADE;
DROP TABLE IF EXISTS APP_USER CASCADE;

DROP TABLE IF EXISTS REQUIRES CASCADE;
DROP TABLE IF EXISTS PERFORMS CASCADE;
DROP TABLE IF EXISTS AUTHORS CASCADE;
DROP TABLE IF EXISTS WORK_ON CASCADE;
DROP TABLE IF EXISTS WORKS_IN CASCADE;

DROP TABLE IF EXISTS EQUIPMENT CASCADE;
DROP TABLE IF EXISTS PUBLICATION CASCADE;
DROP TABLE IF EXISTS EXPERIMENT CASCADE;
DROP TABLE IF EXISTS PROJECT CASCADE;
DROP TABLE IF EXISTS RESEARCHER CASCADE;
DROP TABLE IF EXISTS LAB CASCADE;


-- Research tables

CREATE TABLE LAB
(
  Lab_No INT NOT NULL,
  Name VARCHAR(100) NOT NULL,
  Department VARCHAR(100) NOT NULL,
  Location VARCHAR(255) NOT NULL,

  PRIMARY KEY (Lab_No)
);

CREATE TABLE PROJECT
(
  Project_Id INT NOT NULL,
  Title VARCHAR(255) NOT NULL,
  Start_Date DATE NOT NULL,
  Description TEXT NOT NULL,
  Lab_No INT NOT NULL,

  PRIMARY KEY (Project_Id),

  FOREIGN KEY (Lab_No)
    REFERENCES LAB(Lab_No)
);

CREATE TABLE RESEARCHER
(
  Id INT NOT NULL,
  Name VARCHAR(100) NOT NULL,
  Email VARCHAR(255) NOT NULL,
  Address VARCHAR(255) NOT NULL,
  Position VARCHAR(100) NOT NULL,

  PRIMARY KEY (Id),

  UNIQUE (Email)
);

CREATE TABLE EXPERIMENT
(
  Experiment_No INT NOT NULL,
  Name VARCHAR(255) NOT NULL,
  Status VARCHAR(50) NOT NULL,
  Date DATE NOT NULL,
  Results TEXT NOT NULL,
  Lab_No INT NOT NULL,
  Project_Id INT NOT NULL,

  PRIMARY KEY (Experiment_No),

  FOREIGN KEY (Lab_No)
    REFERENCES LAB(Lab_No),

  FOREIGN KEY (Project_Id)
    REFERENCES PROJECT(Project_Id)
);

CREATE TABLE PUBLICATION
(
  Publication_No INT NOT NULL,
  Year INT NOT NULL,
  Title VARCHAR(255) NOT NULL,
  Url VARCHAR(255) NOT NULL,
  Project_Id INT NOT NULL,

  PRIMARY KEY (Publication_No),

  FOREIGN KEY (Project_Id)
    REFERENCES PROJECT(Project_Id),

  UNIQUE (Url)
);

CREATE TABLE EQUIPMENT
(
  Equipment_Id INT NOT NULL,
  Name VARCHAR(255) NOT NULL,
  Status VARCHAR(50) NOT NULL,
  Type VARCHAR(50) NOT NULL,
  Lab_No INT NOT NULL,

  PRIMARY KEY (Equipment_Id),

  FOREIGN KEY (Lab_No)
    REFERENCES LAB(Lab_No)
);


-- Research relationship tables

CREATE TABLE WORKS_IN
(
  Id INT NOT NULL,
  Lab_No INT NOT NULL,

  PRIMARY KEY (Id, Lab_No),

  FOREIGN KEY (Id)
    REFERENCES RESEARCHER(Id),

  FOREIGN KEY (Lab_No)
    REFERENCES LAB(Lab_No)
);

CREATE TABLE AUTHORS
(
  Publication_No INT NOT NULL,
  Id INT NOT NULL,

  PRIMARY KEY (Publication_No, Id),

  FOREIGN KEY (Publication_No)
    REFERENCES PUBLICATION(Publication_No),

  FOREIGN KEY (Id)
    REFERENCES RESEARCHER(Id)
);

CREATE TABLE PERFORMS
(
  Id INT NOT NULL,
  Experiment_No INT NOT NULL,

  PRIMARY KEY (Id, Experiment_No),

  FOREIGN KEY (Id)
    REFERENCES RESEARCHER(Id),

  FOREIGN KEY (Experiment_No)
    REFERENCES EXPERIMENT(Experiment_No)
);

CREATE TABLE REQUIRES
(
  Equipment_Id INT NOT NULL,
  Experiment_No INT NOT NULL,

  PRIMARY KEY (Equipment_Id, Experiment_No),

  FOREIGN KEY (Equipment_Id)
    REFERENCES EQUIPMENT(Equipment_Id),

  FOREIGN KEY (Experiment_No)
    REFERENCES EXPERIMENT(Experiment_No)
);

CREATE TABLE WORK_ON
(
  Id INT NOT NULL,
  Project_Id INT NOT NULL,

  PRIMARY KEY (Id, Project_Id),

  FOREIGN KEY (Id)
    REFERENCES RESEARCHER(Id),

  FOREIGN KEY (Project_Id)
    REFERENCES PROJECT(Project_Id)
);


-- Authentication and access tables

CREATE TABLE APP_USER
(
  User_Id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

  Email VARCHAR(255) NOT NULL,
  Name VARCHAR(100) NOT NULL,
  Google_Sub TEXT UNIQUE,

  Platform_Role VARCHAR(20) NOT NULL DEFAULT 'member'
    CHECK (Platform_Role IN ('admin', 'member')),

  Is_Active BOOLEAN NOT NULL DEFAULT TRUE,

  Researcher_Id INT UNIQUE REFERENCES RESEARCHER(Id),

  Created_At TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CHECK (LENGTH(TRIM(Email)) > 0),
  CHECK (LENGTH(TRIM(Name)) > 0)
);

CREATE UNIQUE INDEX app_user_email_unique
  ON APP_USER (LOWER(Email));


CREATE TABLE LAB_MEMBERSHIP
(
  User_Id INT NOT NULL REFERENCES APP_USER(User_Id),

  Lab_No INT NOT NULL REFERENCES LAB(Lab_No),

  Lab_Role VARCHAR(20) NOT NULL
    CHECK (Lab_Role IN ('professor', 'student')),

  Created_At TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  PRIMARY KEY (User_Id, Lab_No)
);


CREATE TABLE INVITATION
(
  Invitation_Id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

  Email VARCHAR(255) NOT NULL,

  Lab_No INT NOT NULL REFERENCES LAB(Lab_No),

  Lab_Role VARCHAR(20) NOT NULL
    CHECK (Lab_Role IN ('professor', 'student')),

  Invited_By INT NOT NULL REFERENCES APP_USER(User_Id),

  Created_At TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  Expires_At TIMESTAMPTZ NOT NULL
    DEFAULT (NOW() + INTERVAL '7 days'),

  Accepted_At TIMESTAMPTZ,

  Accepted_By INT REFERENCES APP_USER(User_Id),

  Revoked_At TIMESTAMPTZ,

  CHECK (LENGTH(TRIM(Email)) > 0),

  CHECK (Expires_At > Created_At),

  CHECK (
    (Accepted_At IS NULL AND Accepted_By IS NULL)
    OR
    (Accepted_At IS NOT NULL AND Accepted_By IS NOT NULL)
  ),

  CHECK (Accepted_At IS NULL OR Revoked_At IS NULL)
);

-- Revoke an expired pending invitation before replacing it.
CREATE UNIQUE INDEX invitation_pending_unique
  ON INVITATION (LOWER(Email), Lab_No)
  WHERE Accepted_At IS NULL AND Revoked_At IS NULL;


-- Initial administrators
-- Replace both placeholders with actual UCR Google emails.

INSERT INTO APP_USER
  (Email, Name, Platform_Role)
VALUES
  ('dbhat024@ucr.edu', 'Daniyal Bhat', 'admin'),
  ('jsimj001@ucr.edu', 'Jameel', 'admin');


-- Backend database permissions
-- Assumes researchhub_app already exists.

GRANT USAGE ON SCHEMA public TO researchhub_app;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON LAB,
     PROJECT,
     RESEARCHER,
     EXPERIMENT,
     PUBLICATION,
     EQUIPMENT,
     WORKS_IN,
     AUTHORS,
     PERFORMS,
     REQUIRES,
     WORK_ON,
     APP_USER,
     LAB_MEMBERSHIP,
     INVITATION
  TO researchhub_app;

GRANT USAGE, SELECT
  ON SEQUENCE app_user_user_id_seq,
              invitation_invitation_id_seq
  TO researchhub_app;

COMMIT;