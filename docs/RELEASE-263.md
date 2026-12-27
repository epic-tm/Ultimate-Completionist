# 263-achievement release — 27 December 2026

The active catalogue contains 165 existing v2 IDs and 98 additions, for 263 achievements. The retired research ID and all historical catalogue rows remain intact. Confirmed members can self-track; the Legacy Archive navigation is hidden, not deleted. Evidence permissions remain unchanged and evidence review uses previously published criteria.

Production migration `20261227161501_achievement_catalogue_263_additions` was applied after a rollback dry run. Existing catalogue definitions, member records, claim and award rows were preserved. The migration does not write quest saves. Browser desktop/mobile and staging SQL fixture checks passed in [run 52135904857](https://github.com/epic-tm/Ultimate-Completionist/actions/runs/52135904857). Production account sign-in was not exercised; native Safari has not been independently tested.
