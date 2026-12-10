# Roblox-themed story Shorts brief (for the critic)

Access date for all URLs: 2026-12-04. Status tags: VERIFIED (seen this session), SNIPPET (from search-result summary only), UNVERIFIED (could not confirm; general knowledge).

## 1. Terminology
- Roblox calls user-made titles **experiences** (older/common usage: "games"; Roblox itself says experiences). Creators = developers. [SNIPPET: create.roblox.com/docs/monetize uses "experiences"]
- **Robux** = platform currency; creators cash out via **DevEx** (Developer Exchange); **Creator Rewards** pays engagement. [SNIPPET, same search]
- **Roblox Studio** = the authoring tool; **Creator Hub** (create.roblox.com) = dashboard/docs/asset management; **Marketplace** = catalog (avatar items, plus Creator Store for models/plugins; Creator Store was formerly "Toolbox/Library"). [UNVERIFIED for Creator Store rename details]
- **Avatars**: **R6** (6 body parts, classic blocky) vs **R15** (15 parts, jointed elbows/knees, default for modern players). Scale properties (height, width, head, proportion) do not affect R6. [VERIFIED: https://create.roblox.com/docs/characters/appearance]
- **Layered clothing**: accessories wrap over the body via WrapTarget/WrapLayer and cages; auto-welded to R15 with a Humanoid. [VERIFIED, same page]
- **Dynamic heads** (animatable faces, facial expression via face tracking/FACS): page above does not mention them; treat as [UNVERIFIED]. Classic faces are static decals.
- **Emotes**: avatar animations triggered from the emote wheel or chat (/e dance); default set includes wave, point, cheer, laugh, dance, salute. [UNVERIFIED]

## 2. How default Roblox looks (judge authenticity against this)
- Default third-person camera orbits behind the avatar on right-mouse drag; zoom via scroll; first-person lock possible. Cameras do not cut; any cinematic cut/pan implies scripted or edited camera. [UNVERIFIED; standard behaviour]
- Default UI: top-bar with Roblox menu icon, chat icon, leaderboard (player list, top right), backpack hotbar at the bottom, **overhead nametags** (display name over the head), and **chat bubbles** above heads (white/rounded bubble, text; newer builds also have a chat window top-left). Exact current styling changes between releases. [UNVERIFIED]
- Default walk/run/jump/climb/fall/swim/idle animations exist for R6 and R15; custom animations replace them. Characters turn to face movement direction in the default controller. [UNVERIFIED]
- Materials: Plastic, SmoothPlastic, Neon, Wood, Brick, Concrete, Grass, Metal, Glass, etc. (Enum.Material); the "studs" look is the classic plastic surface. [UNVERIFIED for full list]
- Lighting: `Lighting.Technology` values Voxel (fastest, lowest detail), ShadowMap (adds shadows), Future (most detailed, per-pixel lights, heaviest); Compatibility was sunset and replaced by a Retro tone-mapping preset; newer **Unified Lighting** adds LightingStyle. [SNIPPET: https://create.roblox.com/docs/reference/engine/enums/Technology ; https://devforum.roblox.com/t/compatibility-lighting-becomes-retro-tone-mapping-sunset-migration/3128560 ; https://devforum.roblox.com/t/let-there-be-unified-light-unified-lighting-is-fully-live/3401512]. The docs path /environment/lighting-technologies returned 404, so use the enum page.
- Post effects: Bloom, ColorCorrection, DepthOfField, SunRays, Atmosphere; Atmosphere + Future gives the modern "glossy" look. [UNVERIFIED]

## 3. How Roblox story videos are typically made
- In Studio: scripted/free camera (Camera.CameraType = Scriptable), rigs animated in the built-in **Animation Editor** (official), recorded via screen capture or Studio's **Video Recording**, edited in a normal video editor. [UNVERIFIED specifics]
- **Moon Animator** is a third-party plugin (by Moon, popular), not official; **Blender** is also used with rig exporters. Other plugins (e.g. camera tools) are third-party. [UNVERIFIED; label as third-party]
- Typical genre tropes: "Roblox story" narrated dramas, Brookhaven/Adopt Me/Bloxburg-style roleplay skits, "noob vs pro", obby fails, scary-story shorts, voice memes. Many are low-fi, lip-flap-free, with text-to-speech or voice-over and chat-bubble dialogue. [UNVERIFIED, convention]
- Authenticity cues: R6/R15 blocky bodies with sliding default animations, studs/plastic surfaces, nametags and chat bubbles, simple UI sounds ("oof" was removed from the platform in 2022 and later replaced; verify before using it). [UNVERIFIED]

## 4. Audience (Roblox's own reports)
- Q3 2026 (reported 2026-10-29): 138M daily active users (-9% YoY, +12% QoQ); over-18 users are 29% of globally age-checked DAUs, 37% US; 64% of DAUs age-checked, including >80% of 13-17. [SNIPPET via press coverage, not the primary letter: https://massivelyop.com/2026/10/30/roblox-marks-a-rise-in-revenue-more-gen-ai-games-and-a-chase-for-over-18-users-in-third-quarter-earnings-report/ ; https://www.ggrecon.com/articles/roblox-daily-players-fall-q3-2026/]
- Under-13 share: NOT found for Q3 2026 (UNVERIFIED). Roblox historically reported a large under-13 cohort (roughly a third or more); check the shareholder letter at https://ir.roblox.com. Implication: content must be suitable for children, humour skewing young, with a growing older audience.

## 5. Rules relevant to Shorts
- Roblox's own creator-program text: all Roblox video content must follow the **Roblox Terms of Use and Community Standards**; Video Stars members must disclose sponsorship in the video itself (graphic overlay), not only the description. Video Stars thresholds (100k subs long-form; 50k short-form views) are invitations, not requirements for ordinary creators. [SNIPPET via search of Roblox pages; the policy page itself not opened]
- Advertising policy updated 2026-05-04 (registration/labelling of ads). [SNIPPET: https://devforum.roblox.com/t/new-advertising-policies-standards/4527365]
- Brand/logo: the official Roblox logo is prohibited for promotional use; use the "Now on Roblox" badge; never replace the word "Roblox" with the logo; guidelines apply to anyone advertising Roblox-made content on other platforms. Screenshots/gameplay footage are not explicitly addressed in what we saw. [SNIPPET: https://en.help.roblox.com/hc/articles/115001708126]
- Terms of Use article and Brand Guidelines article returned HTTP 403 to our fetcher; their video-use clauses are UNVERIFIED. Practical stance: Roblox has long tolerated gameplay videos incl. monetized ones, but check the Terms. Third-party experiences' assets belong to their creators. Don't use real brand logos or copyrighted audio. [UNVERIFIED]
- Child-safety: no real children's personal info, no off-platform contact baiting, no scam/"free Robux" bait (violates Community Standards and YouTube policies). [UNVERIFIED specifics; common platform rule]

## 6. Game-specific/current claims
Any claim about a particular experience (mechanics, update, event, Robux price, player count, ban) is time-sensitive: it must be checked against the experience page, its official wiki, DevForum/changelog, or Roblox blog. Treat unsourced claims as UNVERIFIED and flag.

## Sources
- https://create.roblox.com/docs/characters/appearance (fetched)
- https://create.roblox.com/docs/reference/engine/enums/Technology (search snippet)
- https://create.roblox.com/docs/monetize (search snippet)
- https://en.help.roblox.com/hc/articles/115001708126 (search snippet)
- https://devforum.roblox.com/t/new-advertising-policies-standards/4527365 (search snippet)
- https://devforum.roblox.com/t/is-voxel-lighting-better-than-futureshadowmap-lighting/2412784 (search snippet)
- Press on Q3 2026 results (above); primary: https://ir.roblox.com (not opened)
- Not reachable (403/404): en.help.roblox.com Terms of Use and Brand Guidelines articles; create.roblox.com/docs/environment/lighting-technologies.
