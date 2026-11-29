# Design bookmarks: source details

This file was compiled on Nov 28, 2026. It covers Jackson's X "Design" bookmarks folder (10 posts) and his Inspora saved items (10). Agentic toasts appears in both lists. Every URL was fetched or checked through the API when this was written.

Each entry has a **Your note** line. Write what drew you to it in your own words. Say whether you like the whole piece or one part of it, such as the motion, the colors or one detail. Leave it blank if you're not sure. Inspora #9 and #10 repeat X #3 and X #2, so their notes go on the X entries.

## Summary

| Item | Best source | Type | License |
|---|---|---|---|
| Distortion waves (X #2, Inspora #10) | [Jakubantalik/Libraries.dev](https://github.com/Jakubantalik/Libraries.dev) `packages/distortion-waves` | Repo + npm | MIT |
| Voice visualizer (Inspora #7) | [Jakubantalik/Libraries.dev](https://github.com/Jakubantalik/Libraries.dev) `packages/voice-glow` | Repo + npm | MIT |
| Skullet (X #8) | [lochie/skullet](https://github.com/lochie/skullet) | Repo + npm | MIT |
| Anatomy (X #10) | [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy) | Repo | MIT |
| Crazy UI animation (X #4) | [d3motion.pro/resources](https://d3motion.pro/resources) | HTML library (closest match) | — |
| Seamless Safari (X #9) | [joshpuckett.me article](https://joshpuckett.me/seamless-mobile-safari) | Article CSS + live demos | — |
| RAG Pipeline (Inspora #1) | [interfaces.show/rag-pipeline](https://interfaces.show/rag-pipeline/) | Live demo (built bundle) | — |
| Agent Plan (Inspora #2) | [interfaces.show/agent-plan](https://interfaces.show/agent-plan/) | Live demo (built bundle) | — |
| Agent trail (X #6) | [AffectUI Pro docs](https://www.affectui.com/components/agent-trail) | Paid registry; docs only | — |
| All others | Original video or image | No code | — |

## X "Design" bookmarks

### 1. Dictation shader glow (Marked repost of @jbedln)
- **Your note:** cool distortion and glow effect, probably to be used sparingly
- Post: https://x.com/trymarked/status/2125547589357412592
- Original: https://x.com/jbedln/status/2118439042845114706 (Nov 5). It shows Jib's "Autumn Half" running-journal app.
- **Best source: video only, no public code.** Jib's GitHub has no shader repo. In a reply he said the shader itself is light. The expensive part is the page screenshot taken before the wave starts, which is how it runs in Safari, Dia and his Electron app.
- Fallback: the MP4 on the original post.

### 2. Distortion animation (aggregator repost of @Jakubantalik)
- **Your note:** same as 1
- Post: https://x.com/bestdesignsonx/status/2125741327342301492
- Originals: https://x.com/Jakubantalik/status/2122738787667349562 (Nov 17) and https://x.com/Jakubantalik/status/2120204589131870610 (Nov 10). This is the same work as Inspora #10.
- **Best source: repo** https://github.com/Jakubantalik/Libraries.dev (MIT)
- npm: `distortion-waves@0.1.0` (MIT), in `packages/distortion-waves`
- Demo: https://libraries.dev/waves
- What to inspect:
  - The WebGL2 GLSL (VERT, BLUR_FRAG and the wave pass) in `packages/distortion-waves/src/renderer.ts`
  - The React component, `DistortionWave.tsx`
  - The SwiftUI Metal port, `packages/distortion-waves/ports/ios/DistortionWavesKit/Sources/DistortionWavesKit/DistortionWaveShaders.metal`

### 3. Agentic toasts (@pitus_)
- **Your note:** like the motion and composition of these toasts. clean and simple.
- Post: https://x.com/pitus_/status/2125619571705196849
- **Best source: video only, no public code.** The replies have no repo or demo link, and philpitus.com is a consulting page.
- Fallback: https://media.inspora.design/posts/f5141ac5-c516-488f-a535-d87a6f8b0522.mp4

### 4. Crazy UI animation for free (@heyyashd)
- **Your note:** really like the OTP input on this one
- Post: https://x.com/heyyashd/status/2124116991514697991
- Author's reply ("Grab it from here"): https://x.com/heyyashd/status/2124153240463999117, pointing to https://d3motion.pro/resources
- **Best source: downloadable HTML library** of standalone files with no dependencies.
- The four clips show a notification list, a share-project invite, a 6-digit email OTP and a 0–100 slider. None of the 75 current files contain that on-screen text, so the exact files may have been changed or removed.
- Closest current files:
  - https://d3motion.pro/assets/resources/notification-stack.html
  - https://d3motion.pro/assets/resources/otp-verification.html
  - https://d3motion.pro/assets/resources/volume-brightness-sliders.html
- Fallback: the four MP4s on the post.

### 5. ignore, was a repost of inspora 7 below

### 6. Agent trail component (aggregator repost of @flohoeller)
- **Your note:** Like the smooth motion on this and the density with expand/collapse to render detailed information
- Post: https://x.com/bestsaasdesigns/status/2122179351454105703
- Original: https://x.com/flohoeller/status/2120905618168983565 (Nov 12)
- **Best source: paid Pro library docs** https://www.affectui.com/components/agent-trail
  - Install with `npx shadcn@latest add https://www.affectui.com/r/agent-trail.json`. The registry JSON returns 401 without a Pro token.
- The public MIT repo https://github.com/flohoeller/affectui does **not** include this component. It has only `skills/affectui/references/items/agent-trail.md`.
- What to inspect: the API and usage on the docs page, but not the implementation. There's no free source.

### 7. Access settings (@PostiauxCharles)
- **Your note:** Like the overall look and feel of this, plus the node flow diagram itself
- Post: https://x.com/PostiauxCharles/status/2113200319610122353
- **Best source: video only, no public code.** In replies he said it took about an hour to design and animate, and that access is shown as a graph with animated beams.
- Video: https://video.twimg.com/amplify_video/2113200119998758912/vid/avc1/2880x2160/AVFJ_8xg_h8uIqem.mp4

### 8. Skullet (@lochieaxon)
- **Your note:** love the seemless transition between loading and loaded states
- Post: https://x.com/lochieaxon/status/2117203756203061713 (it quotes the launch post https://x.com/lochieaxon/status/2116519949799960590)
- **Best source: repo** https://github.com/lochie/skullet (MIT)
- npm: `skullet@0.0.3` (MIT), in `packages/skullet`
- Demo and docs: https://skullet.lochie.me (also skullet.dev)
- What to inspect: the full library for React, Vue, Svelte and vanilla JS, including the layout measurement (`Range.getClientRects()`), the shadow-root shimmer and the SSR path.

### 9. Seamless backgrounds on mobile Safari (@joshpuckett)
- **Your note:** want to catalog and bake in hacks like this to make things look great on mobile safari
- Post: https://x.com/joshpuckett/status/2110588409861611777
- **Best source: live article and interactive demos** https://joshpuckett.me/seamless-mobile-safari. It has the complete CSS for the fixed edge strips and fades, and the JS and CSS of the "View" demos can be inspected. There's no dedicated repo.
- Runner-up: https://github.com/joe-bell/skills/blob/main/skills/apple-web-app/references/theme-color-and-status-bar.md (and `sources.md`), which has deeper notes on how Safari samples colors and was written with Josh.

### 10. Anatomy (@wheresryan22)
- **Your note:** cool isometric diagrams
- Post: https://x.com/wheresryan22/status/2108948624004526516
- **Best source: repo** https://github.com/wheresryan22/anatomy (MIT)
- Install: `npx skills add wheresryan22/anatomy -g`
- What to inspect:
  - `SKILL.md`
  - The drawing kit in `kit/`, especially `kit/gl.mjs` (the WebGL layer, `GLSL_ISO`) and `kit/iso-kit.mjs`
  - Examples such as `examples/raptor-engine` and `examples/ripple-tank`
  - `references/webgl.md`
- The companion site skills.wheresryan.sh/anatomy returned HTTP 402 when checked, so use the repo.

## Inspora saved items

Inspora pages are at `https://www.inspora.design/posts/<slug>`.

### 1. RAG Pipeline (@jeetnirnejak)
- **Your note:** like the composition and spacing of this a lot
- Inspora: https://www.inspora.design/posts/rag-pipeline
- Original: https://x.com/jeetnirnejak/status/2095507715556831429
- **Best source: live interactive demo** https://interfaces.show/rag-pipeline/, built with React, TypeScript, Tailwind and Motion and designed in Paper.
- There's no public repo. An earlier indexed `nirnejak/interactive-interfaces` now returns 404.
- What to inspect: the built Next.js JS and CSS under `/_next/static`.
- Fallback: https://media.inspora.design/posts/853f7be4-b028-40dd-9a3f-35036e0ffd6d.mp4

### 2. Agent Plan (@jeetnirnejak)
- **Your note:** nice mini-wizard
- Inspora: https://www.inspora.design/posts/agent-plan
- Original: https://x.com/jeetnirnejak/status/2051294751694192794
- **Best source: live interactive demo** https://interfaces.show/agent-plan/. It's the same stack as #1, and there's no public repo.
- In replies he said he drafts with Paper MCP and Claude Code, then finishes the UI and adds Motion.
- Fallback: https://media.inspora.design/posts/97f6f169-609b-4634-b5db-b7a58bd1cef2.mp4

### 3. Wallet onboarding flow (Nick Pyl)
- **Your note:** really nice onboarding
- Inspora: https://www.inspora.design/posts/onboarding-flow
- Original: https://x.com/nickpyl/status/1949745464338784725 (the handle is nickpyl)
- **Best source: video only.** It's product UI from Fuse Wallet, with no official code or Figma.
- Unofficial runner-up: https://github.com/georgecartridge/FuseAppOnboarding, a SwiftUI recreation by someone else, not his code.

### 4. Tests visualised (@zzzzshawn)
- **Your note:** cool component
- Inspora: https://www.inspora.design/posts/tests-visualised
- Original: https://x.com/zzzzshawn/status/2119398278337073555 (Nov 8). It quotes his earlier "Agent diff chart," https://x.com/zzzzshawn/status/2118908341795905841, which is also video only.
- **Best source: video only, no public code.**
- Fallback: https://media.inspora.design/posts/c54953c8-6c2b-4fc7-9fa3-79b27ad02650.mp4

### 5. Japan trip UI (@abtste11a, Stella Peng)
- **Your note:** Like this look and feel a lot
- Inspora: https://www.inspora.design/posts/japan-trip-ui
- Original: https://x.com/abtste11a/status/2119889892113273275
- **Best source: video only, no public code.** It isn't on https://ruocanpeng.com/.

### 6. Patient funnel visualization (@umitceliks)
- **Your note:** this is probably even a bit too playful, but like the reactivity, colors, and spacing
- Inspora: https://www.inspora.design/posts/patient-funnel-visualization
- Original: https://x.com/umitceliks/status/2120476578622669278
- **Best source: video only, no public code.** He said he designed it in Figma and then had Claude code it, but he hasn't published either.
- Fallback: https://media.inspora.design/posts/e31247ad-1b71-4ce8-9bf5-ded09c4e8b75.mp4

### 7. Audio-reactive voice visualizer (@Jakubantalik)
- **Your note:** this is about as playful as I'd go. I like the way the particles react inside the container both are physical objects.
- Inspora: https://www.inspora.design/posts/audio-reactive-voice-visualizer
- Original: https://x.com/Jakubantalik/status/2123457524070273426
- **Best source: repo** https://github.com/Jakubantalik/Libraries.dev, in `packages/voice-glow` (MIT)
- npm: `voice-glow@0.5.0` (MIT)
- Demo: https://libraries.dev/voice
- What to inspect:
  - `src/VoiceBeam.tsx`
  - `audio.ts`, which has the AnalyserNode and voice bands
  - `look.ts` and `pixel.ts`
  - The SwiftUI Metal port, `packages/voice-glow/ports/ios/VoiceGlowKit`
- Emotion detection, live transcripts and processing are listed as VoiceGlow Pro features on iOS.
- Fallback: https://media.inspora.design/posts/49aa34b7-8289-40c5-9513-c943b1672acc.mp4

### 8. Green dotted button (@Barbapapapps, Julien Sagot)
- **Your note:** I like the glow interaction between two components and color contrast on this one
- Inspora: https://www.inspora.design/posts/green-dotted-button
- Original: https://x.com/Barbapapapps/status/2124219792261571045
- **Best source: still image, no public code.** https://pbs.twimg.com/media/HXq-Ov4XYAAL7Fs.jpg

### 9. Agentic toasts (@pitus_)
- Inspora: https://www.inspora.design/posts/agentic-toasts
- This is the same post as X #3.

### 10. Distortion Waves Library (@Jakubantalik)
- Inspora: https://www.inspora.design/posts/distortion-waves-library
- Original: https://x.com/Jakubantalik/status/2122738787667349562
- This is the original of X #2, with the same repo, npm package and demo.
- Fallback: https://media.inspora.design/posts/4800dd90-1da1-4377-8e87-e0d5b4c80dce.mp4
