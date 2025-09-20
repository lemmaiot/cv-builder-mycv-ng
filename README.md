

# Run and deploy your AI Studio app


## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the Gemini/AI API key in an environment file. The project expects an API key in `process.env.API_KEY` at runtime. Create a `.env.local` (or use your deployment platform's env settings) with a line like:

   `API_KEY=your_gemini_api_key_here`

   Note: older README references `GEMINI_API_KEY` — the code (`services/geminiService.ts`) reads `process.env.API_KEY`.
3. Run the app:
   `npm run dev`

## What this app does (features)

This AI CV Maker helps users convert an image of an existing CV into a polished, editable, and downloadable CV. Key features:

- Image CV parsing and enhancement: upload a CV image and the AI extracts personal details, work experience, education, skills, and summary. The parsing and enhancement is implemented in `services/geminiService.ts` using the Google GenAI client.
- AI-powered summary generation: generate a concise, professional professional summary tailored to the provided professional title and experience (`generateAISummary`).
- AI-powered experience enhancement: rewrite work experience responsibilities into achievement-oriented, ATS-friendly bullet points (`enhanceExperience`).
- Editable form UI: a full featured form to edit personal info, add/remove work experience, education, skills, referees, and custom sections (`components/CVForm.tsx`).
- Live preview with templates: two built-in templates (Modern and Classic) showing a live preview of the CV (`components/CVPreview.tsx`). You can switch templates and customize primary/accent colors.
- Undo / Redo history for edits: the app keeps a history of edits and allows undo/redo actions.
- Persistent state: CV data and selected template are saved to `localStorage` so work is preserved between sessions.
- Download as PDF: the preview pane can be exported to a high-resolution PDF using `html2canvas` + `jsPDF`.

## How to use

1. Start the dev server: `npm run dev` and open the app in your browser (Vite will show the local URL).
2. Upload an image of an existing CV from the form ('Upload & AI-Enhance CV'). The app will call the AI parsing/enhancement flow and pre-fill fields.
3. Review and edit any fields in the form. Use the "Enhance with AI" button in the summary section to re-generate a career summary.
4. Use "Enhance Responsibilities" on each experience item to rewrite responsibilities into polished bullet points.
5. Switch to the "Design" panel to choose the template (Modern or Classic) and customize colors.
6. Preview the CV and use "Download PDF" in the header to export.

## Environment variables

- `API_KEY` (required in development and production): API key used by `@google/genai` in `services/geminiService.ts`.

If you deploy to a hosting provider (Netlify, Vercel, etc.), add `API_KEY` to your project's environment variables on the platform.

## Developer notes

- Scripts available (from `package.json`):
  - `npm run dev` — Run Vite dev server.
  - `npm run build` — Build production assets.
  - `npm run preview` — Preview the production build locally.
- Key files and directories:
  - `components/CVForm.tsx` — The main editable form and upload UI.
  - `components/CVPreview.tsx` — Two templates (Modern & Classic) used to render the CV preview.
  - `services/geminiService.ts` — AI integration (parsing, summary generation, experience enhancement). This file reads `process.env.API_KEY` and throws if not set.
  - `App.tsx` — App wiring (undo/redo history, file upload handling, PDF export).
  - `types.ts` — TypeScript CV data types used across the app.

## Limitations & safety

- The AI parsing relies on the `@google/genai` model and expects reasonably clear CV images. If the AI cannot parse the image it will throw an error; the UI surfaces this as an alert.
- The project does not currently redact or store API keys — keep your `API_KEY` private and do not commit it to source control.
- Generated content should be reviewed by the user for accuracy and to ensure no sensitive data is exposed.

## Troubleshooting

- If you see "API_KEY environment variable not set" from `services/geminiService.ts`, ensure your `.env.local` or environment is configured and restart the dev server.
- If downloads fail or the PDF looks clipped, try increasing the `scale` in `html2canvas` call (`App.tsx`) or adjust the preview container size.

## License & attribution

This repository is provided as-is. Replace this section with the correct license and attribution for your project.

---

## Deploying to GitHub & Netlify

Follow these steps to push this project to GitHub and deploy it on Netlify.

1. Initialize git (if not already done) and make an initial commit:

```powershell
git init
git add .
git commit -m "Initial commit"
```

2. Create a GitHub repository and add it as a remote, then push:

```powershell
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

3. Configure Netlify:
   - Log in to https://app.netlify.com and click "New site from Git" → GitHub.
   - Select your repository.
   - Set the build settings:
      - Build command: `npm run build`
      - Publish directory: `dist`
   - Add an environment variable named `API_KEY` in Site settings → Build & deploy → Environment → Environment variables and paste your Gemini/GenAI key.
   - Deploy the site.

4. Security note: This project currently calls the AI client from client-side code. To keep your API key secret, consider moving AI calls to server-side code (Netlify Functions) and proxying requests from the client to the function.

## Optional: Netlify Functions scaffold (recommended)

If you'd like, I can scaffold a serverless function that safely calls the GenAI API using `API_KEY` from Netlify environment variables and update the frontend to call that function instead of calling the AI client directly. This protects your key from exposure in client bundles.

