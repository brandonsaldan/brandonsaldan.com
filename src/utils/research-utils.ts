import type { CollectionEntry } from 'astro:content';

export const formatResearchDate = (date: Date) =>
    new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);

export const isBook = (paper: CollectionEntry<'research'>) => paper.data.paperType === 'Book';

export const researchNoun = (paper: CollectionEntry<'research'>) => (isBook(paper) ? 'book' : 'paper');

export function researchCitation(paper: CollectionEntry<'research'>) {
    const { title, publishDate, doi } = paper.data;
    const year = publishDate.getUTCFullYear();
    if (isBook(paper)) return `Saldan, B. M. (${year}). ${title}. https://doi.org/${doi}`;
    return `Saldan, B. (${year}). ${title}. https://doi.org/${doi}`;
}

export function researchBibTeX(paper: CollectionEntry<'research'>) {
    const { title, publishDate, doi, repositories, paperType, publisher, publishPlace } = paper.data;
    const escape = (value: string) => value.replace(/[\\{}%&_$#~^]/g, (character) => {
        if (character === '\\') return '\\textbackslash{}';
        if (character === '~') return '\\textasciitilde{}';
        if (character === '^') return '\\textasciicircum{}';
        return `\\${character}`;
    });
    const key = `saldan${publishDate.getUTCFullYear()}${paper.id.replaceAll('-', '')}`;

    if (isBook(paper)) {
        return `@book{${key},
  author = {Saldan, Brandon M.},
  title = {${escape(title)}},
  year = {${publishDate.getUTCFullYear()}},${publisher ? `\n  publisher = {${escape(publisher)}},` : ''}${publishPlace ? `\n  address = {${escape(publishPlace)}},` : ''}
  doi = {${doi}},
  url = {https://doi.org/${doi}},
  note = {Repository record: ${repositories.kcworks}}
}
`;
    }

    return `@misc{${key},
  author = {Saldan, Brandon},
  title = {${escape(title)}},
  year = {${publishDate.getUTCFullYear()}},
  doi = {${doi}},
  url = {https://doi.org/${doi}},
  howpublished = {KCWorks},
  note = {${escape(paperType)}. University of North Carolina at Charlotte. Repository record: ${repositories.kcworks}}
}
`;
}
