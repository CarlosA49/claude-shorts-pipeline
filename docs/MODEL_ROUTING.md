# Model routing: requested vs actual (verified 2026-12-04)

## Runtime that launches agents
- The session runs in the VS Code extension's bundled binary (`CLAUDE_CODE_EXECPATH` = `...anthropic.claude-code-2.1.335-win32-x64\resources\native-binary\claude.exe`), **v2.1.335**.
- The `claude` CLI on PATH is **v2.1.170**. It is older and does not support per-invocation `effort`, which needs v2.1.292 or later. Launch production runs from the extension, or update the CLI before using it for agent teams.
- User settings (`~/.claude/settings.json`): `"model": "claude-opus-5-5"` and `modelSettings.claude-opus-5-5.effortLevel = "medium"`. This is the coordinator configuration.

## Overrides checked
| Variable / setting | State | Effect |
|---|---|---|
| `CLAUDE_EFFORT=medium` | set by the host process | **Not a documented Claude Code setting.** The docs list `CLAUDE_CODE_EFFORT_LEVEL`, `CLAUDE_CODE_SUBAGENT_EFFORT` and `CLAUDE_CODE_SUBAGENT_MODEL`. The test agents below ran at high, low and xhigh while this was set, so it does not force subagent effort. |
| `CLAUDE_CODE_EFFORT_LEVEL` | not set | It would override every agent's effort. Keep it unset. |
| `CLAUDE_CODE_SUBAGENT_MODEL` / `_FORCE` | not set | They would force one model on every agent. Keep them unset. |
| `CLAUDE_CODE_SUBAGENT_EFFORT` | not set | — |
| `availableModels` allowlist | not set | — |

Effort precedence (docs): `CLAUDE_CODE_EFFORT_LEVEL` > per-invocation `effort` > agent frontmatter `effort` > parent/skill effort > `CLAUDE_CODE_SUBAGENT_EFFORT` > session level.
Model precedence: per-invocation `model` > frontmatter `model` > `CLAUDE_CODE_SUBAGENT_MODEL` > main model.

## Verification method
`tools/agent_runs.py` reads Claude Code's transcripts. Each assistant message records `message.model` (the model that answered) and `perTurnEffort`. Each subagent's `.meta.json` records what was requested. Results are appended to `workflow/model_usage.jsonl`. Re-run the tool after each production to log usage.

## Results
| Role | Requested | Actual model | Actual effort | Evidence |
|---|---|---|---|---|
| Coordinator (main session) | claude-opus-5-5 / medium | claude-opus-5-5 | medium (every message) | session transcript |
| Production worker | sonnet / medium | claude-sonnet-5-5 | medium | probe "Model test: Sonnet medium" |
| Production worker (hard tasks) | sonnet / high | claude-sonnet-5-5 | high | probe "Model test: Sonnet high" |
| Utility worker | haiku / low | claude-haiku-5-5 | low | probe "Model test: Haiku low" |
| Final critic | opus / xhigh | claude-opus-5-5 | xhigh | probe "Model test: Opus xhigh" |

No substitutions and no unavailable models. All four requested models are available on this account.

## Agent definitions (`.claude/agents/`)
| Agent | model | effort | Role |
|---|---|---|---|
| (main session) | claude-opus-5-5 | medium | coordinator / architect |
| architect | claude-opus-5-5 | high | escalation for unresolved architecture or integration problems |
| reference-analyst | claude-sonnet-5-5 | high | evidence collection and analysis (analysis counts as a hard task) |
| story-writer | claude-sonnet-5-5 | medium | hooks, stories, domain research, storyboards |
| animator | claude-sonnet-5-5 | medium (high for hard animation logic) | visual design and animation |
| audio-director | claude-sonnet-5-5 | medium | voice, audio, caption timing |
| producer | claude-sonnet-5-5 | medium | pipeline, rendering, editing |
| technical-validator | claude-sonnet-5-5 | medium | objective checks |
| workflow-improver | claude-sonnet-5-5 | high | Harness²-inspired experiments |
| utility-clerk | claude-haiku-5-5 | low | formatting, log summaries |
| final-critic | claude-opus-5-5 | xhigh | independent final review |

`max` effort is not used routinely. It is reserved for a documented, unresolved escalation (`workflow/escalations/`).

## Known limitation
Agent files in `.claude/agents/` are loaded when a session starts. In the session that created them, `subagent_type: <name>` fails with "Agent type not found". Until the next session, the coordinator launches a `general-purpose` agent with the file's `model` and `effort` passed explicitly and tells it to read and follow the file. The run records confirm these explicit values were applied (table above). Update, same day: the project agent types appeared in this session from a later turn on (Claude Code reloaded them), so they can now be called by name. If a name is ever missing, use the explicit fallback above.
