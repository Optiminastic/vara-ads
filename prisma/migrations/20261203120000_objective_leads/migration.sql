-- Additive: new campaign objective "Lead Generation". Existing rows are untouched.
ALTER TYPE "Objective" ADD VALUE IF NOT EXISTS 'LEADS';
