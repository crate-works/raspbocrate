import path from 'node:path';
import { mediaDir } from '@raspbocrate/search';

const relativeToMediaDir = (absolutePath: string): string | null => {
  const relative = path.relative(mediaDir, absolutePath);

  if (
    relative === '' ||
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    return null;
  }

  return relative;
};

export const isBelowMediaDir = (absolutePath: string | null): boolean =>
  absolutePath !== null && relativeToMediaDir(absolutePath) !== null;

export const storagePath = (absolutePath: string): string => {
  const relative = relativeToMediaDir(absolutePath);

  if (relative === null) {
    throw new Error(`${absolutePath} is not below ${mediaDir}`);
  }

  return relative;
};
