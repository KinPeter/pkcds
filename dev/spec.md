# High-level plan for creating the PK Central Design System

## General info

This is going to be a repository with styles, a common design system that I can share between my apps.
The goal is to have one artifact, a css file that at the end is uploaded to a CDN so apps and microfrontends can simply load it.
The source should consist multiple css files to make development easier, there should be a build pipeline that create the final artifact - one minified css file.
No css preprocessors are to be used, only plain css. Parts of the design system are to be brought over from existing apps in later phases.
In this repository I need to have a dev server with a demo page that demonstrates all the different stylings existing in the design systems, e.g. buttons, cards, layout elements, form elements, typography, etc.

## Phase 1 - Demo page + base files

Create the base source files, the demo page with dev server and the build pipeline to create the final css artifact.



