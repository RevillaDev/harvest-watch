import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";

import { type NewsSourceBlock, selectLatestNews } from "./application/select-latest-news";

const LATEST_NEWS_WINDOW_IN_DAYS = 14;
const LATEST_NEWS_MAXIMUM_ITEMS = 8;

const clock = createSystemClock();

export function getLatestNews(sources: readonly NewsSourceBlock[]) {
  return selectLatestNews({
    sources,
    today: clock.today(),
    windowInDays: LATEST_NEWS_WINDOW_IN_DAYS,
    maximumItems: LATEST_NEWS_MAXIMUM_ITEMS,
  });
}
