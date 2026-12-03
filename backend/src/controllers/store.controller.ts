import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { Prisma } from '@prisma/client';
import { buildOrderBy, parsePagination } from '../utils/query';

// ── GET /api/stores ──────────────────────────────────────────────
export const getStores = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      name, address,
      sortBy = 'name', sortOrder = 'asc',
      page: pageParam = '1', limit: limitParam = '10',
    } = req.query as Record<string, string>;

    const userId = req.user!.id;

    const where: Prisma.StoreWhereInput = {};
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (address) where.address = { contains: address, mode: 'insensitive' };

    const validSort: Record<string, keyof Prisma.StoreOrderByWithRelationInput> = {
      name: 'name', address: 'address',
    };
    const orderBy = buildOrderBy(sortBy, sortOrder, validSort, 'name');
    const { page, skip, take } = parsePagination(pageParam, limitParam);

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        include: {
          ratings: { select: { rating: true, userId: true } },
        },
        orderBy,
        skip,
        take,
      }),
      prisma.store.count({ where }),
    ]);

    const result = stores.map((store) => {
      let sum = 0;
      let userRating: number | null = null;
      for (const r of store.ratings) {
        sum += r.rating;
        if (r.userId === userId) userRating = r.rating;
      }
      const overallRating = store.ratings.length > 0 ? sum / store.ratings.length : null;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        email: store.email,
        overallRating,
        userRating,
      };
    });

    res.json({ stores: result, total, page, limit: take });
  } catch {
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
};
