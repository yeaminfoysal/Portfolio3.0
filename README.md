# YF portfolio

A static, single-page Next.js portfolio. All artwork, styles, and fonts ship with the site. The assistant matches questions locally to curated content. It sends no conversations to an API.

## Local preview

Use Node.js 24 and npm. Run `npm ci` on a new checkout, then `npm run dev` for a development server. For the production version run `npm run build` followed by `npm run start`.

## Personalize the site

Edit [content/portfolio.ts](content/portfolio.ts).

- Replace the starter name, introduction, about text, services, and skills. Set a city and IANA timezone together to display a clock.
- Set a public email to enable mail and copy actions. Add public profiles to `socials`, for example `{ name: 'GitHub', href: 'https://github.com/your-handle' }`. An empty value keeps that link hidden.
- Use only files intended for publication in `public`. Set `portrait` and `resume` to approved paths starting with `/`. The existing local portrait files are excluded from the static export by the postbuild script. A local Next development server can still serve files in `public` directly.
- Replace entries in `projects` to personalize the six web project examples. The first one gets the large place. The `group` field controls filtering. Set it to `Web apps`, `E-commerce` or `Websites`. Each project shows its `category` and the logos of its `tags`, and a large one adds its `summary`. Use a light accent for `color`. It tints the label, the line drawing of the cover and the case study.
- Put 5:3 website screenshots in `public/projects/` and update `cover`, `alt` and the optional smaller `mobileCover`. Set `concept` to false for actual work. Add `website` and `source` for the live and repository links.
- Replace the totals in `statistics` with whole numbers for clients, projects delivered, and coding hours. The site adds thousands separators and a plus sign. Set `statistics.sample` to `false` when all three totals are ready.
- Edit the two positions in `experience` and the university entry in `education`. Set each entry's `sample` to `false` after replacing it with verified information.
- The three entries in `testimonials` use fictional profiles and generated portraits. Replace the name, role, portrait, quote and highlighted closing sentence together. Get permission to share each quote and photo before setting `sample` to `false`. An empty list hides the section. Setting `profile.email` also enables a feedback link that opens the visitor's email app.
- Change `profile.tools` to update the tech stack and the assistant together. The graph joins each tool to the projects that list it in their `tags`, so spell both the same way. A tag that is missing from `profile.tools` gets a place in the graph too. `thisSite` holds the tags of this site. Clear them to hide it. Adjust the logo map in [components/technology.tsx](components/technology.tsx) for new brands. Unmapped tools get a code icon.
- Update the suggested questions and keywords as needed. Use the palette with Ctrl+K on Windows or Command+K on macOS.

## Verify and publish

Run `npm run typecheck`, `npm run lint`, `npm run build`, and `npm test`. The Playwright tests start a local static server if required. They use installed Chrome on Windows. On other platforms install Chromium with `npx playwright install chromium`.

Set `NEXT_PUBLIC_SITE_URL` to the final origin including https in the hosting build environment for an absolute canonical URL and social preview. Deploy the contents of `out/` at the domain root after rebuilding. No server functions or secret keys are needed.

## Artwork

The YF mark uses inline SVG paths and GSAP. The desktop and touch renderers share the shader for both the solid surface and its wireframe view. The interactive Code Lab displays the actual drawing functions from `sketches/`. Each function takes a position and layer between 0 and 1, a time in radians, and a frequency. The static build embeds its source code with the page.

[About](components/about.tsx) shows one half of the portrait as a photo and the other half as code. In between, the photo breaks into pixels. The characters are the source of [code-portrait.ts](components/code-portrait.ts), which draws them with WebGL 2, and the static build embeds them with the page. The edge follows the mouse or a finger, and the arrow keys move it too. The first sentence of the about text is set large. The words "design" and "code" in it show the whole portrait as a photo or as code. Use a portrait with a transparent background and the face in the middle. The drawing pauses offscreen and with **Pause ambient effects**. Reduced motion keeps it still, and without WebGL it stays a photo.

[Web projects](components/projects.tsx) shows each cover as a line drawing until a light passes over it and turns it into the finished screen. The mouse carries a lens that brings the lines back. [line-drawing.ts](components/line-drawing.ts) draws them from the screenshot itself, so a new cover needs no extra files. The projects glide to new places when the filter changes, and a cover grows into its case study. [morph.ts](components/morph.ts) uses the view transitions of the browser for both. With reduced motion or an older browser, the page changes at once.

[Code to pixels](components/pixels.tsx) follows one card through four layers: HTML, the DOM tree, layout and paint. The stack uses CSS 3D transforms. [layers.ts](components/layers.ts) measures the rendered card to draw its layout boxes and connect each element across the layers. Edit the CSS rule to see which layers run again, or choose a layer to view it flat. The animation pauses offscreen. With reduced motion enabled, the stack stays still and changes appear immediately.

[Pathfinder](components/pathfinder.tsx) animates A* and breadth-first search on the same grid. Drag the mouse or tap a cell to add or remove walls. Keyboard users can move with the arrow keys and press Space to edit. The animation pauses offscreen, and reduced motion shows the result immediately. The [search functions and maze generator](components/pathfinding.ts) run locally.

[Tech stack](components/tech-stack.tsx) joins the technologies to the projects that use them. Hover over a technology or focus it to light up its projects, and select it to keep them lit. Selecting a project opens its case study. The lines swing like strings when the pointer crosses them. [tech-graph.ts](components/tech-graph.ts) orders both groups at build time so that few lines cross. Until something is chosen, the graph shows one project after another. It pauses offscreen, and reduced motion keeps it still.

[What I do](components/services.tsx) takes one card through design, development and motion. Drag its corner or choose a color, and the web page and the moving card take on the new look. Drag the edge of the browser window to see the page lay itself out for a phone, a tablet and a desktop. Drag the handles of the curve to change how the card moves. All handles also work with the arrow keys. A cursor labeled YF demonstrates them until a visitor takes over. It pauses offscreen, and reduced motion leaves it out. The three layouts of the page are in [miniature.ts](components/miniature.ts) and the curves in [easing.ts](components/easing.ts). The first three services get the demos in order, and any others show their text only.

The banner displays a rotating [Three.js trefoil knot](components/knot.ts). Choose Glass, Wireframe or Particles to change its surface. The [shared 3D scene](components/knot-scene.ts) draws light trails around the knot and uses fewer points on touch devices. Pausing freezes the motion while still allowing style changes and rotation by drag or swipe. With reduced motion or unavailable WebGL, the banner shows a static image of the knot. The alternate YF emblem is commented out in the desktop and touch renderers. See [artwork/PROMPTS.md](artwork/PROMPTS.md) for both sets of images.

The technology marks come from Simple Icons and are bundled locally. The orbit trails, commit graph, night sky pictures and graduation cap use inline SVG. The moving wave and rotating wireframes use Canvas 2D. Edit their geometry and speeds in [components/geometry.ts](components/geometry.ts).

Use **Pause ambient effects** in the footer or command palette to stop the decorative loops. The hero rotation, tech stack, What I do, Code Lab, and Code to pixels have their own controls. The hero pause button also freezes its orbit and wave. With reduced motion enabled, the illustrations stay still and the statistics appear at their final values.
