type Linked = { '@id'?: string; filename?: string | string[] };

export type AnnotationLinks = {
  hasAnnotation?: Linked[];
  annotationOf?: Linked[];
};

const refs = (value: unknown): Linked[] =>
  [value ?? []]
    .flat()
    .filter(
      (target): target is Linked =>
        typeof (target as Linked | null)?.['@id'] === 'string',
    )
    .map((target) => {
      const filename = [target.filename ?? []].flat()[0];

      return {
        '@id': target['@id'],
        ...(filename && { filename }),
      };
    });

export const annotationLinks = (part: {
  hasAnnotation?: unknown;
  annotationOf?: unknown;
}): AnnotationLinks => {
  const hasAnnotation = refs(part.hasAnnotation);
  const annotationOf = refs(part.annotationOf);

  return {
    ...(hasAnnotation.length > 0 && { hasAnnotation }),
    ...(annotationOf.length > 0 && { annotationOf }),
  };
};
