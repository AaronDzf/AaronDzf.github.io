# Aaron Dai — Personal Website

Personal portfolio site built with React and Material UI showcasing background info, an experience timeline, and featured projects.

## Structure

- `src/data/` — Editable site content (profile bio, social links, experience timeline, navigation & project links)
- `src/theme/` — Material UI theme configuration (`siteTheme.js`)
- `src/styles/` — Global stylesheet (`global.css`)
- `src/hooks/` — Reusable React hooks (`useScrollToHash`, `useWindowWidth`)
- `src/utils/` — Shared helper utilities (`importImages`)
- `src/components/` — Reusable UI building blocks grouped into `common/`, `layout/`, and `media/`
- `src/pages/` — Route-level pages (`Home`, `BurnRate`, `CapstoneDesign`, `FatalityPredictor`), each co-located with its own subcomponents, data, and styles
- `src/Assets/` — Static images and PDF report

## Scripts

- `npm run dev` / `npm start` — Run the development server on port 3000
- `npm run build` — Build the production bundle into `build/`
- `npm run lint` — Run ESLint across `src/`
- `npm test` — Run the Jest test suite
