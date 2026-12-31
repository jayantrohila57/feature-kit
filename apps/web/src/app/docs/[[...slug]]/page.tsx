import DocsPage, {
  generateMetadata as getDocsMetadata,
  generateStaticParams as getDocsParams,
} from "@modules/documentation/page";

export default DocsPage;
export function generateStaticParams() {
  return getDocsParams().filter(
    ({ slug }) =>
      slug[0] !== "plugins" &&
      slug[0] !== "components" &&
      !(
        slug[0] === "kits" &&
        (slug[1] === "field-kit" ||
          slug[1] === "form-kit" ||
          slug[1] === "shell-kit" ||
          slug[1] === "action-kit" ||
          slug[1] === "uploader-kit" ||
          slug[1] === "filter-kit" ||
          slug[1] === "pagination-kit" ||
          slug[1] === "listing-kit" ||
          slug[1] === "breadcrumbs-kit")
      ),
  );
}
export function generateMetadata(props: PageProps<"/docs/[[...slug]]">) {
  return getDocsMetadata(props);
}
