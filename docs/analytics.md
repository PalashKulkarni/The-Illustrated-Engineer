# Journey analytics

The Vercel **Production** environment uses NEXT_PUBLIC_GA_MEASUREMENT_ID=G-RMNW1Z0ZGL, for the property **The Illustrated Engineer** and stream **The Illustrated Engineer — Production**. Expose Vercel’s system environment variables. The tag is eligible only on the production HTTPS root at palash-being-built.vercel.app. Normal localhost and Vercel previews are silent. [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables)

The application loads one asynchronous Google tag after the visitor chooses Accept analytics. The tag sends one explicit page_view per document, with automatic page views disabled and the canonical page location and referrer origin supplied explicitly. This permits the tag’s standard session and engagement reporting, traffic attribution, device, browser and geographic reports, subject to consent and browser settings. The chapter and exhibit events below describe the one continuous page. [Google tag configuration](https://developers.google.com/tag-platform/gtagjs/reference)

## Journey events

Chapter and project dwell require the active region to occupy at least half of the smaller of the viewport or the region height. Chapter completion uses the previously viewed active chapter’s bottom edge, which must remain between 42% of viewport height and the bottom edge plus 2 px. Hidden tabs clear pending dwell. Brief intersections and scroll reversals therefore cannot fire repeated milestones.

| Event | Trigger | Custom parameters |
| --- | --- | --- |
| journey_started | The Person meets the 700 ms chapter dwell. Once per attempt. | None |
| chapter_viewed | An active chapter meets a 700 ms dwell. Once per chapter per attempt. | chapter_id, chapter_number, chapter_name |
| chapter_completed | A previously viewed active chapter meets its completion boundary for 500 ms. Once per chapter per attempt. | chapter_id, chapter_number, chapter_name |
| project_viewed | An active project meets a 650 ms dwell. Once per project per attempt. | project_id, project_name |
| project_source_clicked | Deliberate activation of the exhibit’s repository link. | project_id, project_name |
| technical_details_opened | First open of an Under the Hood disclosure for that project per attempt. | project_id, project_name |
| character_video_completed | The player reaches its configured endpoint or natural end and presents its resting state. Once per scene per attempt. | character_id |
| audio_enabled | The visitor turns on character audio. Restoring a preference or turning audio off sends no event. | None |
| journey_completed | The final composition is at least half visible for 850 ms. Once per attempt. | None |
| journey_restarted | Deliberate activation of the Ending’s journey restart link. | None |
| contact_clicked | Deliberate activation of one of the three contact links. | contact_type |

A journey attempt begins when a consented document starts observing milestones, or when the visitor restarts. Restart clears milestone deduplication and preserves consent and audio preferences. It creates no page view. Cancelled, failed and reduced-motion performances produce no completion. Repository and contact links work independently of Google.

Reaching the ending says that someone saw the final composition. Use chapter_completed events for individual chapter boundaries and a chapter funnel for the ordered path through the journey.

## Privacy choices

Until acceptance, the page makes no Google tag requests. Declining keeps the experience fully usable. The browser stores the choice. At the end of the page, Preferences lets the visitor change it. Withdrawal turns off collection, drops queued events and expires the host’s GA cookies. Character sound has a separate preference and starts muted. Consent or audio choices made before analytics is active are never replayed as historical events.

The implementation sends fixed chapter, project and scene identifiers or one of email, linkedin and github as the contact type. It sends neither contact addresses nor outbound URLs, query strings, hashes, arbitrary inputs, custom user identifiers or playback recordings. Google Signals, ads storage, ad personalization, ad user data and URL passthrough are disabled in code. Enabled GA4 may still use its standard consented analytics cookies and report aggregate device and location data. [Basic consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode) · [Privacy settings](https://developers.google.com/tag-platform/security/guides/privacy)

## Test and verify

1. Locally in PowerShell, run the commands below and open the root on localhost. Accept, inspect dataLayer in DevTools and verify zero requests to Google tag and collection endpoints. Decline or change the preference to check inactivity. The mock uses G-LOCALTEST0 and is loopback-only. A reload begins a new page view after consent. Restart begins a fresh attempt within the existing page. The project also includes targeted tests under npm test.
2. After the approved launch, use Google Tag Assistant for a single opted-in test session on the public root. Verify one page_view and representative journey events and approved parameters in Admin → DebugView. Close the debug session afterward. Verify an ordinary opted-in landing in Reports → Realtime. Verify separately in a fresh declined session and on a Vercel Preview URL, where there should be no tag requests. [DebugView](https://support.google.com/analytics/answer/7201382) · [Realtime](https://support.google.com/analytics/answer/9271392)
3. In the GA4 stream settings, turn off Enhanced measurement so outbound clicks, site search, page history changes, forms, file downloads and generic scroll events cannot conflict with the intended payload. Verify there are no other installed tags or automatically created overlapping events. Review the account’s data sharing and retention choices, keep Google Signals and ads links off, and choose the shortest retention that supports the reporting need. [Enhanced measurement](https://support.google.com/analytics/answer/9216061) · [Data retention](https://support.google.com/analytics/answer/7667196)
4. Create event-scoped custom dimensions for chapter_id, project_id, character_id and contact_type. Add chapter_name and project_name if display labels are needed. The stable chapter_id can drive the funnel without chapter_number as a dimension. contact_clicked is a useful optional key event. journey_completed is another option if it is labelled as reaching the ending. [Custom dimensions](https://support.google.com/analytics/answer/14239696) · [Key events](https://support.google.com/analytics/answer/13128484)
5. Create a closed Funnel exploration with six steps. Set each to Event name equals chapter_viewed and chapter_id equals, in sequence, person, foundations, work, contributions, problem-solver and ending. Use indirectly followed steps so other events can occur between them. Duplicate the exploration with chapter_completed to measure boundary arrival. GA4’s funnel is user-scoped. No persistent journey-attempt ID is collected, so repeated visits may contribute across attempts in a reporting window. [Funnel exploration](https://support.google.com/analytics/answer/9327974)

~~~powershell
$env:JOURNEY_ANALYTICS_TEST_MODE='1'
npm run dev
# After stopping the dev server
Remove-Item Env:JOURNEY_ANALYTICS_TEST_MODE
~~~

The property setup, custom dimensions, key events, funnel and live DebugView/Realtime verification require owner access. Local checks use the mock and synthetic events stay local.
