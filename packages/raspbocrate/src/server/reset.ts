import { prisma } from '#/db.ts';

type DataStats = {
  entityCounts: { entityType: string; count: number }[];
  fileCounts: { mediaType: string; count: number }[];
  indexCount: number;
};

export const getDataStats = async (): Promise<DataStats> => {
  const [entityGroups, fileGroups, indexCount] = await Promise.all([
    prisma.entity.groupBy({
      by: ['entityType'],
      _count: { entityType: true },
      orderBy: { _count: { entityType: 'desc' } },
    }),
    prisma.file.groupBy({
      by: ['mediaType'],
      _count: { mediaType: true },
      orderBy: { _count: { mediaType: 'desc' } },
    }),
    prisma.entitySearch.count(),
  ]);

  return {
    entityCounts: entityGroups.map((g) => ({
      entityType: g.entityType,
      count: g._count.entityType,
    })),
    fileCounts: fileGroups.map((g) => ({
      mediaType: g.mediaType,
      count: g._count.mediaType,
    })),
    indexCount,
  };
};

export type ResetResult = {
  success: boolean;
  filesDeleted: number;
  entitiesDeleted: number;
  error?: string;
};

export const resetAllData = async (): Promise<ResetResult> => {
  try {
    const { count: filesDeleted } = await prisma.file.deleteMany();
    const { count: entitiesDeleted } = await prisma.entity.deleteMany();

    return {
      success: true,
      filesDeleted,
      entitiesDeleted,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';

    return {
      success: false,
      filesDeleted: 0,
      entitiesDeleted: 0,
      error: message,
    };
  }
};
