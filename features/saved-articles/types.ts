/** The conversion result as it was when saved. Mirrors the converter's page shape. */
export type ArticleSnapshot = {
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  wordCount: number;
  markdown: string;
};

export type SavedArticle = ArticleSnapshot & {
  id: string;
  /** ISO timestamp of the latest save. */
  savedAt: string;
};
