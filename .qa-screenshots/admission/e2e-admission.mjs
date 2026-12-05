import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:3000';
const OUT = path.resolve('.qa-screenshots/admission');

async function main() {
  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    // 1. DESKTOP 1440x900
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
    });
    const page = await context.newPage();

    const consoleErrors = [];
    const failedRequests = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!txt.includes('WebSocket') && !txt.includes('hmr')) {
          consoleErrors.push(txt);
        }
      }
    });
    page.on('requestfailed', (req) => {
      const url = req.url();
      if (!url.includes('pagead2') && !url.includes('fonts.googleapis') && !url.includes('hmr')) {
        failedRequests.push(`${req.method()} ${url} (${req.failure()?.errorText})`);
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('pagead2')) {
        failedRequests.push(`HTTP ${res.status()} ${res.url()}`);
      }
    });

    // 1a. Forms Catalogue check
    await page.goto(`${BASE}/forms/`, { waitUntil: 'networkidle' });
    const thumbOk = await page.evaluate(() => {
      const img = document.querySelector('img[src*="student-admission-thumb.png"]');
      return img ? { found: true, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight } : { found: false };
    });
    results.push({ test: 'catalogue_thumbnail', ...thumbOk });
    if (!thumbOk.found || thumbOk.naturalWidth === 0) {
      throw new Error('Admission form thumbnail missing or failed to load on /forms/');
    }
    await page.screenshot({ path: path.join(OUT, 'e2e-forms-catalog.png'), fullPage: false });

    // 1b. Preserve HSP route check
    await page.goto(`${BASE}/forms/hsp-mis-upobritti/`, { waitUntil: 'networkidle' });
    const hspTitle = await page.title();
    const hspBodyLen = await page.evaluate(() => document.body.innerText.trim().length);
    results.push({ test: 'hsp_preserved', hspTitle, hspBodyLen });
    if (hspBodyLen < 100) throw new Error('HSP route failed to render');

    // 1c. Admission Form Route — Title, Assets & Live 5-page Vector PDF Preview
    await page.goto(`${BASE}/forms/student-admission-registration/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('canvas', { timeout: 20000 });
    // Wait until canvas has non-zero bitmap rendered
    await page.waitForFunction(() => {
      const c = document.querySelector('canvas');
      return c && c.width > 100 && c.height > 100;
    }, { timeout: 20000 });

    const enTitle = await page.title();
    results.push({ test: 'en_title', enTitle });
    if (!enTitle.includes('School Admission Form Bangladesh')) {
      throw new Error(`Unexpected EN title: ${enTitle}`);
    }

    // Verify zero console/network errors during initial HarfBuzz + PDF.js render
    results.push({ test: 'initial_errors', consoleErrors: [...consoleErrors], failedRequests: [...failedRequests] });

    // Fill School Profile and opt-in to Save Locally
    await page.fill('input[data-field="school.schoolNameBn"]', 'কুমিল্লা জিলা স্কুল');
    await page.fill('input[data-field="school.eiin"]', '105818');
    await page.fill('input[data-field="school.district"]', 'কুমিল্লা');

    const rememberCb = page.locator('input[data-testid="remember-school-checkbox"]');
    await rememberCb.check();
    await page.click('button[data-testid="save-school-btn"]');
    await page.waitForTimeout(300);

    // Reload page and verify school profile auto-restored, while student fields remain empty
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('canvas', { timeout: 20000 });
    const restoredSchoolName = await page.inputValue('input[data-field="school.schoolNameBn"]');
    const restoredEiin = await page.inputValue('input[data-field="school.eiin"]');
    results.push({ test: 'school_profile_persist', restoredSchoolName, restoredEiin });
    if (restoredSchoolName !== 'কুমিল্লা জিলা স্কুল' || restoredEiin !== '105818') {
      throw new Error(`School profile did not persist: ${restoredSchoolName} / ${restoredEiin}`);
    }

    // Fill Student Info (Section 1)
    await page.click('button[data-section-tab="1"]');
    await page.fill('input[data-field="studentNameBn"]', 'আরিফুর রহমান');
    await page.fill('input[data-field="studentNameEn"]', 'ARIFUR RAHMAN');
    await page.fill('input[data-field="birthRegNo"]', '20121912345678901');
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, 'e2e-desktop-editor.png'), fullPage: false });

    // Switch PDF preview to Page 5 and verify render
    await page.click('button[data-pdf-page="5"]');
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, 'e2e-desktop-page5.png'), fullPage: false });

    // Test Filled PDF Download
    const [dlFilled] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('button[data-testid="download-filled-pdf"]'),
    ]);
    const filledPath = await dlFilled.path();
    const filledSize = filledPath ? fs.statSync(filledPath).size : 0;
    results.push({ test: 'download_filled_pdf', filename: dlFilled.suggestedFilename(), size: filledSize });
    if (filledSize < 500_000) throw new Error(`Filled PDF download too small: ${filledSize}`);

    // Test Blank PDF Download
    const [dlBlank] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('button[data-testid="download-blank-pdf"]'),
    ]);
    const blankPath = await dlBlank.path();
    const blankSize = blankPath ? fs.statSync(blankPath).size : 0;
    results.push({ test: 'download_blank_pdf', filename: dlBlank.suggestedFilename(), size: blankSize });
    if (blankSize < 500_000) throw new Error(`Blank PDF download too small: ${blankSize}`);

    // Test "Next Student" confirmation & reset
    await page.click('button[data-testid="next-student-btn"]');
    await page.click('button[data-testid="confirm-next-student-btn"]');
    await page.waitForTimeout(300);
    const clearedStudentName = await page.inputValue('input[data-field="studentNameBn"]');
    await page.click('button[data-section-tab="0"]');
    const keptSchoolName = await page.inputValue('input[data-field="school.schoolNameBn"]');
    results.push({ test: 'next_student_reset', clearedStudentName, keptSchoolName });
    if (clearedStudentName !== '' || keptSchoolName !== 'কুমিল্লা জিলা স্কুল') {
      throw new Error('Next Student reset failed!');
    }

    // Delete saved school profile & verify gone on reload
    await page.click('button[data-testid="delete-school-btn"]');
    await page.reload({ waitUntil: 'networkidle' });
    const afterDeleteSchool = await page.inputValue('input[data-field="school.schoolNameBn"]');
    results.push({ test: 'delete_school_profile', afterDeleteSchool });
    if (afterDeleteSchool !== '') throw new Error('Deleted school profile still persisted!');

    // Test Address Linking & GPS Helper Guardrails (Section 3)
    await page.click('button[data-section-tab="3"]');
    await page.fill('input[data-field="permanentAddress.villageRoad"]', 'স্টেশন রোড');
    await page.check('input[data-testid="present-same-checkbox"]');
    const linkedPresentVillage = await page.inputValue('input[data-field="presentAddress.villageRoad"]');
    await page.uncheck('input[data-testid="present-same-checkbox"]');
    results.push({ test: 'address_linking', linkedPresentVillage });
    if (linkedPresentVillage !== 'স্টেশন রোড') throw new Error('Address linking failed!');

    // Mock geolocation: granted inside Bangladesh (Cumilla) -> suggests Present Address ONLY
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
          getCurrentPosition: (success) => {
            setTimeout(() => {
              success({ coords: { latitude: 23.4607, longitude: 91.1809, accuracy: 80 } });
            }, 50);
          },
        },
      });
    });
    await page.click('button[data-testid="gps-locate-btn"]');
    await page.waitForTimeout(400);
    const gpsPresentDistrict = await page.inputValue('input[data-field="presentAddress.district"]');
    const gpsPermDistrict = await page.inputValue('input[data-field="permanentAddress.district"]');
    results.push({ test: 'gps_offline_suggest', gpsPresentDistrict, gpsPermDistrict });
    if (gpsPresentDistrict !== 'কুমিল্লা' || gpsPermDistrict !== '') {
      throw new Error(`GPS suggestion wrong: present=${gpsPresentDistrict}, perm=${gpsPermDistrict}`);
    }

    // Test late async GPS response MUST NOT overwrite manual edit!
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
          getCurrentPosition: (success) => {
            setTimeout(() => {
              success({ coords: { latitude: 24.8949, longitude: 91.8687, accuracy: 50 } }); // Sylhet
            }, 400);
          },
        },
      });
    });
    await page.fill('input[data-field="presentAddress.district"]', '');
    await page.click('button[data-testid="gps-locate-btn"]');
    await page.waitForTimeout(80);
    // User manually types Dhaka before slow GPS returns Sylhet
    await page.fill('input[data-field="presentAddress.district"]', 'ঢাকা');
    await page.waitForTimeout(550);
    const afterLateGps = await page.inputValue('input[data-field="presentAddress.district"]');
    results.push({ test: 'gps_late_response_guard', afterLateGps });
    if (afterLateGps !== 'ঢাকা') {
      throw new Error(`Late GPS overwrote manual edit! Got: ${afterLateGps}`);
    }

    // Test Bengali locale switch title
    const langBtn = page.locator('header button:has-text("বাংলা"), header button:has-text("BN")').first();
    if (await langBtn.count()) {
      await langBtn.click();
      await page.waitForTimeout(300);
      const bnTitle = await page.title();
      results.push({ test: 'bn_title', bnTitle });
    }

    await context.close();

    // 2. MOBILE 390x844
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const mPage = await mobileCtx.newPage();
    const mErrors = [];
    mPage.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('WebSocket') && !msg.text().includes('hmr')) {
        mErrors.push(msg.text());
      }
    });

    await mPage.goto(`${BASE}/forms/student-admission-registration/`, { waitUntil: 'networkidle' });
    await mPage.waitForTimeout(600);
    const overflowFill = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    await mPage.screenshot({ path: path.join(OUT, 'e2e-mobile-form.png'), fullPage: false });

    // Switch to Print Preview tab on mobile
    await mPage.click('button[data-testid="mobile-tab-preview"]');
    await mPage.waitForFunction(() => {
      const c = document.querySelector('canvas');
      return c && c.width > 100 && c.height > 100;
    }, { timeout: 20000 });
    await mPage.waitForTimeout(400);
    const overflowPreview = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    await mPage.screenshot({ path: path.join(OUT, 'e2e-mobile-preview.png'), fullPage: false });

    results.push({ test: 'mobile_checks', overflowFill, overflowPreview, mErrors });
    if (overflowFill.scrollWidth > overflowFill.clientWidth + 2 || overflowPreview.scrollWidth > overflowPreview.clientWidth + 2) {
      throw new Error(`Mobile horizontal overflow detected: fill=${JSON.stringify(overflowFill)}, preview=${JSON.stringify(overflowPreview)}`);
    }

    await mobileCtx.close();

    console.log(JSON.stringify({ ok: true, results }, null, 2));
    if (consoleErrors.length > 0 || failedRequests.length > 0 || mErrors.length > 0) {
      console.error('Errors detected:', { consoleErrors, failedRequests, mErrors });
      process.exit(1);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('E2E FAILED:', err);
  process.exit(1);
});
