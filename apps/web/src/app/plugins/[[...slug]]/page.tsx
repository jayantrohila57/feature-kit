import DocsPage, {
  generateMetadata as getDocsMetadata,
  generateStaticParams as getDocsParams,
} from "@modules/documentation/page";

type PluginPageProps = { params: Promise<{ slug?: string[] }> };

function sourceProps({ params }: PluginPageProps) {
  return { params: params.then(({ slug = [] }) => ({ slug: ["plugins", ...slug] })) };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getDocsParams()
    .filter(({ slug }) => slug[0] === "plugins")
    .map(({ slug }) => ({ slug: slug.slice(1) }));
}

export function generateMetadata(props: PluginPageProps) {
  return getDocsMetadata(sourceProps(props));
}

export default function PluginPage(props: PluginPageProps) {
  return DocsPage(sourceProps(props));
}
