// node tools/video-publish.test.mjs — the training video names publish-to-site.mjs sends (the website's
// inc/video-upload.php checks the same rule on its side).
import { videoNameOk } from './publish-to-site.mjs';
let fails = 0;
const t = (name, want) => { const got = videoNameOk(name); if (got !== want) { fails++; console.log(`FAIL ${name}: ${got}`); } else console.log(`ok   ${name} -> ${want}`); };
t('FirstDayDisplayPro-2.13.0-03-static-slides-and-pictures.mp4', true);
t('FirstDayDisplayLite-2.6.3-05-use-your-phone.mp4', true);
t('FirstDaySites-07-the-prayer-list.mp4', true);
t('FirstDaySermonUploader-1.1.2-01-link-and-choose-the-folder.mp4', true);
t('FirstDayDisplayPro-2.6.x-03-static-slides-and-pictures.mp4', false); // a Help page name, not a file
t('FirstDayDisplayPro-02.6.3-03-x.mp4', false);
t('FirstDayDisplayPro-2.6.3-3-x.mp4', false);
t('FirstDayDisplayPro-2.6.3-03-X.mp4', false);
t('FirstDayDisplayPro-2.6.3-03-x.php', false);
t('FirstDayDisplayPro-2.6.3-03-x.php.mp4', false);
t('../FirstDaySites-07-x.mp4', false);
t('FirstDaySites-07-a--b.mp4', false);
t('firstdaysites-07-x.mp4', false);
t('FirstDaySites-07-' + 'a'.repeat(120) + '.mp4', false);
t(42, false);
process.exit(fails ? 1 : 0);
