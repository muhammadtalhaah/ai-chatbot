# Architecture Reference

Load this file for import rules, page/module patterns, feature boundaries, or architecture decisions.

## Import Direction Rules

Enforce one-way imports as a strong guideline, not a locked vault. Break the rule only when the existing app already does so or the user explicitly asks.

Preferred dependency flow:

```txt
app -> routes -> pages -> components/hooks/services/api/context/config/types/utils
```

Rules:

1. A feature/page must not import private internals from another feature/page.
2. Feature/page folders may import from shared folders.
3. Shared folders must not import from feature/page folders.
4. Use public `index.js` barrel exports at folder boundaries.
5. Create barrel exports for shared folders and major modules.
6. Avoid deep imports across module boundaries.
7. Keep circular dependencies out of the codebase.

Good:

```js
import { getProducts } from "@/api";
import { ROUTE_KEYS } from "@/config";
import { AppButton, AppCard } from "@/components/shared";
```

Avoid:

```js
import AppButton from "@/components/shared/AppButton/AppButton";
import { somePrivateHelper } from "@/pages/productCatalog/hooks/useProductFilters";
```

## Page and Module Rules

Pages are containers. They may coordinate hooks, route params, query state, services, and presentational components.

A page module may contain:

```txt
pages/
  productCatalog/
    ProductCatalogPage.jsx
    actions.js
```

Use `actions.js` inside the same module folder for page-specific workflow functions that coordinate hooks, services, and side effects.

Use `actions.js` for flows such as submit, delete, export, bulk update, wizard transitions, or other multi-step page actions.

Do not move module-specific behavior into global utilities unless it is genuinely reusable across modules.

Do not import another module's private hooks, private helpers, or internal components. If cross-module reuse is needed, promote the code to a shared area or expose it through a public module export.

## Existing Architecture Rule

For existing projects, follow the current structure first. Apply this architecture gradually only to touched files unless the user requests migration.