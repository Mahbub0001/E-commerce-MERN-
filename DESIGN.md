---
name: NovaMart
description: Thoughtful hardware and lifestyle essentials for modern living
colors:
  primary: "#2541E5"
  primary-hover: "#1D35C7"
  accent-ember: "#D95D24"
  neutral-canvas: "#F5F5F7"
  neutral-surface: "#FFFFFF"
  neutral-subtle: "#EBEBED"
  neutral-border: "#E0E0E5"
  ink: "#06060A"
  ink-secondary: "#4F5160"
  dark-canvas: "#09090D"
  dark-surface: "#111115"
  dark-subtle: "#18181E"
typography:
  display:
    fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", system-ui, sans-serif'
    fontSize: "3.5rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif'
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  body:
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif'
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.01em"
  label:
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif'
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.02em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
---

# Design System: NovaMart

## Overview

**Creative North Star: "The Modern Hardware Atelier"**

NovaMart balances the functional precision of industrial industrial design with the tactile warmth of a high-end catalog. It deliberately avoids the generic SaaS aesthetic — there are no identical rounded cards copy-pasted across every section, no neon gradients for mere decoration, and no forced uppercase tracked labels above every heading.

Surfaces feel grounded, physical, and composed. Typography serves as a primary architecture: expressive display type sets the tone, while a disciplined geometric body font handles dense shopping details with effortless legibility.

**Key Characteristics:**
- **Singular Boldness:** Editorial moments (like the hero) take dramatic visual risks, while utility surfaces (product grid, cart, checkout) remain quiet, fast, and structured.
- **Cool Neutral Grounding:** Canvas uses Apple-standard cool grays (`#F5F5F7` / `#09090D`), explicitly avoiding the warm-cream AI cliché.
- **Restrained Motion:** Motion answers human intent (quick view popups, add-to-cart confirmation) rather than decorative page-load fades on every section.

## Colors

The palette uses a high-contrast deep ink and cool neutral baseline, energized by an electric primary blue and a warm embers flash accent.

### Primary
- **Electric Royal** (#2541E5): Used for high-intent conversion actions (Add to Cart, Primary CTAs, active tab indicators). Its rarity preserves its power.

### Secondary
- **Ember Spark** (#D95D24): Reserved strictly for time-sensitive opportunities, urgency indicators, and flash sale countdowns.

### Neutral
- **Deep Ink** (#06060A): Primary text and high-contrast dark focal points.
- **Muted Slate** (#4F5160): Secondary labels, meta descriptions, and timestamps.
- **Cool Canvas** (#F5F5F7): Clean neutral backdrop preventing optical fatigue.
- **Crisp Surface** (#FFFFFF): Product cards, drawers, and modal containers.
- **Divider Gray** (#E0E0E5): Hairline boundary rules.

### Named Rules
**The Focused Blue Rule.** The primary electric blue is used on ≤10% of any screen surface. It designates interactivity and transaction, never background filler.

## Typography

**Display Font:** Bricolage Grotesque (fallback: Plus Jakarta Sans, system-ui)  
**Body Font:** Plus Jakarta Sans (fallback: sans-serif)  

**Character:** A confident juxtaposition of expressive geometric display curves with ultra-clean, highly readable modern grotesque numerals and body text.

### Hierarchy
- **Display** (Bold, 3.5rem to 4.5rem, line-height 1.05): Hero headlines only.
- **Headline** (Bold, 1.875rem to 2.25rem, line-height 1.15): Section headers.
- **Title** (SemiBold/Bold, 1.125rem to 1.25rem, line-height 1.3): Product names and card headers.
- **Body** (Regular, 0.9375rem, line-height 1.6, max length 65ch): Product descriptions, guides, customer reviews.
- **Label** (Medium/SemiBold, 0.75rem to 0.8125rem): Badges, category indicators, prices.

### Named Rules
**The No-Tracked-Caps Rule.** Never use uppercase spaced-out eyebrow tags ("DEPARTMENTS", "FEATURES") above standard headings. Let typographic scale and weight create hierarchy.

## Layout

A 12-column responsive fluid grid wrapped in a strict max-width container (`max-w-7xl`, 1280px). Spacing maintains a 4px/8px modular scale.
- Section vertical rhythm: 48px to 64px on mobile, 80px on desktop.
- Responsive breakpoints: mobile (<640px), tablet (640–1024px), desktop (>1024px).

## Elevation & Depth

NovaMart relies primarily on surface contrast, border definition, and ambient soft drop shadows rather than heavy skeuomorphic elevation.

### Shadow Vocabulary
- **Soft Ambient** (`0 1px 2px rgba(6, 6, 10, 0.04), 0 8px 24px -8px rgba(6, 6, 10, 0.08)`): Base card state.
- **Floating Hover** (`0 20px 50px -15px rgba(6, 6, 10, 0.14)`): Interactive lift when a product card is hovered.
- **Primary Glow** (`0 12px 30px -8px rgba(37, 65, 229, 0.32)`): Key action button hover state.

### Named Rules
**The Flat Rest Rule.** Cards and elements rest flush with subtle hairline borders. Shadows appear only during user interaction (hover or drag).

## Shapes

- Rounded corners use a graduated scale: 8px for badges, 12px for buttons/inputs, 16px to 24px for cards and editorial containers.
- Form controls maintain a uniform 44px to 48px tap target height for effortless touch interaction.

## Components

### Buttons
- **Shape:** Rounded-xl (12px)
- **Primary:** Electric Blue background, white text, 12px 24px padding.
- **Secondary:** Subtle border, surface background, ink text.
- **Hover/Focus:** 2px focus ring with 2px canvas offset.

### Product Cards
- **Corner Style:** Rounded-2xl (16px) with 1px border.
- **Aspect Ratio:** 4:3 / 3:2.8 tall product image container.
- **Interaction:** Smooth border color shift and subtle shadow elevation without violent transform jumps.

### Inputs & Fields
- **Style:** 48px height, 12px radius, hairline border, surface background.
- **Focus:** Highlighted border transition with soft focus ring.

### Navigation
- Sticky glass header with 90% opacity and 16px backdrop blur.
- Keyboard shortcut `⌘K` search modal integration.

## Do's and Don'ts

### Do:
- **Do** respect `prefers-reduced-motion` for all Framer Motion interactions.
- **Do** ensure all interactive buttons have clear text or `aria-label` tags.
- **Do** format all currency in Bangladeshi Taka (`৳` / BDT).
- **Do** keep category tiles light and distinct rather than duplicating card components.

### Don't:
- **Don't** add animated fade-and-slide entrances on every section.
- **Don't** use warm cream background tones near `#F4F1EA`.
- **Don't** use generic middle dots (`A · B · C`) or spaced em-dashes for decorative filler.
