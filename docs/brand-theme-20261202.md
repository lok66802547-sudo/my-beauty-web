# EC BEAUTY shared presentation update

Use EC BEAUTY / 易思美容 consistently. The original white logo pixels are preserved;
a dark brown backing provides contrast. Standard pages place the brand in their
header and footer. The immersive showroom uses a small lower-left brand link.

The shared stylesheet uses Noto Serif TC for headings and Noto Sans TC for body
text. Body and control text use 16px; secondary labels use 14px. Desktop heading
levels top out at 56px / 36px / 24px, with fluid smaller sizes on narrow screens.
The palette follows the muscle/fascia page: ivory, sand, brown, terracotta, muted gold.

## Apply to the complete current source

The Git main snapshot is 7b7443d5378f8d2af7abf1762b043686d9a4dff9.
The newer Vercel deployment includes the body page, staff API, encrypted training
assets and routing that are not yet in that Git snapshot. Preserve the complete
Vercel source by redeploying its deployment ID without a replacement files list.
A per-deployment build command downloads this branch's presentation files at an
immutable commit, verifies SHA-256 digests, and applies the HTML connection script.
This keeps existing source files, server functions, access rules and routes intact.
Do not deploy the older Git main snapshot over the complete current version.

Target: Vercel project ec-beauty-new / prj_aTmULb3UbmdXgO2wJOR7H9ycoc9t,
team team_ZhiFXnUMrYZBORnMQJWsAfNz, https://ec-beauty-new.vercel.app/.
Use the latest complete deployment ID as the base, preview and verify the public
body page, images and unauthenticated staff-access behavior before production.

## Verified

Browser checks on the Git-backed preview covered nine desktop routes: homepage,
booking, payment, White Party, whitening DNA, Volnewmer, Moonlight Garden,
tightening DNA and skincare. Each had one global brand mark, the shared body font
and no document-wide horizontal overflow. Narrow iframe viewport checks covered
the homepage at 375px and seven main routes at 390px. Homepage dropdown expansion
and footer-brand uniqueness were checked. JavaScript syntax and Git whitespace
checks passed. Forms were not submitted. The latest Vercel body page and its
authenticated staff materials have not been verified with this stylesheet.
