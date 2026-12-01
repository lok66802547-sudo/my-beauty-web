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
The newer Vercel deployment dpl_AH5JMi5aNYgU67oceeKn36LsLcy9 includes the body page,
staff API, encrypted training assets and deployment configuration that are not
present in that Git snapshot. Its source-file responses are truncated by the
connector, so the full source cannot be faithfully reconstructed from this session.
Do not redeploy the older Git checkout over that newer version.

Copy the three shared presentation files from this branch into the latest complete
working checkout, run `node scripts/apply-brand-theme.mjs`, and keep its existing
body-page assets, server functions, access rules, routes and environment intact.
Follow its existing public-page and staff-access release checks before publishing.
Target remains Vercel project ec-beauty-new / prj_aTmULb3UbmdXgO2wJOR7H9ycoc9t,
team team_ZhiFXnUMrYZBORnMQJWsAfNz. No production deployment was changed here.

## Verified

Browser checks on the Git-backed preview covered nine desktop routes: homepage,
booking, payment, White Party, whitening DNA, Volnewmer, Moonlight Garden,
tightening DNA and skincare. Each had one global brand mark, the shared body font
and no document-wide horizontal overflow. Narrow iframe viewport checks covered
the homepage at 375px and seven main routes at 390px. Homepage dropdown expansion
and footer-brand uniqueness were checked. JavaScript syntax and Git whitespace
checks passed. Forms were not submitted. The latest Vercel body page and its
authenticated staff materials have not been verified with this stylesheet.
