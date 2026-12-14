# Character media

The portfolio ships ten transparent VP9 WebM takes and twenty keyed WebP stills. The browser plays each selected take at its recorded speed and uses its media clock to advance dialogue. The ending still comes from the selected resting frame. Reduced motion and video failure preserve the illustration and transcript.

- Put release-ready media under [public/illustrated/motion](../public/illustrated/motion). Keep the original clips and artwork in the private archive.
- Register the video name and last frame in [clips.ts](../src/features/journey/character/clips.ts). Set the actual playback endpoint, poster, rest image, crop dimensions and eligibility thresholds in [performances.ts](../src/features/journey/character/performances.ts).
- Keep clips at 24 fps unless coordinating the asset export and timing configuration together. The approved welcome rests at frame 153 and education at frame 186. Neither requires trimming its source.
- Edit [illustrated-dialogue.ts](../src/content/illustrated-dialogue.ts) in media seconds. Check phrases against the recorded audio and keep cues within playback. Validate the alpha channel, matching start and end poses, mobile framing and reduced motion. Run npm test to check the released asset catalog.

## Credits

The repository includes the portfolio artwork and recorded performances required to run the site. Their publication does not grant a separate reuse license. The four programming brand marks are used as labels and come from the Simple Icons collection. Brand rights and usage terms still apply. [Simple Icons license](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md) · [Brand disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)

The adapted QuantumTrade engine keeps its MIT attribution in source and at the [published notice](../public/illustrated/notices/quantumtrade.txt).
