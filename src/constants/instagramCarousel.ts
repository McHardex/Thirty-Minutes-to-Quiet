/**
 * Instagram feed carousel stills — 1080×1350 (4:5), one slide per still.
 * Muse may overlay captions in Instagram; these are brand-safe source plates.
 */
export const INSTAGRAM_CAROUSEL_WIDTH = 1080;
export const INSTAGRAM_CAROUSEL_HEIGHT = 1350;

export const INSTAGRAM_CAROUSEL_COMPOSITION_ID_PREFIX = "InstagramCarousel";

export const instagramCarouselCompositionId = (slug: string): string =>
  `${INSTAGRAM_CAROUSEL_COMPOSITION_ID_PREFIX}-${slug}`;

export const INSTAGRAM_CAROUSEL_SLIDE_COUNT = 4;