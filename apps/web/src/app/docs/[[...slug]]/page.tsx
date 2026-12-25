import DocsPage, {
  generateMetadata as getDocsMetadata,
  generateStaticParams as getDocsParams,
} from "@modules/documentation/page";

export default DocsPage;
export function generateStaticParams() {
  return getDocsParams();
}
export function generateMetadata(props: PageProps<"/docs/[[...slug]]">) {
  return getDocsMetadata(props);
}
