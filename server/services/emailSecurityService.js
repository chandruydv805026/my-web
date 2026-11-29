import dns from 'node:dns';
import crypto from 'node:crypto';

const dnsPromises = dns.promises;

// Comprehensive blocklist of temporary / disposable email providers
const DISPOSABLE_DOMAINS = new Set([
  'tempmail.com', 'temp-mail.org', 'temp-mail.io', 'temp-mail.ru', 'tempmail.net', 'tempmail.org',
  'tempmailo.com', 'tempmailer.com', 'tempr.email', 'tempalias.com', 'tempemail.net', 'tempinbox.com',
  'temporary-mail.net', 'temporaryemail.net', 'temporaryinbox.com', 'tmpmail.org', 'tmpmail.net',
  '10minutemail.com', '10minutemail.net', '10minutemail.org', '10minutemail.co.uk', '10minmail.com',
  '10mail.org', '20minutemail.com', '33mail.com', 'yopmail.com', 'yopmail.fr', 'yopmail.net',
  'cool.fr.nf', 'jetable.fr.nf', 'nospam.ze.tc', 'nomail.xl.cx', 'mega.zik.dj', 'speed.1s.fr',
  'courriel.fr.nf', 'moncourrier.fr.nf', 'monemail.fr.nf', 'monmail.fr.nf',
  'guerrillamail.com', 'guerrillamail.info', 'guerrillamail.biz', 'guerrillamail.de',
  'guerrillamail.net', 'guerrillamail.org', 'guerrillamailblock.com', 'sharklasers.com', 'grr.la',
  'pokemail.net', 'spam4.me', 'mailinator.com', 'mailinator2.com', 'mailinator.net', 'mailinator.org',
  'trashmail.com', 'trashmail.me', 'trashmail.net', 'trashmail.org', 'trash-mail.at', 'trash-mail.com',
  'trash2009.com', 'throwawaymail.com', 'throwaway.email', 'dispostable.com', 'discard.email',
  'discardmail.com', 'getnada.com', 'nada.email', 'nada.ltd', 'maildrop.cc', 'mintemail.com',
  'mohmal.com', 'mohmal.in', 'mohmal.tech', 'fakeinbox.com', 'fakemail.net', 'emailfake.com',
  'burner.email', 'burnermail.io', 'emailondeck.com', 'internxt.com', 'mailnesia.com', 'mytemp.email',
  'spambog.com', 'spambog.de', 'spambog.ru', 'spambox.us', 'wegwerfmail.de', 'dropmail.me',
  'harakirimail.com', 'incognitomail.org', 'mailcatch.com', 'mailexpire.com', 'mailnull.com',
  'meltmail.com', 'mt2015.com', 'nobulk.com', 'oneoffemail.com', 'owlpic.com', 'pookmail.com',
  'proxymail.eu', 'rcpt.at', 'rejectmail.com', 'rppkn.com', 'safe-mail.net', 'shitmail.me',
  'shortmail.net', 'sneakemail.com', 'sofimail.com', 'spamavert.com', 'spamfree24.org',
  'spamgourmet.com', 'spamherelots.com', 'spamhole.com', 'spammotel.com', 'spamspot.com',
  'thrma.com', 'tmail.ws', 'tmailinator.com', 'uggsrock.com', 'veryrealemail.com', 'wh4f.org',
  'willselfdestruct.com', 'xagloo.com', 'xemaps.com', 'yogamaven.com', 'zippymail.info',
  'inboxkitten.com', 'moakt.com', 'luxusmail.org', 'crazymailing.com', 'mailpoof.com',
  'linshi-email.com', 'bccto.me', 'chacuo.net', 'generator.email', 'e4ward.com', 'anonbox.net',
  'binkmail.com', 'bobmail.info', 'bofthew.com', 'brefmail.com', 'bspamfree.org', 'bugmenot.com',
  'deadaddress.com', 'despam.it', 'devnullmail.com', 'dodgit.com', 'dontreg.com', 'dump-email.info',
  'dumpmail.de', 'e-mail.org', 'email60.com', 'emailias.com', 'emailinfive.com', 'emailtemporanea.com',
  'fake-mail.cf', 'filzmail.com', 'fizmail.com', 'flyspam.com', 'fudgerub.com', 'getairmail.com',
  'getonemail.com', 'gishpuppy.com', 'haltospam.com', 'hatespam.org', 'hidemail.de', 'hulapla.de',
  'ieatspam.eu', 'ieatspam.info', 'ihateyoualot.info', 'iheartspam.org', 'instant-mail.de',
  'jetable.com', 'jetable.net', 'jetable.org', 'junk1e.com', 'kasmail.com', 'killmail.com',
  'klassmaster.com', 'klzlk.com', 'kulturbetrieb.info', 'kurzepost.de', 'letthemeatspam.com',
  'lhsdv.com', 'lookugly.com', 'lortemail.dk', 'lr78.com', 'm4ilweb.info', 'mail-temporaire.fr',
  'mail2rss.org', 'mailbidon.com', 'mailblocks.com', 'mailbucket.org', 'maildrop.cf', 'maildx.com',
  'mailforspam.com', 'mailfreeonline.com', 'mailin8r.com', 'mailinater.com', 'mailismagic.com',
  'mailmate.com', 'mailme.lv', 'mailmetrash.com', 'mailmoat.com', 'mailnator.com', 'mailscrap.com',
  'mailshell.com', 'mailsiphon.com', 'mailslite.com', 'mailtemp.info', 'mailtothis.com', 'mailzilla.com',
  'mbx.cc', 'messagebeamer.de', 'mierdamail.com', 'MintEmail.com', 'mytrashmail.com', 'nervmich.net',
  'netmails.net', 'netzidiot.de', 'no-spam.ws', 'nobugmail.com', 'noclickemail.com', 'nogmailspam.info',
  'nomail.pw', 'nomorespamemails.com', 'nospam4.us', 'nospamfor.us', 'nospamthanks.info', 'notmailinator.com',
  'nowmymail.com', 'objectmail.com', 'obobbo.com', 'onewaymail.com', 'oopi.org', 'ordinaryamerican.net',
  'otherinbox.com', 'ourklips.com', 'outlawspam.com', 'ovpn.to', 'pancakemail.com', 'pimpedupmyspace.com',
  'plexolan.de', 'politikerclub.de', 'poofy.org', 'privacy.net', 'punkass.com', 'putthisinyourspamdatabase.com',
  'quickinbox.com', 'recode.me', 'recursor.net', 'regbypass.com', 'rmqkr.net', 's0ny.net',
  'safersignup.de', 'safetymail.info', 'safetypost.de', 'sandelf.de', 'saynotospams.com', 'selfdestructingmail.com',
  'sendspamhere.com', 'shiftmail.com', 'sinnlos-mail.de', 'siteposter.net', 'skeefmail.com', 'slaskpost.se',
  'slopsbox.com', 'smellfear.com', 'snakemail.com', 'sogetthis.com', 'soodonims.com', 'spam.la',
  'spam.su', 'spamail.de', 'spambob.com', 'spambob.net', 'spambob.org', 'spamcannon.com', 'spamcon.org',
  'spamcorptastic.com', 'spamcowboy.com', 'spamday.com', 'spamex.com', 'spamfighter.cf', 'spamfree.eu',
  'spamgoes.in', 'spamify.com', 'spaminator.de', 'spamkill.info', 'spaml.com', 'spaml.de',
  'spamoff.de', 'spamslicer.com', 'spamstack.net', 'spamthis.co.uk', 'spamthisplease.com', 'spamtrail.com',
  'supergreatmail.com', 'supermailer.jp', 'suremail.info', 'tagyourself.com', 'teewars.org',
  'teleworm.com', 'teleworm.us', 'temp.emeraldwebmail.com', 'tempemail.biz', 'tempemail.co.za',
  'tempemail.com', 'tempinbox.co.uk', 'tempmail.it', 'tempmail2.com', 'tempmaildemo.com', 'tempmailer.de',
  'thankyou2010.com', 'thisisnotmyrealemail.com', 'tilien.com', 'tmail.com', 'tradermail.info',
  'trash-mail.de', 'trashdevil.com', 'trashemail.de', 'trashymail.com', 'turual.com', 'twinmail.de',
  'tyldd.com', 'upliftnow.com', 'uplipht.com', 'venompen.com', 'viditag.com', 'viewcastmedia.com',
  'webm4il.info', 'wetrainbayarea.com', 'whopy.com', 'wilemail.com', 'wuzup.net', 'wuzupmail.net',
  'www.e4ward.com', 'www.gishpuppy.com', 'www.mailinator.com', 'xmaily.com', 'xoxy.net', 'yep.it',
  'yopmail.gq', 'yourdomain.com', 'yuurok.com', 'zehnminutenmail.de', 'zoemail.net', 'mail.tm', 'mail.gw'
]);

const DISPOSABLE_PATTERNS = [
  'tempmail', 'temp-mail', '10min', '20min', 'yopmail', 'guerrilla', 'mailinator',
  'trashmail', 'trash-mail', 'throwaway', 'dispos', 'burnermail', 'fakeinbox',
  'fakemail', 'getnada', 'maildrop', 'mohmal', 'spambog', 'spambox', 'wegwerf',
  'minutemail', 'mailnesia', 'discardmail', 'guerrillamail'
];

/**
 * Normalizes email for strict duplicate checks (prevents Gmail dot +alias tricks)
 */
export function getCanonicalEmail(rawEmail = '') {
  const clean = String(rawEmail).trim().toLowerCase();
  const [local, domain] = clean.split('@');
  if (!local || !domain) return clean;
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const noPlus = local.split('+')[0];
    return `${noPlus.replace(/\./g, '')}@gmail.com`;
  }
  return `${local.split('+')[0]}@${domain}`;
}

/**
 * Validates that an email is a genuine personal/business address (No temp mail, no +alias, valid MX).
 */
export async function validateRealEmail(rawEmail) {
  const clean = String(rawEmail || '').trim().toLowerCase();

  // Basic RFC-compliant email structure check
  if (!clean || clean.length > 180 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(clean)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }

  const [localPart, domain] = clean.split('@');

  // Strict Block on "+alias" tricks (e.g. name+1@gmail.com)
  if (localPart.includes('+')) {
    return {
      valid: false,
      message: 'Plus (+) email aliases are not permitted. Please use your real primary email address.'
    };
  }

  // Exact match or subdomain match against disposable email list
  const domainParts = domain.split('.');
  for (let i = 0; i <= domainParts.length - 2; i++) {
    const candidate = domainParts.slice(i).join('.');
    if (DISPOSABLE_DOMAINS.has(candidate)) {
      return {
        valid: false,
        message: 'Temporary or disposable email addresses are blocked. Please enter a real email (e.g., Gmail, Outlook, Yahoo, or work email).'
      };
    }
  }

  // Pattern heuristic match for brand-new disposable domains
  if (DISPOSABLE_PATTERNS.some((pat) => domain.includes(pat))) {
    return {
      valid: false,
      message: 'Disposable email providers are not accepted. Please use a permanent personal or work email.'
    };
  }

  // Verify real mail server exists via DNS MX records
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('MX_TIMEOUT')), 2500)
    );
    const mxRecords = await Promise.race([
      dnsPromises.resolveMx(domain),
      timeoutPromise
    ]);
    if (!Array.isArray(mxRecords) || mxRecords.length === 0) {
      return {
        valid: false,
        message: 'This email domain cannot receive mail. Please check for typos.'
      };
    }
  } catch (err) {
    // Only reject definitively if DNS says NXDOMAIN / NODATA; don't block on transient network timeout
    if (err.code === 'ENOTFOUND' || err.code === 'ENODATA' || err.code === 'EBADNAME') {
      return {
        valid: false,
        message: 'Email domain not found. Please check your email spelling.'
      };
    }
  }

  return {
    valid: true,
    email: clean,
    canonicalEmail: getCanonicalEmail(clean)
  };
}

// ================= OTP STORE & ANTI-SPAM RATE LIMITING ================= //

// Keyed by lowercase email: { code, ebookId, bookTitle, expiresAt, attempts, createdAt }
const activeOtpStore = new Map();
// Track send history per email: [timestamps]
const emailSendHistory = new Map();
// Track send history per IP: [timestamps]
const ipSendHistory = new Map();
// Track repeated wrong OTP invalidation cycles per email (stops distributed multi-IP guessing)
const verifyLockStore = new Map();

const TEN_MINUTES_MS = 10 * 60 * 1000;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds cooldown

// Periodic pruning so maps never grow unbounded in memory
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of activeOtpStore) {
    if (now > v.expiresAt) activeOtpStore.delete(k);
  }
  for (const [k, times] of emailSendHistory) {
    const valid = times.filter((t) => now - t < TWENTY_FOUR_HOURS_MS);
    if (valid.length === 0) emailSendHistory.delete(k);
    else emailSendHistory.set(k, valid);
  }
  for (const [k, times] of ipSendHistory) {
    const valid = times.filter((t) => now - t < TEN_MINUTES_MS);
    if (valid.length === 0) ipSendHistory.delete(k);
    else ipSendHistory.set(k, valid);
  }
  for (const [k, rec] of verifyLockStore) {
    if (now > (rec.lockedUntil || rec.windowResetAt || 0)) verifyLockStore.delete(k);
  }
}, 5 * 60 * 1000).unref();

export function revokeEbookOtp({ email, canonicalEmail }) {
  const key = canonicalEmail || email;
  if (key) activeOtpStore.delete(key);
}

export function checkAndRecordOtpSendRate({ email, canonicalEmail, ip, dailyLimit = 8 }) {
  const now = Date.now();
  const key = canonicalEmail || email;

  // 1. Check 60-second cooldown on existing OTP for this email
  const recentEmailTimes = (emailSendHistory.get(key) || []).filter((t) => now - t < TWENTY_FOUR_HOURS_MS);
  if (recentEmailTimes.length > 0) {
    const lastSentAt = recentEmailTimes[recentEmailTimes.length - 1];
    const elapsed = now - lastSentAt;
    if (elapsed < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      return {
        allowed: false,
        status: 429,
        retryAfterSeconds: waitSec,
        message: `Please wait ${waitSec} seconds before requesting another verification code.`
      };
    }
  }

  // 2. Max 3 OTP requests per 10 minutes per email
  const last10MinEmail = recentEmailTimes.filter((t) => now - t < TEN_MINUTES_MS);
  if (last10MinEmail.length >= 3) {
    return {
      allowed: false,
      status: 429,
      retryAfterSeconds: 600,
      message: 'Too many code requests for this email. Please try again in 10 minutes.'
    };
  }

  // 3. Daily limit check per email
  if (recentEmailTimes.length >= dailyLimit) {
    return {
      allowed: false,
      status: 429,
      retryAfterSeconds: 3600,
      message: 'Daily verification limit reached for this email address. Please try again tomorrow.'
    };
  }

  // 4. IP Rate limit: max 6 OTP sends per 10 minutes per IP
  const cleanIp = ip || 'unknown';
  const recentIpTimes = (ipSendHistory.get(cleanIp) || []).filter((t) => now - t < TEN_MINUTES_MS);
  if (recentIpTimes.length >= 6) {
    return {
      allowed: false,
      status: 429,
      retryAfterSeconds: 600,
      message: 'Too many download requests from your network. Please wait 10 minutes.'
    };
  }

  // Record timestamps
  recentEmailTimes.push(now);
  emailSendHistory.set(key, recentEmailTimes);

  recentIpTimes.push(now);
  ipSendHistory.set(cleanIp, recentIpTimes);

  return { allowed: true };
}

export function issueEbookOtp({ email, canonicalEmail, ebookId, bookTitle }) {
  // Prune stale maps if large (DoS RAM guard)
  if (activeOtpStore.size > 10000) {
    const now = Date.now();
    for (const [k, v] of activeOtpStore) {
      if (now > v.expiresAt) activeOtpStore.delete(k);
    }
  }
  const code = String(crypto.randomInt(1000, 10000)); // Uniform 4-digit code (1000-9999)
  activeOtpStore.set(canonicalEmail || email, {
    code,
    email,
    canonicalEmail,
    ebookId: String(ebookId),
    bookTitle,
    attempts: 0,
    createdAt: Date.now(),
    expiresAt: Date.now() + TEN_MINUTES_MS // Valid 10 minutes
  });
  return code;
}

export function verifyEbookOtp({ email, canonicalEmail, code, ebookId }) {
  const key = canonicalEmail || email;
  const now = Date.now();

  const lockRec = verifyLockStore.get(key);
  if (lockRec?.lockedUntil && now < lockRec.lockedUntil) {
    const waitMin = Math.max(1, Math.ceil((lockRec.lockedUntil - now) / 60000));
    return { valid: false, message: `Too many failed verification attempts. Please wait ${waitMin} minute(s) before trying again.` };
  }

  const record = activeOtpStore.get(key);

  if (!record) {
    return { valid: false, message: 'No active verification code found. Please click "Send OTP" first.' };
  }

  if (now > record.expiresAt) {
    activeOtpStore.delete(key);
    return { valid: false, message: 'This verification code has expired. Please request a new OTP.' };
  }

  if (String(record.ebookId) !== String(ebookId)) {
    return { valid: false, message: 'Verification code does not match this eBook. Please request a fresh OTP.' };
  }

  // Strict timing-safe comparison & max 3 tries (essential for 4-digit brute-force protection)
  const cleanCode = String(code || '').trim();
  const isFourDigits = /^\d{4}$/.test(cleanCode);
  const codeMatches =
    isFourDigits &&
    crypto.timingSafeEqual(Buffer.from(record.code, 'utf8'), Buffer.from(cleanCode, 'utf8'));

  if (!codeMatches) {
    record.attempts += 1;
    if (record.attempts >= 3) {
      activeOtpStore.delete(key);
      const prevLock = verifyLockStore.get(key);
      const failedCycles = prevLock && now < prevLock.windowResetAt ? prevLock.failedCycles + 1 : 1;
      verifyLockStore.set(key, {
        failedCycles,
        windowResetAt: now + FIFTEEN_MINUTES_MS,
        lockedUntil: failedCycles >= 2 ? now + FIFTEEN_MINUTES_MS : 0
      });
      return { valid: false, message: 'Too many wrong OTP attempts. Code invalidated—please request a new code.' };
    }
    return {
      valid: false,
      message: `Incorrect 4-digit code. You have ${3 - record.attempts} attempt(s) remaining.`
    };
  }

  // Valid! Consume OTP & reset lock cleanly
  activeOtpStore.delete(key);
  verifyLockStore.delete(key);
  return { valid: true, record };
}
