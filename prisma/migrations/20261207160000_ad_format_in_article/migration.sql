-- In-article ad units: a fluid slot placed between paragraphs of an article.
-- Additive only: existing placements keep their format.
ALTER TYPE "AdFormat" ADD VALUE IF NOT EXISTS 'IN_ARTICLE';
