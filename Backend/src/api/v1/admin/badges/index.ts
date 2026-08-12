export { badgesRoutes } from "./routes.js"
// Additive: exposes the existence-check other modules (e.g. products'
// validateReferences) need without reaching into BadgeModel directly.
export { findBadgeById } from "./repository.js"
