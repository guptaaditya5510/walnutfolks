# Voice Agent Analytics

A simple dashboard to track and visualize call analytics for voice agents. Built with React and TypeScript.

## What it does

This dashboard shows various metrics about voice agent calls - things like call volume, response times, success rates, etc. You can view the data in charts, and for one of the charts (response time), you can actually edit the values and save them. Your custom values get saved to Supabase so they persist when you come back.

## Getting started

First, install the dependencies:

```bash
npm install
```

You'll need a Supabase account to save your custom chart values. If you don't have one, sign up at supabase.com (it's free). Once you have a project:

1. Open the SQL Editor in your Supabase dashboard
2. Copy and paste the contents of `supabase-setup.sql` and run it
3. Grab your project URL and anon key from Settings > API

Create a `.env` file in the root directory:

```
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Then start the dev server:

```bash
npm run dev
```

The app will work without Supabase too - you just won't be able to save your custom values. The charts will still display with the default data.

## How to use

When you open the dashboard, you'll see four charts with some sample data. The "Average Response Time" chart has an "Edit Values" button. Click it, enter your email, and you can modify the values. Hit save and they'll be stored. Next time you visit with the same email, your saved values will load automatically.

## Tech stack

- React 19
- TypeScript
- Vite
- Recharts for the charts
- Supabase for data persistence

## Project structure

The code is pretty straightforward:
- `src/components/` - React components (charts, modals, etc.)
- `src/lib/` - Supabase client setup
- `src/App.tsx` - Main app component

## Building for production

```bash
npm run build
```

The output will be in the `dist` folder. You can deploy this to any static hosting service like Vercel, Netlify, or GitHub Pages.
