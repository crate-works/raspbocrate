import path from 'node:path';

type FilePart = {
  '@id': string;
  filename?: unknown;
};

const decode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const isUrl = (atId: string): boolean => /^[a-z][a-z0-9+.-]*:/i.test(atId);

const lastSegment = (value: string): string => value.split('/').pop() ?? '';

const relativePath = (part: FilePart): string => {
  if (typeof part.filename === 'string' && part.filename) {
    return part.filename;
  }

  const atId = part['@id'];
  if (!isUrl(atId)) {
    return decode(atId);
  }

  return decode(
    lastSegment(URL.canParse(atId) ? new URL(atId).pathname : atId),
  );
};

export const mediaFilePath = (
  cratePath: string,
  part: FilePart,
): string | undefined => {
  const relative = relativePath(part);
  if (!relative) return undefined;

  const filePath = path.join(cratePath, relative);
  const fromCrate = path.relative(cratePath, filePath);
  if (
    fromCrate === '' ||
    fromCrate === '..' ||
    fromCrate.startsWith(`..${path.sep}`) ||
    path.isAbsolute(fromCrate)
  ) {
    return undefined;
  }

  return filePath;
};
