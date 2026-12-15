import { searchPlaces } from "~/features/region-profile/composition.server";

import type { Route } from "./+types/place-search";

export async function loader({ request }: Route.LoaderArgs) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  return { entries: await searchPlaces({ query }) };
}
