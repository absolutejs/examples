# @absolutejs/crm example

One page per framework (React / Vue / Svelte / Angular / HTML / HTMX) demonstrating the same CRM lead-capture flow against `@absolutejs/crm`. Backend wires a stub adapter so the example runs without real Salesforce/HubSpot credentials.

```bash
bun install
bun dev
```

Visit `http://localhost:3000` for the framework picker. Each page submits to the same backend, which writes through the CRM runtime → local entity store. The "Recent contacts" panel polls the local store so you can see writes land in real time.

## What the example demonstrates

- `createCRMRuntime` wiring with `localEntityStore` enabled (bidirectional sync activated)
- A custom stub `CRMAdapter` so the example is self-contained
- `createVoiceLeadCapturePathway`-style flow but as a plain HTML form per framework
- Shared brand styles in `src/frontend/styles/indexes/crm-demo.css`
- Shared types + framework metadata in `src/shared/demo.ts`

## Compiled HTML and HTMX smoke check

Start the compiled server in an empty directory. Visit `/htmx` and `/html` and submit a different lead on each page. Both pages should load the built stylesheet, keep the form visible and display the new contact without a reload. The HTMX script is bundled from the installed package. Requests to `/api/recent-contacts` with `HX-Request: true` receive escaped HTML fragments. Other requests receive JSON.

This check passed in Chromium on Linux x64 for JIT, standalone AOT and shared AOT with the local Bun 1.5 candidate, AbsoluteJS a76df54d and Elysia 2.0.0-rc.1. These were disposable test dependencies. The example retains its original lockfile.

## Angular SSR and polling

Contact polling starts in the browser. During server rendering there is no browser origin for the relative API URL. To check a compiled server, request `/angular` directly and verify that it contains the lead capture form with no unhandled rejection in the server log. In a browser, verify two successful requests to `/api/recent-contacts` over six seconds, then submit a lead and check that it appears in the list.

This passed in Chromium against the Linux JIT build with AbsoluteJS 5725b6f8 and Elysia 2.0.0-rc.1. The example also passed its locked build and typecheck.

## Production browser checks

Visit each framework route directly, wait for contacts to load and submit a different sample lead on each page. Check that the stylesheet stays applied after hydration, the request contains the entered email, and the new contact appears without a page reload. Check the server log for failed requests during rendering.

The React page renders a complete document so hydration preserves the head. Svelte adds the supplied stylesheet in `<svelte:head>`. In a compiled build, the generated Vue and Svelte indexes must load the same versioned vendor modules as their page chunks. A split runtime can leave Vue fields empty or cause Svelte to report `effect_orphan`.
