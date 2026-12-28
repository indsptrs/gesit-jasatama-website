import { en } from './en';
import { id } from './id';
import type { Content, Lang } from './types';

const contents: Record<Lang, Content> = { id, en };

export const getContent = (lang: Lang) => contents[lang];
