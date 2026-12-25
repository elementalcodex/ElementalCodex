# ElementalCodex — Technical Architecture

## 1. Purpose

This document describes the existing ElementalCodex architecture and establishes directions for its continued development.

Development must distinguish between:

- **Existing:** Implemented functionality.
- **Approved:** Accepted architectural decisions.
- **Proposed:** Designs awaiting further approval.
- **Exploratory:** Ideas requiring investigation.

Approval of this document does not authorize implementation of proposed or exploratory features.

## 2. Existing Architecture — Version 1.0

### Technology Stack

- HTML5
- CSS3
- SCSS
- BEM methodology
- Vanilla JavaScript
- p5.js
- JSON configuration files
- Node.js and npm for development tooling
- Git and GitHub for version control

### Repository Structure

- `AGENTS.md` — Permanent development instructions.
- `docs/` — Project documentation.
- `starter/src/` — Application source.
- `starter/src/elements/` — Element pages.
- `starter/src/js/sketches/` — Simulation engines and controllers.
- `starter/src/js/presets/` — Simulation preset data.
- `starter/src/scss/` — Stylesheet source.
- `starter/src/img/` — Image assets.
- `starter/dist/` — Compiled stylesheets.

### Existing Simulations

Three interactive simulations currently exist:

| Element | Simulation |
|---|---|
| Fire | Particle systems |
| Water | Wave propagation and interference |
| Life | Cellular automata |

Each simulation separates its computational behavior, interface logic and preset configuration.

Existing functionality must be preserved during architectural improvements.

## 3. Core Architectural Principles

**Status: Approved existing principles**

- Maintain separation of concerns.
- Favor modular, reusable components.
- Preserve accessibility and responsive design.
- Use p5.js instance mode for simulations.
- Avoid unnecessary dependencies.
- Preserve readable, educational source code.
- Establish regression tests before significant refactoring.
- Maintain SCSS and BEM conventions.
- Never manually edit compiled stylesheets.

## 4. Data-Driven Development

**Status: Proposed architectural direction**

ElementalCodex should increasingly separate application logic from educational content.

Structured data should describe elements, activities, simulation parameters, presets and other content wherever practical.

Reusable application components should interpret and render that data.

Potential data collections include:

- `elements.json`
- `activities.json`
- `civilizations.json`
- `challenges.json`
- `discoveries.json`
- Simulation-specific configuration files

These filenames are illustrative rather than finalized.

### Data Management Principles

- Retrieve external JSON using `fetch()` where appropriate.
- Validate retrieved data before using it.
- Handle missing and incomplete information gracefully.
- Avoid duplicated sources of truth.
- Use stable identifiers for relationships between records.
- Separate content definitions from executable behavior.
- Display meaningful loading, empty and error states.
- Establish explicit schemas as data structures mature.

Adding ordinary educational content should increasingly require updating structured data rather than rewriting application logic.

Private narrative information must not be included in publicly accessible data files.

## 5. JavaScript Development Standards

**Status: Proposed additions to existing standards**

- Use modern, readable JavaScript.
- Prefer `const` and `let` over `var`.
- Use appropriate array methods for filtering, transforming and searching collections.
- Use asynchronous functions for asynchronous operations where appropriate.
- Handle asynchronous failures explicitly.
- Prefer DOM creation methods and `textContent` over inserting untrusted HTML.
- Use document fragments where beneficial for rendering collections.
- Separate event handling, application state and rendering responsibilities.
- Avoid unnecessary global variables.
- Use ES modules where appropriate for new architecture.
- Preserve keyboard accessibility in dynamically generated interfaces.

Framework adoption should be based on demonstrated requirements rather than anticipated complexity.

Vanilla JavaScript remains the initial development approach.

## 6. Navigation and Landing Page

**Status: Approved design direction; implementation pending**

The primary ElementalCodex landing page will feature:

- A minimal navigation interface.
- A central interactive three-dimensional dodecahedron.
- Twelve faces corresponding to the twelve canonical elements.
- Gold and teal hemispheres.
- Elemental symbols on individual faces.
- Mouse and touch interaction.
- An accessible alternative navigation mechanism.
- Support for reduced-motion preferences.

Narrative content will be introduced progressively through approved discovery mechanisms.

The specific rendering technology for the dodecahedron has not been finalized.

## 7. Reusable Element Landing Pages

**Status: Proposed**

Each element should provide a consistent entry point into its educational experiences.

Potential activity categories include:

- Elemental Studio
- AI Lab
- HI Lab
- Arcade
- Civilization Archive
- Lessons
- Art
- Creative Challenges

The final activity taxonomy remains open.

A reusable rendering system should populate element pages from structured data.

Individual elements may have different available activities without requiring entirely different page implementations.

### Activity Spotlight

An activity selection interface may display:

- Activity cards.
- A selected activity spotlight.
- Descriptions and preview imagery.
- Availability and progression information.
- Links to individual experiences.

The interface should respond to selection events and adapt to different screen sizes.

The spotlight design is proposed, not mandatory.

## 8. Shared Simulation Architecture

**Status: Proposed**

Future simulations should conform to a shared architectural contract while retaining independent computational engines.

The proposed architecture consists of four layers.

### Simulation Engine

Responsible for:

- Computational rules.
- Simulation state.
- Time progression.
- Rendering.
- Interaction with the simulated environment.

### Simulation Controller

Responsible for:

- Connecting user input to the engine.
- Managing simulation lifecycle.
- Coordinating interface state.
- Handling presets and settings.
- Managing pause, restart and related actions.

### Simulation Configuration

Responsible for describing:

- Available parameters.
- Default values.
- Valid ranges.
- Control types.
- Educational descriptions.
- Presets.
- Potential progression requirements.

### Shared Studio Interface

Responsible for reusable interface features such as:

- Control generation.
- Accessible labels and keyboard interaction.
- Preset selection.
- Artwork capture.
- Challenge presentation.
- Progression indicators.
- Feedback and error states.

The shared architecture must accommodate fundamentally different simulations without forcing their internal algorithms into an unnecessarily restrictive model.

## 9. Simulation Behavior Contracts

**Status: Existing behavior to preserve**

Existing preset semantics establish an important foundation for future simulations.

- Selecting a preset loads its scene and parameter values.
- Restart recreates the initial scene while preserving current parameter settings.
- Reload Preset restores both the original scene and preset settings.
- Clear removes simulation content without unnecessarily resetting parameters.
- Manual changes are reflected in modification indicators where supported.
- Artwork capture excludes temporary interaction overlays where applicable.

Simulation-specific behavior must be documented and tested before shared components replace existing controllers.

## 10. Progressive Simulation Complexity

**Status: Exploratory**

Simulation interfaces may gradually introduce controls as learners develop experience.

Potential mechanisms include:

- A limited initial set of controls.
- Additional controls unlocked through meaningful experimentation.
- Educational explanations accompanying newly introduced parameters.
- Advanced modes for experienced learners.
- Configurable progression requirements.

A standardized number of primary controls across elements is under consideration.

The exact number of controls, progression levels and unlocking conditions have not been decided.

Existing simulation controls must not be removed or restricted without explicit approval.

## 11. AIX and Learner Progression

**Status: Approved concept; technical implementation pending**

AIX recognizes meaningful educational participation.

A future progression system may track:

- Completed activities.
- Creative challenges.
- Experiments.
- Captured artwork.
- Discovered mythology fragments.
- Unlocked capabilities.
- Learner achievements.

Progression logic should be separated from individual simulation engines.

Repeated identical activities should provide diminishing or no additional rewards.

Storage, authentication, scoring rules and persistence mechanisms remain undecided.

## 12. Virgil and AI Integration

**Status: Approved concept; technical implementation pending**

Virgil is an optional AI companion supporting personalized learning and investigation.

AI integration should be separated from individual application components through appropriate service interfaces.

Future capabilities may include:

- Personalized learning pathways.
- Contextual hints.
- Educational explanations.
- Creative feedback.
- Artwork analysis.
- Discovery organization.

AI credentials must never be exposed in client-side source code.

Virgil must not automatically receive access to unrevealed mythology or private learner information.

AI provider selection, model selection, hosting and cost management remain undecided.

## 13. Student-Created Elements

**Status: Exploratory**

Learners may eventually use AI to create experimental simulations representing elements beyond the canonical twelve.

A possible workflow includes:

1. Select or invent an experimental element.
2. Research its properties.
3. Define its computational behavior.
4. Generate a simulation with AI assistance.
5. Test and evaluate the simulation.
6. Refine its algorithms and controls.
7. Save or share the resulting experiment.

Generated code must be treated as untrusted.

Any future execution environment must provide appropriate isolation, resource restrictions and validation.

Student-created elements do not automatically become part of the canonical twelve.

## 14. Input Validation and Application State

**Status: Proposed**

Interactive forms and educational submissions should provide:

- Clear input requirements.
- Accessible validation messages.
- Real-time feedback where appropriate.
- Character counts for limited text fields.
- Protection against invalid or incomplete data.
- Explicit success and failure states.

Client-side validation improves usability but must not substitute for server-side validation when backend services are introduced.

Application state should remain separate from presentation wherever practical.

## 15. Accessibility and Responsive Design

**Status: Approved existing principles**

All new interfaces must preserve and extend the accessibility standards established in Version 1.0.

Requirements include:

- Semantic HTML.
- Logical heading structures.
- Keyboard navigation.
- Visible focus indicators.
- Accessible form controls.
- Meaningful alternative text.
- Appropriate color contrast.
- Reduced-motion support.
- Responsive layouts.
- Alternatives to interactions requiring precise pointer control.

Canvas-based and three-dimensional experiences require particular attention to accessible alternatives.

Accessibility must be evaluated through testing rather than assumed from implementation.

## 16. Testing and Quality Assurance

**Status: Approved direction; implementation pending**

Before significant refactoring, establish regression coverage for existing behavior.

Testing priorities include:

- Simulation initialization.
- Preset loading.
- Parameter updates.
- Restart and reload behavior.
- Pause and resume.
- Keyboard interaction.
- Artwork capture.
- Responsive navigation.
- Data validation.
- Dynamic content rendering.
- Loading and error states.

Automated tests should complement manual visual and interaction testing.

The specific testing tools have not been selected.

## 17. Deployment and Security

**Status: Proposed**

ElementalCodex should initially remain compatible with static web hosting.

Future backend services may support:

- User accounts.
- Persistent learner progression.
- AI integration.
- Artwork storage.
- Leaderboards.
- Personalized learning pathways.

Backend services should be introduced when required by approved features.

Security considerations include:

- Protection of API credentials.
- Validation of external and user-generated data.
- Isolation of generated executable code.
- Protection of student privacy.
- Appropriate access controls.
- Separation of public content from private authoring material.

The production hosting provider and backend architecture remain undecided.

## 18. Architectural Evolution

ElementalCodex should evolve through incremental, tested improvements rather than a complete rewrite.

New abstractions should be introduced when they solve demonstrated problems or support approved development objectives.

The architecture should make it progressively easier to add educational content, simulations and experiences without increasing unnecessary complexity.

All implementation remains subject to the development workflow established in AGENTS.md.