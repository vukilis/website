# VUKILIS BRAIN — SYSTEM SPECIFICATION & RULES

This document is the single source of truth for generating MDX content for `vukilis.com`, covering technical blog posts, yerbamate reviews, and IT, design, and music projects. Schemas are enforced by `src/content.config.ts`; scaffolds live in `main.sh`.

---

## BLOG MDX SPECIFICATION

### 1. BLOG FRONTMATTER SCHEMA

Every post must start with valid YAML frontmatter strictly formatted as follows:

```yaml
---
title: "Descriptive Post Title"
url: /post-slug
pubDate: 2026-10-29T12:00:00+02:00
lastmod: 2026-10-29T12:00:00+02:00
draft: false
license: "MIT"
description: "A concise 1-sentence summary for SEO and cards (max ~160 chars)."
tags: [linux, gaming, proton]
categories: [Linux]
share:
  enable: true
  link: true
  twitter: true
  reddit: true
  bluesky: true
  hackernews: true
---
```

#### General Naming & Formatting Rules
* **`title`**: Sentence case, concise, no markdown tags.
* **`url`**: Lowercase kebab-case slug prefixed with a slash (`/slug-name`).
* **`pubDate` / `lastmod`**: Standard ISO 8601 timestamp with explicit timezone offset (`YYYY-MM-DDTHH:MM:SS+TZ`).
* **`tags`**: Lowercase kebab-case array (`[linux, steam-deck, nvidia]`). Avoid overly generic tags.
* **`categories`**: Must contain EXACTLY ONE single most relevant Title Case category string (e.g., `[Linux]`, `[DevOps]`, `[Homelab]`, `[Gaming]`, `[Security]`, `[Networking]`, or `[Other]`). Never include multiple categories.
---

### 2. FILE & ASSET NAMING CONVENTIONS

```text
src/
├── assets/images/YYYY/slug/
│   ├── cover.webp
│   └── screenshot-01.webp
└── content/blog/YYYY/
    └── slug.mdx
```

* **Blog Path**: `src/content/blog/YYYY/slug.mdx` (matches `pubDate` year and frontmatter `url`).
* **Cover Asset**: `src/assets/images/YYYY/slug/cover.webp` (WebP format required).
* **Inline Assets**: `src/assets/images/YYYY/slug/descriptive-name.webp`.

---

### 3. MDX IMPORTS & ASTRO COMPONENTS

Place Astro imports immediately after the frontmatter closing `---`:

```mdx
import { Image } from 'astro:assets';
import coverImg from '../../../assets/images/YYYY/slug/cover.webp';

<Image
  src={coverImg}
  alt="Descriptive accessibility text"
  widths={[640, 960, 1280, 1600]}
  sizes="(max-width: 768px) 100vw, 900px"
  formats={['avif', 'webp']}
  quality={80}
  loading="lazy"
/>
```

---

### 4. CODE BLOCKS & CALLOUTS

#### Expressive Code Syntax
Annotate fenced code blocks for custom frames and titles:

````markdown
```bash frame="terminal" title="Install Package"
sudo pacman -S ollama
```
````

* **Supported Languages**: `bash`, `ini`.

#### Admonitions
Use bolded blockquotes for callouts:

```markdown
> **Note:** Configuration reloads automatically on boot.
> **Warning:** Modifying EFI bootloader entries requires root privileges.
```

---

### 5. TONE & WRITING STYLE

1. **Perspective**: Practical, hands-on first-person ("On my setup...", "I keep my config in...").
2. **No AI Padding**: Do not use "In today's digital world...", "In conclusion...", or marketing hype.
3. **Imperative Steps**: Use direct instructions ("Run...", "Edit...", "Configure...").
4. **Sign-off**: Concise conclusion ending with a thematic callout (e.g., **Happy Ricing!**).

### 6. Ideas Folder Workflow

#### Source Files

Located at `ideas/*.txt` with format:

```text
Title: Ollama Installation on Linux
Key points:
- 
-
-
```

#### Processing Rules

1. **Read idea file** → extract title and key points
2. **Generate slug** from title: lowercase, kebab-case, max 60 chars
3. **Determine year** from current date (or target pubDate)
4. **Create frontmatter** using today's date in CEST/CET
5. **Draft content** following structure template
6. **Create cover image** placeholder or generate prompt
7. **Save as** `src/content/blog/YYYY/slug.mdx`
8. **Move idea file** to `ideas/archive/`

### 7. Quality Checklist (Pre-Publish)

- [ ] Frontmatter complete and valid per schema
- [ ] Cover image imported and displayed
- [ ] All images have descriptive `alt` text
- [ ] Code blocks have correct language annotations
- [ ] No broken internal/external links
- [ ] Headings follow H2→H3 hierarchy
- [ ] Callouts use `> **Label:**` format
- [ ] Tables use GFM syntax with header row
- [ ] Mermaid diagrams render (if used)
- [ ] Description ≤160 chars, includes keyword
- [ ] Tags lowercase, kebab-case, relevant
- [ ] Categories Title Case, from approved list
- [ ] `pubDate` timezone matches author location (CEST/CET)
- [ ] `lastmod` = `pubDate` for new posts
- [ ] `draft: false`
- [ ] License specified
- [ ] Conclusion section present

### 8. Generation Prompt Template

When generating a new post from an idea file, use this prompt structure:

> **Input**: `ideas/<topic>.txt`
> **Output**: `src/content/blog/YYYY/slug.mdx`
> 
> Create a technical blog post following `vukilis-brain.md` specification.
> - Use the idea file's key points as section outline
> - Write in the established voice: technical, imperative steps, personal experience
> - Include cover image import (use placeholder path if image not ready)
> - Add realistic frontmatter with today's date in CEST/CET
> - Include if needs code block with `frame="terminal"`
> - Add troubleshooting table if applicable
> - End with conclusion and "Happy [topic]!" sign-off

---

## YERBAMATE MDX SPECIFICATION

### 9. YERBAMATE FRONTMATTER SCHEMA

Every yerbamate review must start with valid YAML frontmatter strictly formatted as follows:

```yaml
---
name: "Product Name"
category: "yerba"          # or "calabaza" or "bombilla" or "thermos
image: "https://assets.vukilis.com/mates/product_cover.webp"
rating: "4"                # 1-5 as string
type: "Product Type"       # e.g., "Argentine 🇦🇷", "Glass", "Wood", "Filtro de Resorte", "Filtro de Cuchara"
pubDate: 2025-10-01
# Optional detailed ratings (yerba only)
complexity: "3"
body: "3"
durability: "4"
effect: "4"
level: "2"
---
```

#### Category Rules
* **`category`**: Must be exactly one of: `yerba`, `calabaza`, `bombilla`, `thermos`
* **`type`**: Descriptive product type with emoji flag for yerba origins
* **`rating`**: String "1" through "5"
* **`pubDate`**: Date only format (YYYY-MM-DD), no timezone
* **Optional yerba ratings**: `complexity`, `body`, `durability`, `effect`, `level` (strings "1"-"5")

---

### 10. FILE & ASSET NAMING CONVENTIONS (YERBAMATE)

```text
src/
├── assets/images/mates/
│   ├── product_name.webp
│   └── product_name_2.webp
└── content/yerbamate/
    └── product-slug.mdx
```

* **Review Path**: `src/content/yerbamate/slug.mdx` (kebab-case from product name)
* **Image Assets**: `src/assets/images/mates/descriptive-name.webp` (WebP format required)
* **Cover Image**: External URL in frontmatter `image` field pointing to `https://assets.vukilis.com/mates/`

---

### 11. MDX IMPORTS & ASTRO COMPONENTS (YERBAMATE)

Place Astro imports immediately after the frontmatter closing `---`:

```mdx
import { Image } from 'astro:assets';
import productImg1 from '../../assets/images/mates/product_name.webp';
import productImg2 from '../../assets/images/mates/product_name_2.webp';

<Image
  src={productImg1}
  alt="Product Name"
  widths={[640, 960, 1280, 1600]}
  sizes="(max-width: 768px) 100vw, 900px"
  formats={['avif', 'webp']}
  quality={80}
  loading="lazy"
/>
```

* Use relative imports from `../../assets/images/mates/`
* Image component configuration identical to blog posts
* Multiple images supported with flex container wrapper when needed

---

### 12. CONTENT STRUCTURE & WRITING STYLE (YERBAMATE)

1. **Perspective**: Personal, hands-on first-person reviews ("I tried...", "For me...", "This is my favorite...")
2. **Format**: Direct experience notes with descriptive tasting/usage observations
3. **Sections**: Use `###` headings for special preparations (Tereré, Cold Brew) or important notes
4. **Callouts**: Use bold inline for emphasis: **Best for**: ..., **Cleaning tip**: ..., **This is my favorite** 🧉
5. **No AI Padding**: No marketing fluff, no generic intros/conclusions
6. **Ending**: Close with the final `<Image />` component displaying the product

---

### 13. YERBAMATE IDEAS FOLDER WORKFLOW

#### Source Files

Located at `ideas/yerbamate/*.txt` with format:

```text
Name: Taragüí Con Palo
Category: yerba
Type: Argentine 🇦🇷
Rating: 4
Complexity: 3
Body: 3
Durability: 4
Effect: 4
Level: 2
Key points:
- Classic golden mean with stems (palo), less intense than sin palo
- Low foam when poured, clean prep experience
- Great healthy swap for coffee with solid energizing kick
- Compare to Mañanita: more bitter but still hits the sweet spot
- Tried as Tereré with lemon: keeps classic taste, low foam, tasty
```

#### Processing Rules

1. **Read idea file** → extract product details and key points
2. **Generate slug** from name: lowercase, kebab-case, max 60 chars
3. **Create frontmatter** using provided fields per Yerbamate schema
4. **Draft content** following experiential style template
5. **Create image assets** or generate prompts for `src/assets/images/mates/`
6. **Save as** `src/content/yerbamate/slug.mdx`
7. **Move idea file** to `ideas/yerbamate/archive/`

#### Example: `ideas/yerbamate/taragui-con-palo.txt`

```text
Name: Taragüí Con Palo
Category: yerba
Type: Argentine 🇦🇷
Rating: 4
Complexity: 3
Body: 3
Durability: 4
Effect: 4
Level: 2
Key points:
- Classic golden mean with stems (palo), less intense than sin palo
- Low foam when poured, clean prep experience
- Great healthy swap for coffee with solid energizing kick
- Compare to Mañanita: more bitter but still hits the sweet spot
- Tried as Tereré with lemon: keeps classic taste, low foam, tasty
```

---

### 14. YERBAMATE QUALITY CHECKLIST (PRE-PUBLISH)

- [ ] Frontmatter complete with required fields per schema
- [ ] Category is one of: yerba, calabaza, bombilla, thermos
- [ ] Rating is string "1"-"5"
- [ ] PubDate in YYYY-MM-DD format
- [ ] Type field populated with descriptive product type
- [ ] Cover image URL uses `https://assets.vukilis.com/mates/`
- [ ] Local images imported from `../../assets/images/mates/`
- [ ] Image component has correct alt text, widths, formats, quality, loading
- [ ] Content written in first-person experiential style
- [ ] Sections use `###` headings where applicable
- [ ] Bold inline callouts used for tips/best-for/favorites
- [ ] Ends with Image component

---

### 15. GENERATION PROMPT TEMPLATE (YERBAMATE)

When generating a new yerbamate review, use this prompt structure:

> **Input**: Product details (name, category, type, ratings, tasting notes)
> **Output**: `src/content/yerbamate/slug.mdx`
> 
> Create a yerbamate product review following `vukilis-brain.md` specification (Section 9-15).
> - Use provided ratings and product info for frontmatter
> - Write in first-person experiential voice
> - Include personal comparison to other products if applicable
> - Add Tereré or special preparation section if tested
> - Include at least one local Image import and component
> - End with Image component display
> - Use bold inline callouts for **Best for**, **Cleaning tip**, **favorite** etc.
---

## PROJECTS MDX SPECIFICATION

Projects are frontmatter-only entries (no body content is rendered). Each one becomes a card on its listing page. All three collections use kebab-case filenames generated from the title.

### 16. IT PROJECT SCHEMA

Path: `src/content/projects/it/slug.mdx` → listed at `/projects/it/` and `/projects/it/category/<category>/`.

```yaml
---
title: 'Docker Ninja'
description: 'One or two first-person sentences: the problem, what the project does, who it is for.'
image: 'https://assets.vukilis.com/it/project_name.webp'
github: 'https://github.com/vukilis/repo-name'
link: 'https://project-site.example/'
blog: '/blog/YYYY/related-post-slug/'
tags: [docker, compose, homelab, selfhost]
categories: [Web]
featured: false
status: active
draft: false
license: "MIT"
---
```

#### Field Rules
* **Required**: `title`, `description`.
* **`image`**: External WebP on `https://assets.vukilis.com/it/`.
* **`github` / `link` / `blog`**: Optional; omit a field rather than leave it empty. `blog` is a root-relative post URL with trailing slash (`/blog/YYYY/slug/`).
* **`tags`**: Lowercase kebab-case, 3-5 items.
* **`categories`**: 1-2 Title Case values from the ones in use: `Linux`, `Homelab`, `Web`, `Scripts`, `Windows`, `Tool`, `Game`. Every new value creates a new filter and category route; reuse one when it fits.
* **`status`**: `active` (maintained), `normal` (done, works), or `archived` (no longer maintained). Sorting is featured first, then by status.
* **`featured`**: `true` only for flagship projects (keep this list short).

---

### 17. DESIGN PROJECT SCHEMA

Path: `src/content/projects/design/slug.mdx` → gallery at `/projects/design/`.

```yaml
---
cat: [steam, retro]
type: 'WEBP'
year: 2020
pubDate: 2020-06-02
src: 'https://assets.vukilis.com/steam-artwork-name-2020.webp'
cover: 'https://assets.vukilis.com/cover/cover-steam-artwork-name-2020.webp'
title: 'Artwork Title'
draft: false
---
```

Video artwork variant:

```yaml
---
cat: ['music']
type: 'VIDEO'
year: 2026
pubDate: 2026-01-01
id: 'YouTubeVideoId'
cover: 'https://img.youtube.com/vi/YouTubeVideoId/maxresdefault.jpg'
title: 'MATE'
draft: false
---
```

#### Field Rules
* **Required**: `cat`, `type`, `year`, `cover`, `title`, `pubDate`.
* **`type`**: `'WEBP'` (static or animated image, uses `src`) or `'VIDEO'` (YouTube, uses `id`). WEBP items sort before VIDEO.
* **`cat`**: Lowercase filter tags from the ones in use: `steam`, `retro`, `gaming`, `tv`, `music`. Each value becomes a filter button.
* **`year`**: Number (not quoted), matches `pubDate` year.
* **`pubDate`**: Date only (`YYYY-MM-DD`).
* **`src` / `cover`**: External URLs on `https://assets.vukilis.com/`; cover lives under `/cover/` and is prefixed `cover-`. For VIDEO, `cover` is the YouTube `maxresdefault.jpg`.

---

### 18. MUSIC PROJECT SCHEMA

Path: `src/content/projects/music/slug.mdx` → listed at `/projects/music/` (card + modal with lyrics).

```yaml
---
cat: [Top 4]
type: 'VIDEO'
year: 2025
pubDate: 2025-12-26
id: 'YouTubeVideoId'
cover: 'https://img.youtube.com/vi/YouTubeVideoId/maxresdefault.jpg'
title: 'UNO'
description: 'One-line hook taken from the lyrics.'
tags: [Hip-Hop]
duration: '3:15'
lyrics: |
  [Verse 1]
  ...

  [Chorus]
  ...
---
```

#### Field Rules
* **Required**: `cat`, `type`, `year`, `id`, `cover`, `title`, `description`, `pubDate`, `lyrics`.
* **`type`**: Always `'VIDEO'`.
* **`cat`**: Filter groups from the ones in use: `Top 4` (highlighted tracks, keep it to four), `Srb/Esp` (Serbian/Spanish mixed). Use `[]` when none apply.
* **`tags`**: Genre in Title Case (`Hip-Hop`, `Rap`, `Synthwave`, `Reggae`, `Pop Rap`, `Electro House`, `Rock Nacional de Argentina`, ...).
* **`description`**: Short hook line in the song's language, usually a lyric.
* **`duration`**: `'M:SS'` string.
* **`lyrics`**: YAML block scalar (`|`) indented two spaces, sections labeled `[Intro]`, `[Verse N]`, `[Prechorus]`, `[Chorus]`, `[Bridge]`, `[Outro]`, blank line between sections. Keep the original language and spelling (Serbian Latin with diacritics, Spanish); never translate or "correct" lyrics.
* **No `draft` field**: music entries are always published; do not add a file until the track is out.

> **Note:** A track that also has a video artwork gets a matching `src/content/projects/design/slug.mdx` with `type: 'VIDEO'` and `cat: ['music']`, using the same YouTube `id`.

---

### 19. PROJECTS IDEAS WORKFLOW

Source files at `ideas/projects/{it,design,music}/*.txt`:

```text
Kind: music
Title: UNO
Year: 2025
YouTube: Ot6Rp_rts7A
Genre: Hip-Hop
Duration: 3:15
Cat: Top 4
Lyrics:
[Chorus]
...
```

For IT projects, provide `Title`, `Description` notes, `GitHub`, `Link`, `Blog`, `Tags`, `Category`, `Status`. For design, provide `Title`, `Year`, `Type`, `Cat`, and the asset URL or YouTube id.

#### Processing Rules

1. **Read idea file** → map fields to the matching schema (Section 16, 17, or 18)
2. **Generate slug** from title: lowercase, kebab-case, max 60 chars
3. **Check for an existing file** with the same slug; never overwrite
4. **Save as** `src/content/projects/<kind>/slug.mdx`
5. **Move idea file** to `ideas/projects/archive/`

### 20. PROJECTS QUALITY CHECKLIST

- [ ] Frontmatter matches the schema for its collection
- [ ] Filename is kebab-case and has no spaces
- [ ] External images use `https://assets.vukilis.com/` (or YouTube thumbnail for videos)
- [ ] `cat` / `categories` reuse existing values unless a new filter is intended
- [ ] IT: `status` is `active`, `normal`, or `archived`; empty link fields are omitted
- [ ] Design: `year` is a number and matches `pubDate`
- [ ] Music: lyrics block is indented and section-labeled; `duration` is `M:SS`
- [ ] `pnpm build` passes
