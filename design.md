# OpenClaw Design System

## Brand
- Name: OpenClaw
- Tagline: The agentic AI operating system
- Vibe: Cursor + ChatGPT + Zapier + Perplexity — precision, speed, intelligence

## Colors
```css
--bg-base: #0a0a0a          /* near-black */
--bg-surface: #111111        /* card / panel */
--bg-elevated: #1a1a1a       /* popover / elevated card */
--bg-overlay: #222222        /* borders, dividers */
--text-primary: #f0f0f0      /* headings */
--text-secondary: #888888    /* body, labels */
--text-muted: #555555        /* placeholders */
--accent-blue: #3b82f6       /* primary accent */
--accent-blue-dim: #1d4ed8   /* hover */
--accent-purple: #8b5cf6     /* secondary accent */
--accent-green: #22c55e      /* success */
--accent-red: #ef4444        /* destructive */
--accent-yellow: #f59e0b     /* warning */
```

## Typography
- Display: Geist (Google Fonts fallback: system-ui)
- Mono: Geist Mono (code blocks, IDs, keys)
- Scale: 11px / 12px / 13px / 14px / 16px / 20px / 24px / 32px / 48px / 64px
- Weights: 400 (body), 500 (medium), 600 (semibold), 700 (bold)

## Layout
- Sidebar: 240px fixed left (collapsible to 56px)
- Content: flex-1, max-width varies per page
- Chat: max-width 720px centered
- Header: 48px fixed top (within content area)
- Grid: 8px base unit

## Components Style
- Cards: bg #111, border 1px #222, radius 8px, no shadow
- Buttons: flat, no rounded pill except tags
  - Primary: bg #3b82f6, text white, hover #2563eb
  - Secondary: bg #1a1a1a, text #f0f0f0, border 1px #333, hover #222
  - Ghost: transparent, text #888, hover text #f0f0f0
  - Destructive: text #ef4444, hover bg #1a0505
- Inputs: bg #111, border 1px #333, text #f0f0f0, focus ring #3b82f6
- Badges: inline-flex, small, rounded-full, various accent colors
- Dividers: 1px #1e1e1e

## Motion
- Page transitions: fade + slight slide (150ms)
- Sidebar items: hover bg transition 80ms
- Modal: scale from 0.96 + opacity (150ms)
- Streaming text: appears char by char with cursor blink

## Icons
- Library: lucide-react
- Size: 16px default, 20px for sidebar, 14px for inline

## Patterns
- Noise texture overlay on hero sections (subtle)
- Gradient mesh blobs on landing (very muted)
- Monochrome screenshots in dark UI frames
- Tight information density (Linear-like)
- Command palette (Cmd+K) — full width modal, dark glass
