import { getImage } from "astro:assets";
import dayNightPoster from "@/assets/images/day-night-poster.avif";
import { DAY_NIGHT_VIDEO } from "@/lib/media";

export async function getDayNightPoster() {
  return getImage({
    src: dayNightPoster,
    width: DAY_NIGHT_VIDEO.posterWidth,
    format: DAY_NIGHT_VIDEO.posterFormat,
  });
}
