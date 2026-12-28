# yousef-web-builder skill (approved in chat)

- [x] SKILL.md: workflow, intake questions, rules
- [x] Starter site: bilingual, WhatsApp, gallery, save contact, PWA, vercel.json
- [x] References: bilingual/RTL, design directions, Vercel publishing
- [x] Pre-publish check script
- [x] Test: build a sample client site, check it in a browser in both languages on mobile and desktop
- [x] Package and send the .skill file

No change to the Yousef Doors site itself.

## Review

- Delivered as `yousef-web-builder.skill`; nothing in the Doors site changed.
- Browser test on a made-up client passed in both languages at 375px and 1280px.
- Found by looking at screenshots: `width`/`height` attributes stretch an image that uses `aspect-ratio` unless CSS sets `height: auto`. Fixed in the starter.
- Not tested: a real Vercel deployment, a real phone, automatic triggering of the skill in a new chat.
