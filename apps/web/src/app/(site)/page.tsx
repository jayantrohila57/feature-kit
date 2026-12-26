import { publicPageMetadata, SITE_DESCRIPTION, SITE_NAME } from "@modules/website/brand";

export { default } from "@modules/website/home";

export const metadata = publicPageMetadata({
  path: "/",
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  absoluteTitle: true,
});
