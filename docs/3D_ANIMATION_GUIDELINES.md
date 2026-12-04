# 3D and Animation Guidelines

## Goal
Create a premium automotive-showroom feeling, with a moving vehicle motif in the navbar and purposeful automotive motion across the site. 3D must support shopping, not compete with it.

## Planned areas
- Navbar vehicle animation integrated without obscuring navigation.
- Cinematic home hero presentation.
- Subtle section/scroll-aware motion.
- Optional interactive product viewer for products with suitable assets.
- RC motion that communicates speed or terrain without hiding product information.

## Assets and licensing
Confirm whether models are original, licensed, or image-based alternatives. Define model format, mesh/polygon budget, texture sizes, material complexity, and whether the model must match the exact retail item. Do not assume every product has a 3D model. Confirm rights for all models, logos, and textures.

## Performance
- Load 3D code and assets on demand.
- Optimize models and textures.
- Avoid several expensive scenes competing at once.
- Pause or reduce off-screen animation where practical.
- Provide static image/video fallbacks.
- Test mid-range Android devices, integrated graphics, and slower networks.
- Monitor load cost, frame rate, memory, and layout stability.

## Accessibility
Respect reduced-motion preferences. Avoid forced camera movement. Keep all navigation and purchase controls outside the canvas and accessible to keyboard and screen-reader users. Avoid flashing and uncomfortable motion.

## Technology decision
The 3D library and animation approach are TBD until frontend stack, assets, licensing, and performance targets are confirmed.
