const buildContactEmailHtml = (contact) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #0f172a; margin: 0; padding: 24px; }
    .card { max-width: 560px; margin: 0 auto; background: #1e293b; border-radius: 16px; overflow: hidden; border: 1px solid #334155; }
    .header { background: linear-gradient(135deg, #4a90e2, #5fa3e8); padding: 28px; text-align: center; }
    .header h1 { color: #fff; margin: 0; font-size: 22px; }
    .body { padding: 28px; color: #e2e8f0; }
    .row { margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid #334155; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; margin-bottom: 4px; }
    .value { font-size: 15px; color: #f8fafc; }
    .message-box { background: #0f172a; padding: 16px; border-radius: 8px; border-left: 4px solid #5fa3e8; }
    .footer { text-align: center; padding: 16px; font-size: 12px; color: #64748b; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header"><h1>New Portfolio Inquiry</h1></div>
    <div class="body">
      <div class="row"><div class="label">Name</div><div class="value">${contact.name}</div></div>
      <div class="row"><div class="label">Email</div><div class="value"><a href="mailto:${contact.email}" style="color:#5fa3e8">${contact.email}</a></div></div>
      <div class="row"><div class="label">Phone</div><div class="value">${contact.phone || "—"}</div></div>
      <div class="row"><div class="label">Service</div><div class="value">${contact.service || "—"}</div></div>
      <div class="row"><div class="label">Budget</div><div class="value">${contact.budget || "—"}</div></div>
      <div class="row"><div class="label">Timeline</div><div class="value">${contact.timeline || "—"}</div></div>
      <div class="row" style="border:none">
        <div class="label">Message</div>
        <div class="message-box value">${contact.message.replace(/\n/g, "<br>")}</div>
      </div>
    </div>
    <div class="footer">Sent from your portfolio contact system</div>
  </div>
</body>
</html>
`;

module.exports = { buildContactEmailHtml };
