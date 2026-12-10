# Roblox Studio setup for Track B (ARCHIVED)

> **Retired 2026-12-04 by the user: Roblox Studio and its MCP are not used in this project, not even as a fallback.** This file is kept only as a record of the audit. The route is Blender -> three.js in Remotion (Eevee per shot) + ElevenLabs MCP; see `ROBLOX_STYLE_WORKFLOW.md`.

Status found on 2026-12-04:
- Roblox Studio **is installed**: `C:\Program Files\Roblox\Versions\version-e3406bfdf35e457f\RobloxStudioBeta.exe` (newest), plus an older `version-7062aec9dbe74b14`. Both contain `StudioMCP.exe`.
- The launcher `%LOCALAPPDATA%\Roblox\mcp.bat` exists. It points at the **older** version folder first, then falls back to the registry's Studio `ContentFolder` value, which is empty on this machine.
- Claude Code already has the server configured as `Roblox_Studio` with `cmd.exe /c %LOCALAPPDATA%\Roblox\mcp.bat`. This matches Roblox's documented manual setup, so no third-party plugin is needed. The Studio MCP server is built into Studio.
- `list_roblox_studios` currently returns no instances, because Studio isn't running and isn't connected.
- Also available: OBS Studio (`D:\Program Files\obs-studio`), which is no longer needed (see "Capture pipeline"), and Rojo with its Studio plugin, which syncs version-controlled Luau scripts into Studio.

Source: Roblox, "Connect to the Roblox Studio MCP server", https://create.roblox.com/docs/studio/mcp

## Steps (about 10 minutes)

1. **Update Studio.** Start Roblox Studio from the Start menu and let it update. Roblox's docs say the only prerequisites are the latest Studio and the latest MCP client.
2. **Sign in** with your Roblox account. It needs to be an account that may use Studio. Generation tools such as `generate_mesh` and `generate_material` may also require account eligibility.
3. **Create the working place.** Choose File → New → **Baseplate**, then **File → Save to File As…** and save it to:
   `D:\SystemStorage\UserData\Desktop\Claude\Youtube shorts\productions\_roblox\TrackB_Studio.rbxl`
   The MCP `save_place` tool can't save a place that has never been saved, so this first save has to be yours. Don't publish the place; we only need it locally.
4. **Enable the MCP server.** Open the **Assistant** panel, click **…**, choose **Manage MCP Servers**, and turn on **Enable Studio as MCP server**.
5. **Connect Claude Code.** This is already configured. If Studio offers **Assistant Settings → MCP Servers → Quick connect → Claude Code**, you may turn it on, but the existing manual entry is enough. Don't add a second entry pointing to the same server.
6. **Check the launcher.** After updating, open `%LOCALAPPDATA%\Roblox\mcp.bat` in Notepad. If it names a version folder that no longer exists under `C:\Program Files\Roblox\Versions\`, tell me and I'll point it at the current `StudioMCP.exe`.
7. **Restart** Studio, then restart Claude Code (the VS Code window) so it reconnects to the MCP server.
8. **Verify.** In Studio, open **Assistant → … → Manage MCP Servers** and look for the green "connected" indicator. Then tell me "Studio ready". I'll run `list_roblox_studios` and `get_studio_state` to confirm.
9. **Optional: Rojo.** Under Plugins, check that the Rojo plugin is enabled. We'll use it to keep the scene scripts in git.

## What I do once Studio is connected (no further manual steps expected)

- Build the original sets with `execute_luau` and `multi_edit`, and insert assets with `search_asset` and `insert_asset`. Only free or self-made assets are used, and every one is recorded.
- Create rigs: default R15 or R6 avatars with original outfits. Animate them with `generate_animation` or keyframed `Animation` instances, and drive the camera with scripted `Camera` CFrame tweens.
- Preview with `screen_capture` stills during playtests (`start_stop_play`).
- **Capture footage.** Automated, with no OBS. See "Capture pipeline" below.

## Security note

MCP clients can read and modify the places open in Studio. Keep only the working place open while I'm working in Studio.

## Verified connected (2026-12-04 19:50)
- `list_roblox_studios`: one instance, "Place1" (id 47808d34-…). "Place1" is the in-Studio name; the file is `productions/_roblox/TrackB_Studio.rbxl` (89 KB, open: `.lock` present).
- `get_studio_state`: Edit mode, Edit DataModel available.
- Studio version 0.749.0.7491426. The update moved Studio to `%LOCALAPPDATA%\Roblox\Versions\version-7f4fdf0456f844a4\`, and `mcp.bat` was rewritten to point there automatically, so step 6 needed no change.
- `execute_luau` runs and can create and delete instances (write test passed and was cleaned up). `screen_capture` returns the viewport.
- MCP Luau runs with plugin-level capabilities. `Lighting.Technology` is RobloxScriptSecurity (no read or write), but **it does not affect production**: the docs say it is superseded by `Lighting.LightingStyle` (Realistic/Soft) and `Lighting.PrioritizeLightingQuality`, and both are writable from MCP (verified). No manual step is needed.
- MCP tools now offered by this Studio build include `video_capture`, `generate_scene`, `auto_setup_avatar`, `save_place`, `open_cloud_invoke` and Roblox skills (`list_roblox_skills` / `get_roblox_skill`, e.g. `rbx-docs-search`).

## Restrictions audit against the planned Track B scenes (verified 2026-12-04)
| Scene need | Route | Result |
|---|---|---|
| Sets: rooms, props, signs | `execute_luau` parts and models; `SurfaceGui` text for notes, clocks and odometers | works |
| Free props | `search_asset` + `insert_asset`. Scripts are sandboxed on insert. We scan for scripts and record the asset id and creator | works (test model: 63 parts, 0 scripts) |
| Avatars with original outfits | `Players:CreateHumanoidModelFromDescription` (R15), run in the Server data model during a playtest | works |
| Character animation | `KeyframeSequenceProvider:RegisterKeyframeSequence` gives a temporary id. `Animator:LoadAnimation`, then `AdjustSpeed(0)` and set `TimePosition` per frame | works, frame-exact |
| Look: soft/realistic light, bloom, DOF, colour grade, atmosphere | `LightingStyle`, `PrioritizeLightingQuality`, `ShadowSoftness`, Bloom, DepthOfField, ColorCorrection, Atmosphere | all writable |
| `Lighting.Technology` | superseded by the two properties above | **not needed** |
| Fixed render quality | `settings().Rendering.QualityLevel = Level21` during a take, restored afterwards | writable |
| No Roblox UI in shot | `SetCoreGuiEnabled(All, false)` in the Client | works |
| Scripted camera | `Camera.CameraType = Scriptable`, CFrame/FOV set per frame | works |
| Saving the place | `save_place` writes the .rbxl | works |
| Voice, music, SFX | done in our audio pipeline, not in Roblox | n/a |
| Physics, particles, real-time tweens | not deterministic under frame stepping. Drive motion from the timeline instead (or bake it) | avoid in shots |

## Capture pipeline (automated)
- **Real-time recording is not good enough.** MCP `video_capture` delivers about 10 effective fps (108 frames in 10.7 s, 53 drops) at the viewport size (1360x688 now). gdigrab/ddagrab need Studio visible on top of your desktop. ffmpeg 8.1's `gfxcapture` (Windows Graphics Capture) produced no frames here.
- **Frame-stepped capture (validated).** `tools/roblox/FrameStepper.lua` applies the scene state for frame n, stamps n as a 12-bit code in a strip at the left edge, and holds it for about 0.12-0.15 s while `video_capture` records. `tools/roblox_assemble.py` decodes the stamps, takes one clean copy per frame, crops 9:16 clear of the strip and writes an exact 60 fps 1080x1920 video. It exits 2 if any frame is missing, so the take is redone with a longer hold. Test: 120/120 frames recovered and monotonic, even though the recorder dropped 169. This works while Studio is behind other windows: your test frame showed another app in front. Cost is about 6 frames per second of wall time, so about 25 min for a 150 s short at 60 fps (12 min at 30 fps).
- **Resolution is the one real limit.** The viewport is 688 px tall now, so a 9:16 crop is 386x686 and needs a 2.8x upscale. Windows clamps the Studio window to the screen height (tested), so it can't simply be made taller. Options, best first:
  1. **Portrait display during takes.** `tools/roblox_display.ps1 portrait`, then `restore`. Documented Win32 call, no admin, and the driver accepted portrait in a dry run (`test`). The screen turns sideways for the duration of a take. Expected viewport about 1000x1600, so roughly a 1.2-1.4x upscale with docked panels closed. Needs your one-time consent.
  2. **A virtual monitor** (Virtual Display Driver, admin install once) set to 1080x1920 or 1440x2560. Studio moves there and your screen is untouched. Needs your admin install.
  3. Accept the 2.8x upscale for drafts. This is the default until one of the above is allowed.
