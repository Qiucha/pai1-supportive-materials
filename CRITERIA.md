# Core Criteria: `self-guided` Branch

Reference criteria for designing, building, and reviewing content on the `self-guided` branch.

## Who (Target Audience)

- Learners who did **not** take the PAI1 course.
- Have **basic math proficiency**.
- Are **not** yet fully comfortable with:
  - Probability
  - Probability models
  - Maximum likelihood estimation (MLE)
  - Perceptron models
  - Multilayer-perceptron (MLP) neural network models

## What (Goal & Scope)

- Introductory, interactive, lab-based course content.
- Purpose: make complex concepts feel **intuitive** *after* the learner has been introduced to them through external/extra resources.
- Primary objective: help learners **build a mental image** for each concept—not to teach the formal concepts from scratch.

## When (Timeline)

- Finish within **2 weeks** of kickoff: **2026-12-02 → 2026-12-16**.

## How (Workflow & Roles)

- **Human reviewer:** reviews course content, write-ups, and interactive lab designs; does not implement features directly.
- **Agents:** implement features, build interactive labs, and draft content for human review.

## Quick Review Checklist

- **Audience fit:** Does this make sense to someone with basic math who was not in PAI1, without assuming fluency in probability, MLE, perceptrons, or MLPs?
- **Mental image over lecture:** Does the write-up and lab build intuition and a visual/interactive mental model rather than trying to teach the full theory from scratch?
- **Lab-first:** Is the core takeaway experienced through interaction, assuming the learner can rely on extra resources for formal definitions?
- **Scope for timeline:** Is the design scoped so agents can ship and iterate cleanly within the 2-week window (by 2026-12-16)?
