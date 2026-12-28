/** The workspace owner is the install destination, independent of the catalog scope. */
export function pluginRegistry(plugins) {
  const ids = new Set();
  const items = plugins.flatMap(
    ({ id, title, description, dependencies, packages, legacy, source = "plugin" }) => {
      if (
        typeof id !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
        id.endsWith("-workspace") ||
        ids.has(id) ||
        !["field", "plugin"].includes(source) ||
        (source === "field" && legacy) ||
        !title ||
        !description ||
        !Array.isArray(dependencies) ||
        !dependencies.some((dep) => dep.startsWith("@feature-kit/field-"))
      ) {
        throw new Error(`Invalid or duplicate plugin: ${id}`);
      }
      ids.add(id);
      return ["single", "monorepo"].map((layout) => {
        const suffix = layout === "single" ? "" : "-workspace";
        const base = layout === "single" ? "~/src/features/field-kit" : "~/src";
        return {
          name: `field-${id}${suffix}`,
          type: "registry:block",
          title,
          description,
          ...(packages?.length ? { dependencies: packages } : {}),
          registryDependencies: dependencies.map((dep) =>
            dep.startsWith("@feature-kit/") ? dep + suffix : dep,
          ),
          files: (source === "field"
            ? [`fields/field-${id}.tsx`]
            : [`plugins/${id}.tsx`, ...(legacy ? [`fields/field-${id}.tsx`] : [])]
          ).map((file) => ({
            path: `src/${file}`,
            type: "registry:component",
            target: `${base}/${file}`,
          })),
          meta: {
            featureKit: {
              kit: "field-kit",
              role: "plugin",
              layout,
              pluginId: id,
              collection: "field-plugins",
            },
          },
        };
      });
    },
  );
  return { name: "feature-kit-plugins", homepage: "https://feature-kits.vercel.app", items };
}
