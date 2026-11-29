+++
title = "Spell Cat — a small spell-casting web companion"
description = "A framework-free companion extracted from this site: selectable spells, gentle idle gestures, draggable motion, and a persistent instance across host-side navigation."
date = 2026-11-30
weight = 3

[extra]
tech = ["JavaScript", "Canvas 2D", "SVG", "CSS", "MIT code"]
live = "https://vanblue.online/spell-cat/demo/"
repo = "https://github.com/BlueFM/spell-cat"
+++

The small wizard cat in the corner started as a detail of this academic site.
**Spell Cat** separates its renderer, interactions, and settings into a browser
component that can be mounted on another page without taking the rest of the site
with it.

[Try the code-only demo](https://vanblue.online/spell-cat/demo/) ·
[Read the source](https://github.com/BlueFM/spell-cat)

## A quiet companion, not a page controller

Click the companion to cast the selected spell: a mint fish, golden stardust, a
lilac moonshield, or a small smoky mishap. The fixed moon opens settings. Choosing
a spell saves the choice without casting; the preview button is explicit.

Dragging, a soft landing, short desktop walks, seven longer idle gestures, and
reduced-motion alternatives live in the component. Its host still owns navigation,
page layout, and application state. The library adds no framework, font download,
telemetry, or default status endpoint.

The component can reuse compatible server-rendered markup or create its UI in an
empty container. A mount is idempotent; destroying it removes its listeners,
animation frame, and timers.

## Staying present across pages

The host mounts the companion once outside its route outlet and keeps that node
connected while replacing page content. The same Canvas, API, position, selected
spell, and logical clock can then continue instead of restarting at every link.
The two-page demo shows that pattern and its native-navigation fallback.

A full document refresh still creates a new JavaScript realm and a new Canvas.
Persistent preferences are not a claim that a browser can keep the same instance
across reloads.

## Code and appearance have different permissions

**The software and the code-generated neutral placeholder, including its generated
graphics, are MIT-licensed and may be used commercially**, with the MIT notice
retained. The public repository and demo neither contain nor fetch the site's
illustrated cat.

**The maintainer requests no commercial use of the original illustrated cat.**
Its upstream redistribution and adaptation rights remain unconfirmed, so this
release distributes none of that artwork and grants no right to use, copy,
redistribute, or adapt it, commercially or non-commercially. Images visible on
the original site must not be treated as MIT assets.

For a commercial integration, use the MIT code with the generated placeholder or
provide artwork you are entitled to use commercially. The atlas interface is
specified in the repository; arbitrary portraits are not automatically animated.

[Software license](https://github.com/BlueFM/spell-cat/blob/main/LICENSE) ·
[Artwork policy](https://github.com/BlueFM/spell-cat/blob/main/ARTWORK_POLICY.md)
