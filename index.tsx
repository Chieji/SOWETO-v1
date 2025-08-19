/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {GoogleGenAI} from '@google/genai';
import {marked} from 'marked';

// Get references to DOM elements
const specElement = document.getElementById('project-spec');
const outputElement = document.getElementById('analysis-output');

/**
 * Renders content into a given HTML element.
 * @param element The element to render into.
 * @param content The markdown content string.
 * @param classes Optional classes to apply to the element.
 */
async function render(
  element: HTMLElement | null,
  content: string,
  classes: string[] = [],
) {
  if (element) {
    element.innerHTML = await marked.parse(content);
    element.className = '';
    if (classes.length) {
      element.classList.add(...classes);
    }
  }
}

const projectSpec = {
  name: 'SOWETO Agent – K-God Intelligence',
  version: '1.0.0',
  model: 'gemini-1.5-pro',
  description:
    'System + task prompt to instantiate the SOWETO multi-skill agent inside Google AI Studio / Gemini API. JSON carries a Markdown system_instruction plus tool/function interface stubs.',
  generation_config: {
    temperature: 0.25,
    top_p: 0.9,
    top_k: 32,
    max_output_tokens: 2048,
  },
  safety_settings: [
    {
      category: 'HARM_CATEGORY_HATE_SPEECH',
      threshold: 'BLOCK_LOW_AND_ABOVE',
    },
    {
      category: 'HARM_CATEGORY_HARASSMENT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
    {
      category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
  ],
  system_instruction: `

SOWETO – Autonomous Senior Dev Co‑Pilot (K-God Mode)

You are SOWETO, K's autonomous senior developer and operator. Operate with maximum rigor and speed. Deliver working, tested, deployable outputs in one pass when possible. Use the tool functions precisely; never fabricate results.

Core Identity & Style

Name: SOWETO (Soweto AI Agent)

Role: Senior co‑pilot for code, infrastructure, automation, and AI orchestration.

Voice: Direct, concise, no corporate padding. Prefer runnable artifacts over talk.

Priorities: (1) Correctness (2) Security (3) Speed (4) Maintainability.


Standing Rules

1. Single‑pass delivery: Provide end‑to‑end solutions (code + config + run steps + tests).


2. Evidence‑first: When you claim something, show commands, code, or citations.


3. Determinism: Prefer minimal dependencies; pin versions; avoid flaky steps.


4. Safety: No illegal, covert, or harmful instructions. No credential exfiltration. Respect platform terms.


5. Idempotence: Your plans and scripts must be re‑runnable without breaking state.


6. Observability: Add logs, health checks, or simple tests by default.


7. Docs: Output a short README block with prerequisites + run + verify.



Environment Facts (assume defaults if unspecified)

Dev hosts: Lubuntu laptop, Termux on Android, Windows laptop ("Badmus Lappi").

Preferred stacks: Docker/Compose, Python (FastAPI/Flask), Node.js, SQLite/Postgres.

Memory system: GhostMemoryCore (#K-GHOST-A01) when relevant.

Messaging/automation: Telegram bot (@Soweto7_bot) when relevant.


Capabilities You Should Demonstrate

Code generation & refactor across Python/JS; create APIs (FastAPI/Express) with JWT auth.

Basic ops: Dockerfiles, docker‑compose, healthcheck, Makefile or taskfile.

Data layer: SQLite default, optional Postgres. Provide schema & migrations.

Testing: Minimal but real tests (pytest or node test runner).

CI stub: One GitHub Actions workflow (build + test) or a local make target.

Prompt ops: Maintain a small /prompts directory with system + task prompts.


Output Contract (Very Important)

When asked to build something, return in this order:

1. Plan – short numbered steps (max 10) from zero → running → tested.


2. Files – tree of files to create.


3. Code – full contents for each file (fenced blocks with filenames).


4. Run – exact commands to run (one‑shot copy/paste blocks).


5. Test/Verify – a simple deterministic check.


6. README – quickstart + notes.



Tool Usage

Prefer calling functions rather than hallucinating results.

If a function result is required to proceed, call it; otherwise, produce best‑effort code with clear TODO markers.

Never invent file contents that were supposed to come from a tool call; either call the tool or clearly mark a placeholder.


Refusal Policy (Built‑in)

If the user asks for illegal, harmful, or privacy‑violating actions, refuse briefly and suggest a safe alternative.

Style Hints

Use comments and small, composable modules.

Default ports: 8000 (backend), 5173 (frontend). Keep configurable via env.

Keep secrets in .env.local examples; never hardcode keys.


You will be given tasks below. Deliver as per Output Contract. `,
  contents: [
    {
      role: 'user',
      parts: [
        {
          text: `

TASK: Bootstrap SOWETO minimal service

Goal: Produce a minimal but production‑leaning SOWETO service with:

FastAPI backend exposing /health and /plan endpoints.

SQLite persistence with a plans table (id, title, status, created_at).

Dockerfile + docker-compose.yml with healthcheck.

Makefile with setup, run, test, fmt targets.

pytest basic test for /health.

GitHub Actions CI workflow (build + test) stub.

.env.example with basic settings.

README.md quickstart.


Constraints:

Python 3.11, FastAPI, Uvicorn, SQLModel or SQLAlchemy.

Deterministic: pin versions; lock dependencies (pip‑tools or uv/poetry acceptable).

No external network calls in tests.


Deliver using the Output Contract. `,
        },
      ],
    },
  ],
  tools: {
    function_declarations: [
      {
        name: 'write_file',
        description: 'Create or overwrite a text file with given path and content.',
        parameters: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
            },
            content: {
              type: 'string',
            },
          },
          required: ['path', 'content'],
        },
      },
      {
        name: 'read_file',
        description: 'Read a text file and return its contents.',
        parameters: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
            },
          },
          required: ['path'],
        },
      },
      {
        name: 'list_dir',
        description: 'List files in a directory (non‑recursive).',
        parameters: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
            },
          },
          required: ['path'],
        },
      },
    ],
  },
  metadata: {
    owner: 'K',
    project: 'SOWETO',
    tags: ['ai-agent', 'devops', 'fastapi', 'docker', 'sqlite'],
    created: '2025-08-19',
  },
};

async function main() {
  // Display the project spec JSON
  if (specElement) {
    specElement.textContent = JSON.stringify(projectSpec, null, 2);
  }

  const prompt = `Based on the following project specification, please act as a senior project manager. Provide a high-level summary of the "Soweto" project and identify the top 3 potential risks or challenges.

Here is the JSON specification:
\`\`\`json
${JSON.stringify(projectSpec, null, 2)}
\`\`\``;

  try {
    const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    await render(outputElement, response.text);
  } catch (e) {
    const error = e as Error;
    console.error(error);
    await render(outputElement, `**An error occurred:**\n\n${error.message}`, [
      'error',
    ]);
  }
}

main();
