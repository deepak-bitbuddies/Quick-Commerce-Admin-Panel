export { adminCategoriesRoutes, publicCategoriesRoutes } from "./routes.js"
export { CatalogNodeModel, type CatalogNodeDocument } from "./model.js"
export { CatalogNodeStatus, CatalogNodeType } from "./enums.js"
// Additive: exposes the existence-check other modules (e.g. products'
// validateReferences) need without reaching into CatalogNodeModel directly.
export { findCatalogNodeById } from "./repository.js"
export * from "./dto.js"
export * from "./service.js"
