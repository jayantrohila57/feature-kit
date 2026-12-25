import KitPage, { getKitMetadata, getKitParams } from "@modules/documentation/kit";

export const dynamicParams = false;

export function generateStaticParams() {
  return getKitParams();
}

export function generateMetadata(props: PageProps<"/kits/[name]">) {
  return getKitMetadata(props);
}

export default KitPage;
