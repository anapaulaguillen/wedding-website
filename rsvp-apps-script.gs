// Setup (once): in your RSVP Google Sheet, open Extensions > Apps Script, delete what is there and paste this file. Save.
// Then Deploy > New deployment > type "Web app", Execute as: Me, Who has access: Anyone > Deploy, and authorize.
// Copy the Web app URL (it ends in /exec) and put it in WEDDING.rsvpUrl in index.html.
// Later edits: Deploy > Manage deployments > edit > Version: New version (keeps the same link).
// Each reply from the invitation site is added as a new row.

const HEADERS = ["Received", "Name", "Email", "Coming", "Guests", "Language",
                 "Galápagos trip", "Galápagos people", "Transport to venue", "People to venue", "Transport from venue", "People from venue",
                 "Guys dinner (Duncan)", "Guys dinner people", "Girls dinner (Ana Paula)", "Girls dinner people", "Dietary restrictions"];

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  const d = JSON.parse(e.postData.contents);
  const clean = v => String(v || "").slice(0, 200).replace(/^[=+\-@]/, "'$&"); // stop formulas being injected
  const coming = d.attending === "yes";
  const guests = coming ? Math.min(Math.max(Number(d.guests) || 1, 1), 10) : 0;
  const yn = v => v === "yes" ? "Yes" : v === "no" ? "No" : "";
  const n = (v, c) => v === "yes" ? Math.min(Math.max(Number(c) || 1, 1), 10) : "";
  sheet.appendRow([new Date(), clean(d.name), clean(d.email), coming ? "Yes" : "No", guests, d.lang === "es" ? "Español" : "English",
    yn(d.galapagos), n(d.galapagos, d.galapagosCount),
    yn(d.toVenue), n(d.toVenue, d.toVenueCount),
    yn(d.fromVenue), n(d.fromVenue, d.fromVenueCount),
    yn(d.guysDinner), n(d.guysDinner, d.guysDinnerCount),
    yn(d.girlsDinner), n(d.girlsDinner, d.girlsDinnerCount),
    coming ? clean(d.diet) : ""]);
  return ContentService.createTextOutput("ok");
}
