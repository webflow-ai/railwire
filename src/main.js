import './style.css';
import { supabase } from './supabase.js';

/* -----------------------------------------------------------
   GOOGLE APPS SCRIPT EMAIL SENDER
   Sends via your Gmail (railwiree@gmail.com) with no backend.
   ----------------------------------------------------------- */
const GAS_URL = import.meta.env.VITE_GAS_EMAIL_URL;

async function sendEmail(payload) {
    if (!GAS_URL || GAS_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
        console.warn('📧 Email not sent: GAS URL not configured in .env.');
        return;
    }
    try {
        // Encode payload as URL search params — avoids CORS preflight
        // (no-cors GET with simple params works reliably with GAS doGet)
        const params = new URLSearchParams();
        params.set('data', JSON.stringify(payload));
        const url = `${GAS_URL}?${params.toString()}`;

        // fire-and-forget — we don't need the response
        fetch(url, { method: 'GET', mode: 'no-cors' }).catch(() => { });
    } catch (err) {
        console.warn('Email send failed (non-critical):', err.message);
    }
}


/* -----------------------------------------------------------
   NAVBAR — scroll shrink + hamburger
   ----------------------------------------------------------- */
const navbar = document.getElementById('navbar');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

hamburgerBtn.addEventListener('click', () => {
    hamburgerBtn.classList.toggle('open');
    mobileMenu.classList.toggle('open');
});

document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburgerBtn.classList.remove('open');
        mobileMenu.classList.remove('open');
    });
});

/* -----------------------------------------------------------
   SMOOTH SCROLL helpers
   ----------------------------------------------------------- */
function scrollTo(selector) {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

document.getElementById('navCtaBtn')?.addEventListener('click', () => scrollTo('#plans'));
document.getElementById('heroBrowseBtn')?.addEventListener('click', () => scrollTo('#plans'));
document.getElementById('heroHowBtn')?.addEventListener('click', () => scrollTo('#how'));
document.getElementById('mobileCta')?.addEventListener('click', () => scrollTo('#plans'));

/* -----------------------------------------------------------
   SCROLL REVEAL
   ----------------------------------------------------------- */
const revealObs = new IntersectionObserver(
    entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
    }),
    { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* -----------------------------------------------------------
   TOAST
   ----------------------------------------------------------- */
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg, type = 'success') {
    toastEl.textContent = msg;
    toastEl.className = `toast ${type} show`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4500);
}

/* -----------------------------------------------------------
   MODAL — customer sign-up
   ----------------------------------------------------------- */
const modalOverlay = document.getElementById('modalOverlay');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const formSection = document.getElementById('formSection');
const successScreen = document.getElementById('successScreen');
const bizFields = document.getElementById('bizFields');
const regForm = document.getElementById('regForm');

function openModal(planName, price, type) {
    document.getElementById('modalChip').textContent = `${planName} — ${price}`;
    document.getElementById('hiddenPlan').value = planName;
    document.getElementById('hiddenType').value = type;

    if (type === 'business') {
        bizFields.classList.add('show');
        document.getElementById('company').setAttribute('required', '');
    } else {
        bizFields.classList.remove('show');
        document.getElementById('company').removeAttribute('required');
    }

    formSection.style.display = '';
    successScreen.classList.remove('show');
    regForm.reset();
    document.getElementById('city').value = 'Agra';
    document.getElementById('state').value = 'Uttar Pradesh';
    clearFormError();

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('installDate').min = today;

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function clearFormError() { document.getElementById('formError').textContent = ''; }
function showFormError(msg) { document.getElementById('formError').textContent = msg; }

// Wire OLD plan buttons (fallback)
document.querySelectorAll('.p-btn[data-plan]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.plan, btn.dataset.price, btn.dataset.type));
});

// Wire NEW Airtel-style pcard buttons
document.querySelectorAll('.pcard[data-plan]').forEach(card => {
    const btn = card.querySelector('.pcard-btn');
    if (btn) {
        btn.addEventListener('click', () => {
            openModal(card.dataset.plan, card.dataset.price, card.dataset.type || 'home');
        });
    }
});
// Wire standalone quarterly deal CTA
const qDealBtn = document.getElementById('qDealBtn');
if (qDealBtn) {
    qDealBtn.addEventListener('click', () => {
        openModal(qDealBtn.dataset.plan, qDealBtn.dataset.price, qDealBtn.dataset.type || 'home');
    });
}


const planTabs = document.getElementById('planTabs');
if (planTabs) {
    planTabs.addEventListener('click', e => {
        const tab = e.target.closest('.plan-tab');
        if (!tab) return;

        // Update active tab
        planTabs.querySelectorAll('.plan-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const filter = tab.dataset.filter;
        const cards = document.querySelectorAll('.pcard');

        cards.forEach(card => {
            const cardFilter = card.dataset.filter; // 'all' | 'unlimited' | '50' | '75plus'
            const show = filter === 'all' || cardFilter === filter;
            card.classList.toggle('pcard-hidden', !show);
        });
    });
}

// Close triggers
modalCloseBtn?.addEventListener('click', closeModal);
document.getElementById('closeSuccessBtn')?.addEventListener('click', closeModal);
modalOverlay?.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* -----------------------------------------------------------
   CUSTOMER FORM SUBMIT → Supabase + Gmail notification
   ----------------------------------------------------------- */
regForm?.addEventListener('submit', async e => {
    e.preventDefault();
    clearFormError();

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Submitting...';

    const ref = `MAX-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`;

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const customerEmail = document.getElementById('email').value.trim();
    const mobile = document.getElementById('mobile').value.trim();
    const flatHouse = document.getElementById('flat').value.trim();
    const street = document.getElementById('street').value.trim();
    const city = document.getElementById('city').value.trim();
    const pincode = document.getElementById('pincode').value.trim();
    const state = document.getElementById('state').value;
    const plan = document.getElementById('hiddenPlan').value;
    const planType = document.getElementById('hiddenType').value;
    const installDate = document.getElementById('installDate').value || null;

    const payload = {
        reference_number: ref,
        first_name: firstName,
        last_name: lastName,
        mobile,
        email: customerEmail,
        flat_house: flatHouse,
        street_area: street,
        city,
        pincode,
        state,
        install_date: installDate,
        plan,
        plan_type: planType,
        existing_isp: document.getElementById('existing').value || null,
        referral: document.getElementById('referral').value || null,
        company_name: document.getElementById('company').value.trim() || null,
        gst_number: document.getElementById('gst').value.trim() || null,
        no_of_connections: document.getElementById('connections').value || null,
        billing_preference: document.getElementById('billingPref').value || null,
        submitted_at: new Date().toISOString(),
        status: 'pending',
    };

    try {
        // 1️⃣  Save to Supabase
        const { error } = await supabase.from('railwire_signups').insert([payload]);
        if (error && error.code !== '42P01') throw error;
        if (error?.code === '42P01') console.warn('Table not found — run supabase_setup.sql first.');

        // 2️⃣  Send emails via Gmail (Google Apps Script) — non-blocking
        sendEmail({
            type: 'customer',
            ref,
            customer_name: `${firstName} ${lastName}`,
            customer_email: customerEmail,
            mobile,
            plan,
            plan_type: planType,
            flat_house: flatHouse,
            street_area: street,
            city,
            pincode,
            state,
            install_date: installDate || 'Not specified',
            existing_isp: payload.existing_isp || 'None',
            referral: payload.referral || 'Not provided',
            company_name: payload.company_name || 'N/A',
            gst_number: payload.gst_number || 'N/A',
        });

        // 3️⃣  Show success screen
        document.getElementById('refCode').textContent = `Ref: ${ref}`;
        formSection.style.display = 'none';
        successScreen.classList.add('show');
        showToast('🎉 Registration submitted! Check your email for confirmation.', 'success');

    } catch (err) {
        console.error('Submission error:', err);
        showFormError('Something went wrong. Please try again or call us directly.');
        showToast('❌ Submission failed. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '🚀 Submit & Get Connected in Agra';
    }
});

/* -----------------------------------------------------------
   OPERATOR FORM SUBMIT → Supabase + Gmail notification
   ----------------------------------------------------------- */
const operatorForm = document.getElementById('operatorForm');
const opSuccess = document.getElementById('opSuccess');

operatorForm?.addEventListener('submit', async e => {
    e.preventDefault();
    document.getElementById('opFormError').textContent = '';

    const opBtn = document.getElementById('opSubmitBtn');
    opBtn.disabled = true;
    opBtn.textContent = '⏳ Submitting...';

    const ref = `MAX-OP-${String(Math.floor(Math.random() * 9000) + 1000)}`;

    const partnerName = document.getElementById('opName').value.trim();
    const partnerEmail = document.getElementById('opEmail').value.trim();
    const mobile = document.getElementById('opMobile').value.trim();
    const businessName = document.getElementById('opBusiness').value.trim();
    const city = document.getElementById('opCity').value.trim();
    const businessType = document.getElementById('opType').value || null;
    const subscribers = document.getElementById('opSubscribers').value || null;
    const message = document.getElementById('opMessage').value.trim() || null;

    const payload = {
        reference_number: ref,
        full_name: partnerName,
        mobile,
        email: partnerEmail,
        business_name: businessName,
        city,
        business_type: businessType,
        subscriber_base: subscribers,
        message,
        submitted_at: new Date().toISOString(),
        status: 'new',
    };

    try {
        // 1️⃣  Save to Supabase
        const { error } = await supabase.from('max_operator_leads').insert([payload]);
        if (error && error.code !== '42P01') throw error;
        if (error?.code === '42P01') console.warn('Table max_operator_leads not found — run supabase_setup.sql first.');

        // 2️⃣  Send emails via Gmail (Google Apps Script) — non-blocking
        sendEmail({
            type: 'partner',
            ref,
            partner_name: partnerName,
            partner_email: partnerEmail,
            mobile,
            business_name: businessName,
            city,
            business_type: businessType || 'Not specified',
            subscriber_base: subscribers || 'Not specified',
            message: message || 'No message provided',
        });

        // 3️⃣  Show success screen
        document.getElementById('opRef').textContent = `Ref: ${ref}`;
        operatorForm.style.display = 'none';
        opSuccess.classList.add('show');
        showToast('🤝 Partnership application sent! Check your email.', 'success');

    } catch (err) {
        console.error('Operator form error:', err);
        document.getElementById('opFormError').textContent = 'Submission failed. Please try again.';
        showToast('❌ Submission failed. Please try again.', 'error');
    } finally {
        opBtn.disabled = false;
        opBtn.textContent = '🤝 Submit Partnership Application';
    }
});
