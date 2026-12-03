import { Prisma } from '@prisma/client';

/**
 * Parses and clamps pagination query params.
 */
export function parsePagination(pageParam = '1', limitParam = '10') {
  const parsedPage = Number.parseInt(pageParam, 10);
  const parsedLimit = Number.parseInt(limitParam, 10);

  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const take = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 10;
  const skip = (page - 1) * take;

  return { page, skip, take };
}

/**
 * Builds a Prisma orderBy object from an allowlisted sort field map.
 */
export function buildOrderBy<TOrderBy>(
  sortBy: string,
  sortOrder: string,
  validSort: Record<string, keyof TOrderBy>,
  defaultField: keyof TOrderBy
): TOrderBy {
  const orderField = validSort[sortBy] ?? defaultField;
  const order: Prisma.SortOrder = sortOrder === 'desc' ? 'desc' : 'asc';
  return { [orderField]: order } as TOrderBy;
}

/**
 * Computes the arithmetic mean of rating entries, or null when empty.
 */
export function calculateAverageRating(ratings: ReadonlyArray<{ rating: number }>): number | null {
  if (ratings.length === 0) return null;
  let sum = 0;
  for (let i = 0; i < ratings.length; i++) {
    sum += ratings[i].rating;
  }
  return sum / ratings.length;
}
