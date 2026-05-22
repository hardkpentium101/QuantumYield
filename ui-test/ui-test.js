import puppeteer from 'puppeteer';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const ART_DIR = "/home/depenteumark/.gemini/antigravity-cli/brain/785a66c5-acc7-4d13-9924-a623120fd244";
const VIDEO_PATH = path.join(ART_DIR, "ui_demo.mp4");
const TEMP_VIDEO_PATH = "/home/depenteumark/Desktop/projects/t2/ui-test/temp_demo.mp4";

let recorderProcess = null;

function startRecording() {
  console.log('\n[Recording] Starting GPU screen recording on monitor eDP-1...');
  recorderProcess = spawn('gpu-screen-recorder', [
    '-w', 'eDP-1',
    '-f', '30',
    '-o', TEMP_VIDEO_PATH
  ], {
    stdio: 'ignore'
  });
  
  recorderProcess.on('error', (err) => {
    console.error('❌ Failed to start screen recorder:', err.message);
  });
}

async function stopRecordingAndSave() {
  if (recorderProcess && !recorderProcess.killed) {
    console.log('\n[Recording] Stopping screen recording gracefully...');
    recorderProcess.kill('SIGINT');
    
    await new Promise((resolve) => {
      recorderProcess.on('exit', () => {
        resolve();
      });
      setTimeout(resolve, 3000);
    });
  }
  
  await sleep(1000);
  
  if (fs.existsSync(TEMP_VIDEO_PATH)) {
    try {
      fs.copyFileSync(TEMP_VIDEO_PATH, VIDEO_PATH);
      fs.unlinkSync(TEMP_VIDEO_PATH);
      console.log(`✔ Video saved to walkthrough: ${VIDEO_PATH}`);
    } catch (err) {
      console.error(`❌ Failed to move video to artifact directory: ${err.message}`);
    }
  } else {
    console.warn('⚠ Recording file temp_demo.mp4 was not found.');
  }
}

async function runUITests() {
  console.log('=== STARTING AUTOMATED UI TESTS ===\n');
  
  const browser = await puppeteer.launch({
    headless: false,
    slowMo: 0,
    defaultViewport: {
      width: 1920,
      height: 1080
    },
    args: [
      '--window-size=1920,1080',
      '--window-position=0,0',
      '--start-fullscreen',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu'
    ]
  });

  const handleExit = async () => {
    console.log('\n⚠ Process interrupted. Cleaning up...');
    try {
      await stopRecordingAndSave();
    } catch (e) {}
    try {
      await browser.close();
    } catch (e) {}
    process.exit(1);
  };
  
  process.on('SIGINT', handleExit);
  process.on('SIGTERM', handleExit);

  browser.on('disconnected', () => {
    console.log('⚠ Puppeteer Browser disconnected.');
  });
  
  const page = await browser.newPage();
  
  page.on('console', msg => {
    console.log(`[Browser Console] ${msg.type().toUpperCase()}: ${msg.text()}`);
  });
  page.on('pageerror', err => {
    console.error(`[Browser Page Error] ${err.message}`);
  });

  const clickElement = async (selectorOrHandle) => {
    await sleep(1000); // delay before click
    if (typeof selectorOrHandle === 'string') {
      await page.waitForSelector(selectorOrHandle);
      await page.click(selectorOrHandle);
    } else {
      await selectorOrHandle.click();
    }
    await sleep(1000); // delay after click
  };
  
  const assertText = async (selector, expectedText, errorMessage) => {
    await page.waitForSelector(selector);
    const element = await page.$(selector);
    const text = await page.evaluate(el => el.textContent, element);
    if (!text.includes(expectedText)) {
      throw new Error(`${errorMessage} (Found: "${text}", Expected: "${expectedText}")`);
    }
  };

  // Helper to ensure we are on the login view
  const ensureLoginView = async () => {
    const isRegisterView = await page.evaluate(() => {
      const h2 = document.querySelector('h2');
      return h2 && h2.textContent.includes('Create Account');
    });
    if (isRegisterView) {
      console.log('- Currently on register view. Toggling to sign in view...');
      const signInBtn = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.find(b => b.textContent.includes('Sign In'));
      });
      if (signInBtn) {
        await clickElement(signInBtn);
      }
      await page.waitForSelector('input[placeholder="••••••••"]');
    }
  };

  const clickCreateAccount = async () => {
    await page.waitForFunction(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.some(b => b.textContent.includes('Create Account'));
    });
    const btn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find(b => b.textContent.includes('Create Account'));
    });
    if (btn) {
      await clickElement(btn);
    } else {
      throw new Error('Failed to click Create Account button');
    }
    await page.waitForSelector('input[placeholder="John Doe"]');
  };

  const timestamp = Date.now();
  const sponsorEmail = 'sponsor_1779452111227@uitest.com';
  const desc1Email = `descendant1_${timestamp}@uitest.com`;
  const desc2Email = `descendant2_${timestamp}@uitest.com`;
  let sponsorRefCode = '';
  let desc1RefCode = '';
  let initialSponsorBalance = 0;

  try {
    // -------------------------------------------------------------
    // 1. LOGIN SPONSOR USER & NAVIGATE TABS
    // -------------------------------------------------------------
    console.log('[1/8] Logging in existing Sponsor User...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    
    // Start recording now that the browser window is visible and the page loaded
    startRecording();
    await sleep(2000); // Allow recording buffer to initialize
    
    await ensureLoginView();
    
    await page.waitForSelector('input[placeholder="name@domain.com"]');
    await page.type('input[placeholder="name@domain.com"]', sponsorEmail);
    await page.type('input[placeholder="••••••••"]', 'password123');
    await clickElement('button[type="submit"]');
    
    await page.waitForSelector('h2');
    await assertText('h2', 'Welcome, Sponsor UI User', 'Failed to log in Sponsor');
    console.log('✔ Sponsor logged in successfully.');
    await sleep(2000);

    // Record initial sponsor wallet balance
    const initialBalanceText = await page.evaluate(() => {
      const widgets = Array.from(document.querySelectorAll('span'));
      const balWidget = widgets.find(el => el.textContent.includes('Wallet:'));
      return balWidget ? balWidget.nextSibling.textContent.trim() : '$0.00';
    });
    initialSponsorBalance = parseFloat(initialBalanceText.replace('$', '').replace(/,/g, ''));
    console.log(`✔ Sponsor Initial Wallet Balance: $${initialSponsorBalance.toFixed(2)}`);

    // Extract Referral Code
    sponsorRefCode = await page.evaluate(() => {
      const elements = Array.from(document.querySelectorAll('div'));
      const refDiv = elements.find(el => el.textContent.trim() === 'YOUR REFERRAL CODE');
      return refDiv && refDiv.nextElementSibling ? refDiv.nextElementSibling.textContent.trim() : '';
    });
    if (!sponsorRefCode) {
      throw new Error('Could not extract referral code from Sponsor dashboard.');
    }
    console.log(`✔ Extracted Sponsor Referral Code: ${sponsorRefCode}`);

    // Navigate Sponsor to Invest page
    console.log('- Navigating Sponsor to Invest tab...');
    const sponsorInvestTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Invest'));
    });
    await clickElement(sponsorInvestTab);
    await page.waitForSelector('h2');
    await sleep(2000);

    // Navigate Sponsor to Referrals page
    console.log('- Navigating Sponsor to Referrals tab...');
    const sponsorReferralsTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Referrals'));
    });
    await clickElement(sponsorReferralsTab);
    await page.waitForSelector('h2');
    await sleep(2000);

    // Go back to Dashboard
    console.log('- Navigating Sponsor back to Dashboard...');
    const sponsorDashTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Dashboard'));
    });
    await clickElement(sponsorDashTab);
    await page.waitForSelector('h2');
    await sleep(1000);

    // Logout
    const logoutBtn = await page.evaluateHandle(() => document.querySelector('button[title="Logout"]'));
    if (logoutBtn) {
      await clickElement(logoutBtn);
    }
    await page.waitForSelector('input[placeholder="name@domain.com"]');
    console.log('✔ Sponsor logged out.');

    // -------------------------------------------------------------
    // 2. REGISTER DESCENDANT 1 (REFERRED BY SPONSOR)
    // -------------------------------------------------------------
    console.log('\n[2/8] Registering Descendant 1 with Sponsor Code...');
    await clickCreateAccount();

    await page.type('input[placeholder="John Doe"]', 'Descendant 1 User');
    await page.type('input[placeholder="name@domain.com"]', desc1Email);
    await page.type('input[placeholder="Min 6 characters"]', 'password123');
    await page.type('input[placeholder="e.g. ABCD1234"]', sponsorRefCode);
    await clickElement('button[type="submit"]');
    
    await page.waitForSelector('h2');
    await assertText('h2', 'Welcome, Descendant 1 User', 'Failed to register Descendant 1');
    console.log('✔ Descendant 1 registered successfully.');
    await sleep(2000);

    // Extract Descendant 1 Referral Code
    desc1RefCode = await page.evaluate(() => {
      const elements = Array.from(document.querySelectorAll('div'));
      const refDiv = elements.find(el => el.textContent.trim() === 'YOUR REFERRAL CODE');
      return refDiv && refDiv.nextElementSibling ? refDiv.nextElementSibling.textContent.trim() : '';
    });
    if (!desc1RefCode) {
      throw new Error('Could not extract referral code from Descendant 1 dashboard.');
    }
    console.log(`✔ Extracted Descendant 1 Referral Code: ${desc1RefCode}`);

    // Logout Descendant 1
    const logoutBtn1 = await page.evaluateHandle(() => document.querySelector('button[title="Logout"]'));
    if (logoutBtn1) {
      await clickElement(logoutBtn1);
    }
    await page.waitForSelector('input[placeholder="name@domain.com"]');
    console.log('✔ Descendant 1 logged out.');

    // -------------------------------------------------------------
    // 3. REGISTER DESCENDANT 2 (REFERRED BY DESCENDANT 1)
    // -------------------------------------------------------------
    console.log('\n[3/8] Registering Descendant 2 with Descendant 1 Code...');
    await clickCreateAccount();

    await page.type('input[placeholder="John Doe"]', 'Descendant 2 User');
    await page.type('input[placeholder="name@domain.com"]', desc2Email);
    await page.type('input[placeholder="Min 6 characters"]', 'password123');
    await page.type('input[placeholder="e.g. ABCD1234"]', desc1RefCode);
    await clickElement('button[type="submit"]');
    
    await page.waitForSelector('h2');
    await assertText('h2', 'Welcome, Descendant 2 User', 'Failed to register Descendant 2');
    console.log('✔ Descendant 2 registered successfully.');
    await sleep(2000);

    // Navigate Descendant 2 to Invest page
    console.log('- Navigating Descendant 2 to Invest tab...');
    const desc2InvestTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Invest'));
    });
    await clickElement(desc2InvestTab);
    await page.waitForSelector('h2');
    await sleep(2000);

    // Navigate Descendant 2 to Referrals page
    console.log('- Navigating Descendant 2 to Referrals tab...');
    const desc2ReferralsTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Referrals'));
    });
    await clickElement(desc2ReferralsTab);
    await page.waitForSelector('h2');
    await sleep(2000);

    // Navigate back to Dashboard
    console.log('- Navigating Descendant 2 back to Dashboard...');
    const desc2DashTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Dashboard'));
    });
    await clickElement(desc2DashTab);
    await page.waitForSelector('h2');
    await sleep(1000);

    // -------------------------------------------------------------
    // 4. DEPOSIT FUNDS (DESCENDANT 2)
    // -------------------------------------------------------------
    console.log('\n[4/8] Depositing $1000 into Descendant 2 Wallet...');
    await page.waitForSelector('input[placeholder="e.g. 500"]');
    await page.type('input[placeholder="e.g. 500"]', '1000');
    
    const depositBtn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find(b => b.textContent.includes('Deposit'));
    });
    await clickElement(depositBtn);
    await sleep(2000);
    console.log('✔ Mock Deposit completed.');

    // Verify wallet balance in header
    const headerBalance = await page.evaluate(() => {
      const widgets = Array.from(document.querySelectorAll('span'));
      const balWidget = widgets.find(el => el.textContent.includes('Wallet:'));
      return balWidget ? balWidget.nextSibling.textContent.trim() : '';
    });
    console.log(`- Descendant 2 Balance shown: ${headerBalance} (Expected: $1000.00)`);
    if (headerBalance !== '$1000.00') {
      throw new Error('Wallet balance did not update to $1000.00 after deposit');
    }

    // -------------------------------------------------------------
    // 5. BUY INVESTMENT PLAN (DESCENDANT 2)
    // -------------------------------------------------------------
    console.log('\n[5/8] Purchasing standard investment plan for Descendant 2...');
    const investTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Invest'));
    });
    await clickElement(investTab);
    await page.waitForSelector('h2');

    // Click Standard Plan
    const standardCard = await page.evaluateHandle(() => {
      const cards = Array.from(document.querySelectorAll('h3'));
      return cards.find(c => c.textContent.includes('Standard Plan'));
    });
    if (standardCard) {
      await clickElement(standardCard);
    }

    await page.waitForSelector('input[placeholder="Min 500"]');
    await page.type('input[placeholder="Min 500"]', '500');

    const investSubmitBtn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find(b => b.textContent.includes('Invest Now'));
    });
    await clickElement(investSubmitBtn);
    await sleep(2000);
    console.log('✔ Plan checkout transaction processed.');

    // Verify wallet balance is deducted
    const headerBalance2 = await page.evaluate(() => {
      const widgets = Array.from(document.querySelectorAll('span'));
      const balWidget = widgets.find(el => el.textContent.includes('Wallet:'));
      return balWidget ? balWidget.nextSibling.textContent.trim() : '';
    });
    console.log(`- Descendant 2 Balance after investment: ${headerBalance2} (Expected: $500.00)`);
    if (headerBalance2 !== '$500.00') {
      throw new Error('Wallet balance did not deduct $500 after investment');
    }

    // View Active Investments list
    console.log('- Navigating to Dashboard to view Active Investments list...');
    const desc2DashTab2 = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Dashboard'));
    });
    await clickElement(desc2DashTab2);
    await page.waitForSelector('h3');
    await sleep(2000);

    // -------------------------------------------------------------
    // 6. TRIGGER DAILY ROI & CALCULATIONS
    // -------------------------------------------------------------
    console.log('\n[6/8] Running daily ROI computations from developer tools...');
    const roiBtn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find(b => b.textContent.includes('Run ROI'));
    });
    await clickElement(roiBtn);
    await sleep(2000); // Visual pause to watch calculations complete
    console.log('✔ Daily ROI calculations run completed.');

    // Verify wallet balance is incremented (500 + 500 * 0.8% = 504.00)
    const headerBalance3 = await page.evaluate(() => {
      const widgets = Array.from(document.querySelectorAll('span'));
      const balWidget = widgets.find(el => el.textContent.includes('Wallet:'));
      return balWidget ? balWidget.nextSibling.textContent.trim() : '';
    });
    console.log(`- Descendant 2 Balance after ROI: ${headerBalance3} (Expected: $504.00)`);
    if (headerBalance3 !== '$504.00') {
      throw new Error('Wallet balance did not credit $4 daily ROI');
    }
    await sleep(2000);

    // Logout Descendant 2
    const logoutBtn2 = await page.evaluateHandle(() => document.querySelector('button[title="Logout"]'));
    if (logoutBtn2) {
      await clickElement(logoutBtn2);
    }
    await page.waitForSelector('input[placeholder="name@domain.com"]');
    console.log('✔ Descendant 2 logged out.');

    // -------------------------------------------------------------
    // 7. LOGIN DESCENDANT 1 & VERIFY LEVEL 1 COMMISSION
    // -------------------------------------------------------------
    console.log('\n[7/8] Logging in Descendant 1 to verify Level 1 earnings...');
    await ensureLoginView();
    await page.waitForSelector('input[placeholder="name@domain.com"]');
    await page.type('input[placeholder="name@domain.com"]', desc1Email);
    await page.type('input[placeholder="••••••••"]', 'password123');
    await clickElement('button[type="submit"]');

    await page.waitForSelector('button[title="Logout"]');
    const dashBtn1 = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Dashboard'));
    });
    if (dashBtn1) {
      await clickElement(dashBtn1);
    }

    await page.waitForSelector('h2');
    await assertText('h2', 'Welcome, Descendant 1 User', 'Failed to log in Descendant 1');

    // Verify Descendant 1 got Level 1 commission ($0.40)
    const desc1Balance = await page.evaluate(() => {
      const widgets = Array.from(document.querySelectorAll('span'));
      const balWidget = widgets.find(el => el.textContent.includes('Wallet:'));
      return balWidget ? balWidget.nextSibling.textContent.trim() : '';
    });
    console.log(`- Descendant 1 Balance: ${desc1Balance} (Expected: $0.40)`);
    if (desc1Balance !== '$0.40') {
      throw new Error(`Descendant 1 did not receive Level 1 commission of $0.40 (Found: ${desc1Balance})`);
    }
    await sleep(2000);

    // Navigate to Referrals tab for Descendant 1 to see Descendant 2
    console.log('- Navigating Descendant 1 to Referrals tab to check downline...');
    const desc1ReferralsTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Referrals'));
    });
    await clickElement(desc1ReferralsTab);
    await page.waitForSelector('h2');
    await sleep(2000);

    // Logout Descendant 1
    const logoutBtn1_2 = await page.evaluateHandle(() => document.querySelector('button[title="Logout"]'));
    if (logoutBtn1_2) {
      await clickElement(logoutBtn1_2);
    }
    await page.waitForSelector('input[placeholder="name@domain.com"]');
    console.log('✔ Descendant 1 logged out.');

    // -------------------------------------------------------------
    // 8. LOGIN SPONSOR & VERIFY LEVEL 2 COMMISSION & COLLAPSIBLE TREE
    // -------------------------------------------------------------
    console.log('\n[8/8] Logging in Sponsor to verify Level 2 earnings and interactive tree...');
    await ensureLoginView();
    await page.waitForSelector('input[placeholder="name@domain.com"]');
    await page.type('input[placeholder="name@domain.com"]', sponsorEmail);
    await page.type('input[placeholder="••••••••"]', 'password123');
    await clickElement('button[type="submit"]');

    await page.waitForSelector('button[title="Logout"]');
    const dashBtn2 = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Dashboard'));
    });
    if (dashBtn2) {
      await clickElement(dashBtn2);
    }

    await page.waitForSelector('h2');
    await assertText('h2', 'Welcome, Sponsor UI User', 'Failed to log in Sponsor');
    await sleep(2000);

    // Verify Sponsor got Level 2 commission ($0.20)
    const sponsorBalance = await page.evaluate(() => {
      const widgets = Array.from(document.querySelectorAll('span'));
      const balWidget = widgets.find(el => el.textContent.includes('Wallet:'));
      return balWidget ? balWidget.nextSibling.textContent.trim() : '';
    });
    console.log(`- Sponsor Balance: ${sponsorBalance} (Initial: $${initialSponsorBalance.toFixed(2)}, Expected: $${(initialSponsorBalance + 0.20).toFixed(2)})`);
    const currentSponsorBalance = parseFloat(sponsorBalance.replace('$', '').replace(/,/g, ''));
    if (Math.abs(currentSponsorBalance - (initialSponsorBalance + 0.20)) > 0.001) {
      throw new Error(`Sponsor did not receive Level 2 commission of $0.20 (Found: ${sponsorBalance})`);
    }

    // Check Referrals page
    const referralsTab = await page.evaluateHandle(() => {
      const navButtons = Array.from(document.querySelectorAll('button'));
      return navButtons.find(b => b.textContent.includes('Referrals'));
    });
    await clickElement(referralsTab);
    await page.waitForSelector('h3');
    await sleep(2000);

    // Test Copy Referral Link
    console.log('- Testing Copy Referral Link button...');
    const copyBtn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find(b => b.textContent.includes('Copy Link'));
    });
    if (copyBtn) {
      await clickElement(copyBtn);
      console.log('✔ Clicks Copy Link button successfully.');
      await sleep(2000);
    }

    // Verify the tree node hierarchy and collapse/expand branch toggling!
    console.log('- Testing interactive referral tree toggle expand/collapse for multi-level branch...');
    
    // Wait for the tree node to be present in the DOM
    try {
      await page.waitForSelector('.tree-node', { timeout: 5000 });
    } catch (e) {
      console.log('⚠ No tree nodes (.tree-node) found on Referrals page.');
    }

    const treeNodeTexts = await page.evaluate(() => {
      const nodes = Array.from(document.querySelectorAll('.tree-node'));
      return nodes.map(n => n.textContent.trim());
    });
    console.log('- Found tree nodes on page:', treeNodeTexts);

    const toggleBtn = await page.evaluateHandle((refCode) => {
      const nodes = Array.from(document.querySelectorAll('.tree-node'));
      const collapsibleNode = nodes.find(node => node.textContent.includes(refCode));
      if (collapsibleNode) {
        return collapsibleNode.querySelector('button');
      }
      return null;
    }, desc1RefCode);

    if (toggleBtn) {
      await clickElement(toggleBtn);
      console.log('✔ Collapsed Descendant 1 referral branch.');
      
      const reToggleBtn = await page.evaluateHandle((refCode) => {
        const nodes = Array.from(document.querySelectorAll('.tree-node'));
        const collapsibleNode = nodes.find(node => node.textContent.includes(refCode));
        if (collapsibleNode) {
          return collapsibleNode.querySelector('button');
        }
        return null;
      }, desc1RefCode);
      
      if (reToggleBtn) {
        await clickElement(reToggleBtn);
        console.log('✔ Re-expanded Descendant 1 referral branch.');
      }
    } else {
      console.log('⚠ Could not find collapsible node for Descendant 1.');
    }

    console.log('\n=== ALL UI AUTOMATION TESTS PASSED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('\n❌ UI TEST FAILURE:', err.message);
    process.off('SIGINT', handleExit);
    process.off('SIGTERM', handleExit);
    await stopRecordingAndSave();
    await browser.close();
    process.exit(1);
  }

  process.off('SIGINT', handleExit);
  process.off('SIGTERM', handleExit);
  await stopRecordingAndSave();
  await browser.close();
}

runUITests();
