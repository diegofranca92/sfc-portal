import { getHomepageBanners } from "@/lib/data/homepage-banners";
import { HeroCarousel } from "./hero-carousel";

export async function HeroSection() {
  const banners = await getHomepageBanners();

  return <HeroCarousel banners={banners} />;
}