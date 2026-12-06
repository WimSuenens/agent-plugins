// The static paths of the component pages below Home.
import { getModel } from "./pages.mjs";
export function componentPaths(componentKeys) {
  const model = getModel({ componentKeys });
  return model.routes()
    .filter((slug) => slug !== "" && model.entry(slug).source === "component")
    .map((slug) => ({ params: { component: slug }, props: { slug } }));
}
