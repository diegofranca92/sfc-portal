import {
  getHomepageAutoplay,
  getHomepageBanners,
} from "@/lib/data/homepage-banners";

import { HeroCarousel } from "./hero-carousel";

export async function HeroSection() {
  const [banners, autoplay] = await Promise.all([
    getHomepageBanners(),
    getHomepageAutoplay(),
  ]);

  return (
    <HeroCarousel
      banners={banners}
      autoplay={autoplay}
    />
  );
}