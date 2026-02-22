/**
 * MaX Network — Gmail Email Bot via Google Apps Script
 *
 * DEPLOY STEPS:
 * 1. Go to script.google.com, paste this ENTIRE file (replace all)
 * 2. Click Deploy > New Deployment > Type: Web App
 * 3. Execute as: Me (railwiree@gmail.com)
 * 4. Who has access: Anyone   <-- MUST be "Anyone"
 * 5. Click Deploy > Authorize > Copy the Web App URL
 * 6. Paste URL into .env as VITE_GAS_EMAIL_URL
 * 7. Every edit: Deploy > Manage Deployments > pencil > New version > Deploy
 *
 * TEST: Open the Web App URL in browser.
 * Expected: {"status":"MaX Network Email Bot is running"}
 */

var ADMIN_EMAIL = "railwiree@gmail.com";
var BRAND_BLUE = "#29ABE2";
var BRAND_DARK = "#0B1E33";
var BRAND_GREEN = "#10b981";

/* ============================================================
   ENTRY POINT
   ============================================================ */
function doGet(e) {
    try {
        if (!e.parameter || !e.parameter.data) {
            return jsonOk({ status: "MaX Network Email Bot is running" });
        }
        var data = JSON.parse(decodeURIComponent(e.parameter.data));
        if (data.type === "customer") sendCustomerEmails(data);
        else if (data.type === "partner") sendPartnerEmails(data);
        return jsonOk({ success: true, type: data.type });
    } catch (err) {
        return jsonOk({ success: false, error: err.message });
    }
}

function jsonOk(obj) {
    return ContentService
        .createTextOutput(JSON.stringify(obj))
        .setMimeType(ContentService.MimeType.JSON);
}

/* ============================================================
   CUSTOMER EMAILS
   ============================================================ */
function sendCustomerEmails(d) {
    var customerName = d.customer_name || "Customer";
    var customerEmail = d.customer_email || "";
    var ref = d.ref || "--";
    var plan = d.plan || "--";
    var mobile = d.mobile || "--";
    var address = [d.flat_house, d.street_area, d.city, d.pincode, d.state].filter(Boolean).join(", ");
    var installDate = d.install_date || "To be confirmed by our team";
    var existingIsp = d.existing_isp || "None";
    var referral = d.referral || "Not provided";
    var now = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

    // Admin alert
    GmailApp.sendEmail(
        ADMIN_EMAIL,
        "[NEW] Connection Request - " + customerName + " | " + plan,
        "New signup: " + customerName + " | " + plan + " | " + mobile + " | " + address + " | Ref: " + ref,
        {
            htmlBody: buildAdminCustomerEmail({ customerName: customerName, customerEmail: customerEmail, ref: ref, plan: plan, mobile: mobile, address: address, installDate: installDate, existingIsp: existingIsp, referral: referral, now: now }),
            name: "MaX Network"
        }
    );

    // Customer confirmation
    if (customerEmail) {
        GmailApp.sendEmail(
            customerEmail,
            "Connection Request Received - Ref " + ref + " | MaX Network Agra",
            "Dear " + customerName + ", your request (Ref: " + ref + ") has been received. Our team will call you within 2 hours.",
            {
                htmlBody: buildCustomerConfirmEmail({ customerName: customerName, ref: ref, plan: plan, address: address, installDate: installDate }),
                name: "MaX Network Agra",
                replyTo: ADMIN_EMAIL
            }
        );
    }
}

/* ============================================================
   PARTNER EMAILS
   ============================================================ */
function sendPartnerEmails(d) {
    var partnerName = d.partner_name || "Applicant";
    var partnerEmail = d.partner_email || "";
    var ref = d.ref || "--";
    var business = d.business_name || "--";
    var mobile = d.mobile || "--";
    var city = d.city || "--";
    var bizType = d.business_type || "Not specified";
    var subscribers = d.subscriber_base || "Not specified";
    var message = d.message || "No message provided";
    var now = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

    // Admin alert
    GmailApp.sendEmail(
        ADMIN_EMAIL,
        "[PARTNER] Application - " + partnerName + " | " + business,
        "Partner application: " + partnerName + " | " + business + " | " + city + " | " + mobile + " | Ref: " + ref,
        {
            htmlBody: buildAdminPartnerEmail({ partnerName: partnerName, partnerEmail: partnerEmail, ref: ref, business: business, mobile: mobile, city: city, bizType: bizType, subscribers: subscribers, message: message, now: now }),
            name: "MaX Network"
        }
    );

    // Partner confirmation
    if (partnerEmail) {
        GmailApp.sendEmail(
            partnerEmail,
            "Partnership Application Received - Ref " + ref + " | MaX Network",
            "Dear " + partnerName + ", your application (Ref: " + ref + ") has been received. Our team will contact you within 24 hours.",
            {
                htmlBody: buildPartnerConfirmEmail({ partnerName: partnerName, ref: ref, business: business, city: city, bizType: bizType }),
                name: "MaX Network Agra",
                replyTo: ADMIN_EMAIL
            }
        );
    }
}

/* ============================================================
   EMAIL SHELL — wraps every email in branded layout
   ============================================================ */
function emailShell(accentColor, headerHtml, bodyHtml) {
    return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>MaX Network</title></head>' +
        '<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">' +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1f5f9;padding:32px 16px;">' +
        '<tr><td align="center">' +
        '<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10);">' +

        // HEADER
        '<tr><td style="background:linear-gradient(135deg,' + accentColor + ' 0%,' + BRAND_DARK + ' 100%);padding:36px 40px;">' +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td>' +
        '<span style="font-size:22px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">MaX</span>' +
        '<span style="font-size:22px;font-weight:400;color:rgba(255,255,255,0.7);"> Network</span>' +
        '<span style="font-size:11px;color:rgba(255,255,255,0.5);margin-left:10px;border:1px solid rgba(255,255,255,0.25);padding:2px 8px;border-radius:100px;">Powered by RailWire</span>' +
        '</td></tr></table>' +
        '<div style="margin-top:20px;">' + headerHtml + '</div>' +
        '</td></tr>' +

        // BODY
        '<tr><td style="padding:36px 40px;">' + bodyHtml + '</td></tr>' +

        // FOOTER
        '<tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:22px 40px;">' +
        '<p style="margin:0 0 4px;font-size:12px;color:#64748b;font-weight:600;">MaX Network Agra &mdash; Powered by RailWire (RailTel Corporation of India)</p>' +
        '<p style="margin:0;font-size:11px;color:#94a3b8;">This is an automated message. For support reply to this email or write to ' + ADMIN_EMAIL + '</p>' +
        '</td></tr>' +

        '</table>' +
        '</td></tr></table>' +
        '</body></html>';
}

/* ============================================================
   TEMPLATE COMPONENTS
   ============================================================ */

// Large reference-number badge
function refBadge(ref, color) {
    return '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0;">' +
        '<tr><td style="background:' + color + '12;border:2px solid ' + color + '40;border-radius:12px;padding:18px 24px;">' +
        '<p style="margin:0 0 4px;font-size:11px;font-weight:700;color:' + color + ';text-transform:uppercase;letter-spacing:1px;">Reference Number</p>' +
        '<p style="margin:0;font-size:24px;font-weight:900;color:#1e293b;letter-spacing:2px;font-family:Courier,monospace;">' + ref + '</p>' +
        '<p style="margin:4px 0 0;font-size:11px;color:#94a3b8;">Save this number to track your request</p>' +
        '</td></tr></table>';
}

// Section heading with a colored left bar
function sectionHead(title, color) {
    return '<tr><td style="padding:22px 0 8px;">' +
        '<table cellpadding="0" cellspacing="0" border="0"><tr>' +
        '<td style="width:4px;background:' + color + ';border-radius:2px;">&nbsp;</td>' +
        '<td style="padding-left:10px;font-size:13px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.8px;">' + title + '</td>' +
        '</tr></table>' +
        '<div style="border-top:1px solid #e2e8f0;margin-top:8px;"></div>' +
        '</td></tr>';
}

// Label + value row
function infoRow(label, value) {
    return '<tr><td style="padding:9px 0;border-bottom:1px solid #f1f5f9;vertical-align:top;">' +
        '<span style="display:block;font-size:10px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:2px;">' + label + '</span>' +
        '<span style="font-size:13px;font-weight:600;color:#1e293b;">' + (value || '&mdash;') + '</span>' +
        '</td></tr>';
}

// Numbered step
function step(num, title, desc, color) {
    return '<tr><td style="vertical-align:top;padding-bottom:16px;">' +
        '<table cellpadding="0" cellspacing="0" border="0"><tr>' +
        '<td style="vertical-align:top;padding-right:12px;">' +
        '<div style="width:28px;height:28px;border-radius:50%;background:' + color + ';text-align:center;line-height:28px;font-size:13px;font-weight:800;color:#fff;">' + num + '</div>' +
        '</td>' +
        '<td style="vertical-align:top;padding-top:4px;">' +
        '<span style="font-size:13px;font-weight:700;color:#1e293b;">' + title + '</span><br>' +
        '<span style="font-size:12px;color:#64748b;">' + desc + '</span>' +
        '</td></tr></table>' +
        '</td></tr>';
}

// Coloured alert box
function alertBox(text, bgColor, borderColor, textColor) {
    return '<div style="background:' + bgColor + ';border-left:4px solid ' + borderColor + ';border-radius:0 8px 8px 0;padding:14px 18px;margin-top:24px;">' +
        '<p style="margin:0;font-size:13px;color:' + textColor + ';">' + text + '</p>' +
        '</div>';
}

/* ============================================================
   ADMIN — CUSTOMER EMAIL
   ============================================================ */
function buildAdminCustomerEmail(d) {
    var header =
        '<p style="margin:0;font-size:12px;font-weight:600;color:rgba(255,255,255,0.65);text-transform:uppercase;letter-spacing:1px;">New Connection Request</p>' +
        '<p style="margin:6px 0 0;font-size:26px;font-weight:900;color:#ffffff;line-height:1.2;">' + d.customerName + '</p>' +
        '<p style="margin:8px 0 0;font-size:14px;color:rgba(255,255,255,0.75);">Plan: <strong style="color:#fff;">' + d.plan + '</strong></p>';

    var body =
        refBadge(d.ref, BRAND_BLUE) +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0">' +
        sectionHead('Customer Details', BRAND_BLUE) +
        infoRow('Full Name', d.customerName) +
        infoRow('Mobile', d.mobile) +
        infoRow('Email', d.customerEmail) +
        sectionHead('Plan Selected', '#7c3aed') +
        infoRow('Plan', d.plan) +
        sectionHead('Installation Address', '#ea580c') +
        infoRow('Address', d.address) +
        infoRow('Install Date', d.installDate) +
        infoRow('Existing ISP', d.existingIsp) +
        infoRow('Referral', d.referral) +
        '</table>' +
        alertBox(
            '<strong>Action Required:</strong> Please call the customer within <strong>2 hours</strong> to confirm installation.<br>' +
            '<span style="font-size:11px;opacity:0.8;">Submitted: ' + d.now + ' (IST)</span>',
            '#fef3c7', '#f59e0b', '#92400e'
        );

    return emailShell(BRAND_BLUE, header, body);
}

/* ============================================================
   CUSTOMER — CONFIRMATION EMAIL
   ============================================================ */
function buildCustomerConfirmEmail(d) {
    var header =
        '<p style="margin:0;font-size:12px;font-weight:600;color:rgba(255,255,255,0.65);text-transform:uppercase;letter-spacing:1px;">Connection Request Confirmed</p>' +
        '<p style="margin:6px 0 0;font-size:26px;font-weight:900;color:#ffffff;line-height:1.2;">Thank you, ' + d.customerName + '!</p>' +
        '<p style="margin:10px 0 0;font-size:14px;color:rgba(255,255,255,0.8);">We have received your request and our team will call you within <strong style="color:#fff;">2 hours</strong>.</p>';

    var body =
        refBadge(d.ref, BRAND_BLUE) +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0">' +
        sectionHead('Your Request Summary', BRAND_BLUE) +
        infoRow('Plan', d.plan) +
        infoRow('Address', d.address) +
        infoRow('Install Date', d.installDate) +
        sectionHead('What Happens Next', BRAND_BLUE) +
        step(1, 'We call you', 'Our Agra team will call you within 2 hours to confirm.', BRAND_BLUE) +
        step(2, 'Schedule installation', 'We agree on a convenient date and time for you.', BRAND_BLUE) +
        step(3, 'Technician visit', 'Our technician arrives and completes your setup.', BRAND_BLUE) +
        step(4, 'Go online!', 'Start enjoying high-speed RailWire broadband.', BRAND_BLUE) +
        '</table>' +
        '<div style="background:#f8fafc;border-radius:10px;padding:18px 22px;margin-top:20px;">' +
        '<p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#1e293b;">Need Help?</p>' +
        '<p style="margin:0;font-size:13px;color:#475569;">Email us at <a href="mailto:' + ADMIN_EMAIL + '" style="color:' + BRAND_BLUE + ';font-weight:600;">' + ADMIN_EMAIL + '</a></p>' +
        '</div>';

    return emailShell(BRAND_BLUE, header, body);
}

/* ============================================================
   ADMIN — PARTNER EMAIL
   ============================================================ */
function buildAdminPartnerEmail(d) {
    var header =
        '<p style="margin:0;font-size:12px;font-weight:600;color:rgba(255,255,255,0.65);text-transform:uppercase;letter-spacing:1px;">New Partner Application</p>' +
        '<p style="margin:6px 0 0;font-size:26px;font-weight:900;color:#ffffff;line-height:1.2;">' + d.partnerName + '</p>' +
        '<p style="margin:8px 0 0;font-size:14px;color:rgba(255,255,255,0.75);">Business: <strong style="color:#fff;">' + d.business + '</strong></p>';

    var body =
        refBadge(d.ref, BRAND_GREEN) +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0">' +
        sectionHead('Applicant Details', BRAND_GREEN) +
        infoRow('Full Name', d.partnerName) +
        infoRow('Mobile', d.mobile) +
        infoRow('Email', d.partnerEmail) +
        sectionHead('Business Details', '#7c3aed') +
        infoRow('Business Name', d.business) +
        infoRow('City / Area', d.city) +
        infoRow('Business Type', d.bizType) +
        infoRow('Subscribers', d.subscribers) +
        sectionHead('Message from Applicant', '#ea580c') +
        '</table>' +
        '<div style="background:#f8fafc;border-radius:8px;padding:14px 18px;font-size:13px;color:#475569;line-height:1.6;margin-bottom:4px;">' + d.message + '</div>' +
        alertBox(
            '<strong>Action Required:</strong> Please contact the applicant within <strong>24 hours</strong>.<br>' +
            '<span style="font-size:11px;opacity:0.8;">Submitted: ' + d.now + ' (IST)</span>',
            '#d1fae5', '#10b981', '#065f46'
        );

    return emailShell(BRAND_GREEN, header, body);
}

/* ============================================================
   PARTNER — CONFIRMATION EMAIL
   ============================================================ */
function buildPartnerConfirmEmail(d) {
    var header =
        '<p style="margin:0;font-size:12px;font-weight:600;color:rgba(255,255,255,0.65);text-transform:uppercase;letter-spacing:1px;">Partnership Application Received</p>' +
        '<p style="margin:6px 0 0;font-size:26px;font-weight:900;color:#ffffff;line-height:1.2;">Welcome, ' + d.partnerName + '!</p>' +
        '<p style="margin:10px 0 0;font-size:14px;color:rgba(255,255,255,0.8);">We are excited to explore a partnership with <strong style="color:#fff;">' + d.business + '</strong>.</p>';

    var body =
        refBadge(d.ref, BRAND_GREEN) +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0">' +
        sectionHead('Application Summary', BRAND_GREEN) +
        infoRow('Business', d.business) +
        infoRow('City / Area', d.city) +
        infoRow('Business Type', d.bizType) +
        sectionHead('What Happens Next', BRAND_GREEN) +
        step(1, 'Application Review', 'Our partnerships team reviews your application within 24 hours.', BRAND_GREEN) +
        step(2, 'Discovery Call', 'We call you to discuss your network and partnership terms.', BRAND_GREEN) +
        step(3, 'Site Visit & Feasibility', 'Our team visits to assess your area for RailWire rollout.', BRAND_GREEN) +
        step(4, 'Agreement & Onboarding', 'Sign the partnership agreement and go live together!', BRAND_GREEN) +
        '</table>' +
        '<div style="background:#ecfdf5;border-radius:10px;padding:18px 22px;margin-top:20px;">' +
        '<p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#065f46;">Partnership Benefits</p>' +
        '<p style="margin:0 0 5px;font-size:13px;color:#047857;">+ Up to 40% revenue share</p>' +
        '<p style="margin:0 0 5px;font-size:13px;color:#047857;">+ Full technical backing and NOC access</p>' +
        '<p style="margin:0 0 5px;font-size:13px;color:#047857;">+ Low CAPEX to get started</p>' +
        '<p style="margin:0;font-size:13px;color:#047857;">+ Real-time subscriber dashboard</p>' +
        '</div>' +
        '<div style="background:#f8fafc;border-radius:10px;padding:16px 22px;margin-top:12px;">' +
        '<p style="margin:0;font-size:13px;color:#475569;">Questions? Email us at <a href="mailto:' + ADMIN_EMAIL + '" style="color:' + BRAND_GREEN + ';font-weight:600;">' + ADMIN_EMAIL + '</a></p>' +
        '</div>';

    return emailShell(BRAND_GREEN, header, body);
}
