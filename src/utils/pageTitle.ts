import { storyLabel, type Book } from '../data/books'

export const SITE_TITLE = 'Library - 名作を、いまの言葉で'

export function pageTitle(book: Book, isStory: boolean): string {
  return `${book.title} ${isStory ? storyLabel(book) : '感想'} | Library`
}
