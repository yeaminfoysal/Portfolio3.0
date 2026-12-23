# YF portfolio

A static, single-page Next.js portfolio. All artwork, styles, and fonts ship with the site. The assistant matches questions locally to curated content. It sends no conversations to an API.

## Local preview

Use Node.js 24 and npm. Run `npm ci` on a new checkout, then `npm run dev` for a development server. For the production version run `npm run build` followed by `npm run start`.

## Personalize the site

Edit [content/portfolio.ts](content/portfolio.ts).

- Replace the starter name, introduction, about text, services, and skills. Set a city and IANA timezone together to display a clock.
- Set a public email to enable mail and copy actions. Add public profiles to `socials`, for example `{ name: 'GitHub', href: 'https://github.com/your-handle' }`. An empty value keeps that link hidden.
- Use only files intended for publication in `public`. Set `portrait` and `resume` to approved paths starting with `/`. The existing local portrait files are excluded from the static export by the postbuild script. A local Next development server can still serve files in `public` directly.
- Replace the three concept projects, including the cover paths and descriptions. Set `concept` to false for actual work. Use `website` and `source` for the live and repository links. The optional `mobileCover` should show the same subject at a smaller size.
- Replace sample milestones with real positions, education, or certifications. Remove the `sample` flag only for verified entries. The assistant omits those marked as samples.
- Update the suggested questions and keywords as needed. Use the palette with Ctrl+K on Windows or Command+K on macOS.

## Verify and publish

Run `npm run typecheck`, `npm run lint`, `npm run build`, and `npm test`. The Playwright tests start a local static server if required. They use installed Chrome on Windows. On other platforms install Chromium with `npx playwright install chromium`.

Set `NEXT_PUBLIC_SITE_URL` to the final origin including https in the hosting build environment for an absolute canonical URL and social preview. Deploy the contents of `out/` at the domain root after rebuilding. No server functions or secret keys are needed.

## Artwork

The YF mark uses inline SVG paths and GSAP. The desktop and touch renderers share the shader for both the solid surface and its wireframe view. The interactive Code Lab displays the actual drawing functions from `sketches/`. Each function takes a position and layer between 0 and 1, a time in radians, and a frequency. The static build embeds its source code with the page.

The original monogram, dashboard graphic, particle system and interactive trefoil are built with SVG, Canvas, and Three.js. See [artwork/PROMPTS.md](artwork/PROMPTS.md) for the source images. The live shader approximates refraction with studio reflections. The static art remains visible with reduced motion or unavailable WebGL.
