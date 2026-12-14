import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

// The same file-based routes Remix used: app/routes/*.tsx.
export default flatRoutes() satisfies RouteConfig;
