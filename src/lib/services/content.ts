import { seedAnnouncements, seedEvents, seedNews } from "@/data/company";
import { seedArticles } from "@/data/knowledge";
import { seedTeams } from "@/data/people";
import type { Announcement, CalendarEvent, KbArticle, NewsItem, Team } from "@/data/types";
import { todayKey } from "@/lib/dates";

// Read-only content. Generated per day so its dates stay relative to today.
interface Content {
  day: string;
  teams: Team[];
  articles: KbArticle[];
  announcements: Announcement[];
  news: NewsItem[];
  events: CalendarEvent[];
}

let cache: Content | null = null;

export function getContent(): Content {
  const day = todayKey();
  if (!cache || cache.day !== day) {
    cache = {
      day,
      teams: seedTeams(),
      articles: seedArticles(),
      announcements: seedAnnouncements(),
      news: seedNews(),
      events: seedEvents(),
    };
  }
  return cache;
}
