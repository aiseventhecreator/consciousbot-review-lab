# ConsciousBot — Review Lab

Original portfolio simulation by Ryan Alexander Cole / EX1 Labs. AI-assisted development with explicit evidence and practical limitations.

## Problem
A coding agent can propose a plausible but flawed implementation. Human approval should depend on concrete checks against a bounded task, and must never silently carry over to another revision.

## Try it
Open `index.html` in a modern browser. Choose from three fictional coding tasks: an integer-cent calculation, tag normalization and an approval gate. Compare two predefined implementations, run the actual included checks, inspect failures, choose the guarded implementation, acknowledge human review, and approve the exact tested revision. Export a JSON review record if approval is current. Switch proposals to see approval invalidated.

## Architecture
- `engine.js`: predefined candidate functions, deterministic tests and review state machine.
- `app.js`: interactive proposal comparison and review journal.
- `index.html` and `style.css`: responsive interface.
- `engine.test.js`: reproducible engine tests. Run `node --test engine.test.js` with a recent Node version.

## Scope and limits
All tasks, code proposals and data are original fictional examples. They are fixed functions, not live AI-generated content, and the code displayed is the code that runs against the included cases. No arbitrary code evaluation, network access, external repository changes, production deployments or private ConsciousBot implementation. The browser review event is simulated and is not authenticated. A passing test suite is evidence for the tested cases, not proof of correctness. Review state is session-only.
