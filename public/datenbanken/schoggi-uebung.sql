-- Übungsdatenbank Cafés & heisse Schokolade (PostgreSQL)
-- Quelle: data-science-learnspace, Datenbanken → SQL-Training
DROP TABLE IF EXISTS lieblings_schoggi, sortiment, gast, schokolade, cafe, besucher;
CREATE TABLE besucher (
  name     VARCHAR(50),
  vorname  VARCHAR(50),
  strasse  VARCHAR(50) NOT NULL,
  gebtag   DATE,
  PRIMARY KEY (name, vorname)
);
CREATE TABLE cafe (
  name         VARCHAR(50) PRIMARY KEY,
  strasse      VARCHAR(50) NOT NULL,
  kuchen_preis NUMERIC(5,2) CHECK (kuchen_preis > 0)
);
CREATE TABLE schokolade (
  sorte       VARCHAR(50) PRIMARY KEY,
  chocolatier VARCHAR(50) NOT NULL,
  typ         VARCHAR(20) NOT NULL
);
CREATE TABLE gast (
  bname    VARCHAR(50),
  bvorname VARCHAR(50),
  cname    VARCHAR(50) REFERENCES cafe(name),
  frequenz INT CHECK (frequenz >= 0),
  PRIMARY KEY (bname, bvorname, cname),
  FOREIGN KEY (bname, bvorname) REFERENCES besucher(name, vorname)
);
CREATE TABLE sortiment (
  cname     VARCHAR(50) REFERENCES cafe(name),
  sorte     VARCHAR(50) REFERENCES schokolade(sorte),
  portionen INT,
  PRIMARY KEY (cname, sorte)
);
CREATE TABLE lieblings_schoggi (
  bname     VARCHAR(50),
  bvorname  VARCHAR(50),
  sorte     VARCHAR(50) REFERENCES schokolade(sorte),
  bewertung INT CHECK (bewertung BETWEEN 1 AND 6),
  PRIMARY KEY (bname, bvorname, sorte),
  FOREIGN KEY (bname, bvorname) REFERENCES besucher(name, vorname)
);
INSERT INTO besucher VALUES
 ('Meier','Anna','Bachweg','2001-03-14'), ('Meier','Paul','Bachweg','1998-11-02'),
 ('Huber','Lea','Seestrasse','2003-07-21'), ('Keller','Philipp','Marktgasse','1995-01-30'),
 ('Brunner','Tim','Bachweg','2000-05-05'), ('Frei','Sophie','Seestrasse',NULL);
INSERT INTO cafe VALUES
 ('Löwen','Marktgasse',6.50), ('Ochsen','Marktgasse',5.00), ('Sonne','Seestrasse',7.50),
 ('Krone','Marktgasse',4.80), ('Bären','Bahnhofstrasse',6.00);
INSERT INTO schokolade VALUES
 ('Classic','Schoggi AG','Milch'), ('Noir 70','Schoggi AG','Dunkel'),
 ('Blanc','Kakao & Co','Weiss'), ('Chili','Kakao & Co','Dunkel');
INSERT INTO gast VALUES
 ('Meier','Anna','Löwen',3), ('Meier','Anna','Sonne',1), ('Meier','Paul','Löwen',2),
 ('Huber','Lea','Ochsen',4), ('Keller','Philipp','Löwen',1), ('Keller','Philipp','Krone',5),
 ('Brunner','Tim','Sonne',2);
INSERT INTO sortiment VALUES
 ('Löwen','Classic',40), ('Löwen','Noir 70',15), ('Ochsen','Classic',25),
 ('Sonne','Blanc',10), ('Sonne','Chili',30), ('Krone','Classic',20), ('Bären','Noir 70',12);
INSERT INTO lieblings_schoggi VALUES
 ('Meier','Anna','Classic',5), ('Meier','Paul','Noir 70',6), ('Huber','Lea','Classic',5),
 ('Keller','Philipp','Chili',4), ('Brunner','Tim','Classic',4), ('Brunner','Tim','Blanc',3);
