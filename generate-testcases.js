const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, PageOrientation, BorderStyle, WidthType, ShadingType,
  VerticalAlign, HeadingLevel, Header, Footer, PageNumber
} = require('docx');
const fs = require('fs');

const border = { style: BorderStyle.SINGLE, size: 4, color: "2E75B6" };
const borders = { top: border, bottom: border, left: border, right: border };
const innerBorder = { style: BorderStyle.SINGLE, size: 1, color: "AAAAAA" };
const innerBorders = { top: innerBorder, bottom: innerBorder, left: innerBorder, right: innerBorder };

const headerFill = "1F4E79";
const sectionFill = "D6E4F0";
const altRowFill = "EBF3FB";
const whiteFill = "FFFFFF";

const WIDTHS = {
  id: 900, title: 2200, pre: 2000, steps: 3500, expected: 2800, priority: 700, tag: 1000,
};
const totalWidth = Object.values(WIDTHS).reduce((a, b) => a + b, 0);

const OPT_WIDTHS = {
  id: 900, name: 3200, covers: 3000, type: 1000, param: 1200, notes: 3800,
};
const optTotalWidth = Object.values(OPT_WIDTHS).reduce((a, b) => a + b, 0);

function headerCell(text) {
  return new TableCell({
    borders, shading: { fill: headerFill, type: ShadingType.CLEAR },
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, bold: true, color: "FFFFFF", size: 18, font: "Arial" })]
    })]
  });
}

function sectionRow(label) {
  return new TableRow({
    children: [new TableCell({
      borders, shading: { fill: sectionFill, type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      columnSpan: 7,
      children: [new Paragraph({
        children: [new TextRun({ text: label, bold: true, size: 20, font: "Arial", color: "1F4E79" })]
      })]
    })]
  });
}

function dataCell(text, fill, bold = false, centered = false) {
  return new TableCell({
    borders: innerBorders, shading: { fill, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    verticalAlign: VerticalAlign.TOP,
    children: [new Paragraph({
      alignment: centered ? AlignmentType.CENTER : AlignmentType.LEFT,
      children: [new TextRun({ text, size: 16, font: "Arial", bold, color: "000000" })]
    })]
  });
}

function tagCell(text, fill) {
  const isAutomate = text === "Will Automate";
  const color = isAutomate ? "1A5C2A" : "7B2D00";
  const bgColor = isAutomate ? "D4EDDA" : "FDEBD0";
  return new TableCell({
    borders: innerBorders, shading: { fill: bgColor, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 80, right: 80 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, size: 15, font: "Arial", bold: true, color })]
    })]
  });
}

function priorityCell(text, fill) {
  const colorMap = { High: "C0392B", Medium: "D68910", Low: "1F618D" };
  return new TableCell({
    borders: innerBorders, shading: { fill, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 80, right: 80 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, size: 16, font: "Arial", bold: true, color: colorMap[text] || "000000" })]
    })]
  });
}

function dataRow(id, title, pre, steps, expected, priority, tag, rowIndex) {
  const fill = rowIndex % 2 === 0 ? whiteFill : altRowFill;
  return new TableRow({
    children: [
      dataCell(id, fill, true, true),
      dataCell(title, fill, false),
      dataCell(pre, fill),
      dataCell(steps, fill),
      dataCell(expected, fill),
      priorityCell(priority, fill),
      tagCell(tag, fill),
    ]
  });
}

function optTypeCell(text) {
  const isSmoke = text === "Smoke";
  const color = isSmoke ? "1A5C2A" : "1A3A6C";
  const bgColor = isSmoke ? "D4EDDA" : "D6EAF8";
  return new TableCell({
    borders: innerBorders, shading: { fill: bgColor, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 80, right: 80 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, size: 15, font: "Arial", bold: true, color })]
    })]
  });
}

function yesNoCell(text, fill) {
  const isYes = text === "Yes";
  const color = isYes ? "1A5C2A" : "555555";
  return new TableCell({
    borders: innerBorders, shading: { fill, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 80, right: 80 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, size: 15, font: "Arial", bold: isYes, color })]
    })]
  });
}

function optRow(id, name, covers, type, param, notes, rowIndex) {
  const fill = rowIndex % 2 === 0 ? whiteFill : altRowFill;
  return new TableRow({
    children: [
      dataCell(id, fill, true, true),
      dataCell(name, fill, false),
      dataCell(covers, fill),
      optTypeCell(type),
      yesNoCell(param, fill),
      dataCell(notes, fill),
    ]
  });
}

// ─────────────────────────────────────────────
// TEST CASES
// Renumbered sequentially 001–076 in document order.
// Old-to-new mapping for reference:
//   008→007  009→008  010→009
//   011→010  012→011  013→012  014→013
//   015→014  016→015  017→016  018→017
//   019→018 … 023→022  024→023  025→024  026→025
//   027→026  028→027  029→028  030→029  031→030  032→031
//   033→032  034→033  035→034  083→035  084→036
//   036→037  037→038  038→039  039→040  040→041
//   041→042  042→043  043→044  044→045
//   053→046  054→047  055→048  056→049  057→050
//   059→051  060→052  061→053  062→054  062b→055  063→056
//   045→057  046→058  047→059  048→060  049→061  050→062  051→063
//   067→064  068→065  069→066  070→067  071→068  072→069  073→070
//   077→071  078→072  079→073  080→074  081→075  082→076
// ─────────────────────────────────────────────
const testCases = [
  // ── LOGIN FLOW ──────────────────────────────
  {
    section: "LOGIN FLOW",
    cases: [
      { id: "TC-LG-001", title: "Valid Login (Positive Flow)", pre: "User is on the login page. Valid account exists: assignment@assignment.com / Password123*.", steps: "1. Enter valid email: assignment@assignment.com.\n2. Enter valid password: Password123*.\n3. Click Login.", expected: "User is successfully logged in and redirected to the dashboard.", priority: "High", tag: "Will Automate" },
      { id: "TC-LG-002", title: "Login with Valid Format but Unregistered Email", pre: "User is on the login page. Email used is not registered in the system.", steps: "1. Enter valid format but unregistered email (e.g. unknown@test.com).\n2. Enter valid password.\n3. Click Login.", expected: "Login is rejected with an error message. System does not reveal whether the email is registered.", priority: "High", tag: "Will Automate" },
      { id: "TC-LG-003", title: "Login with Valid Email + Invalid Password", pre: "User is on the login page.", steps: "1. Enter valid email: assignment@assignment.com.\n2. Enter incorrect password.\n3. Click Login.", expected: "Error message displayed. Login is blocked.", priority: "High", tag: "Will Automate" },
      { id: "TC-LG-004", title: "Login with Invalid Email + Invalid Password", pre: "User is on the login page.", steps: "1. Enter invalid email (e.g. notanemail).\n2. Enter invalid password.\n3. Click Login.", expected: "Error message displayed. Login is blocked.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-005", title: "Login with Empty Email + Valid Password", pre: "User is on the login page.", steps: "1. Leave email field empty.\n2. Enter valid password.\n3. Click Login.", expected: "Validation message shown for email field. Login is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-006", title: "Login with Valid Email + Empty Password", pre: "User is on the login page.", steps: "1. Enter valid email.\n2. Leave password field empty.\n3. Click Login.", expected: "Validation message shown for password field. Login is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-007", title: "Login with Empty Email + Empty Password", pre: "User is on the login page.", steps: "1. Leave both email and password fields empty.\n2. Click Login.", expected: "Required field validation messages shown for both fields.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-008", title: "Remember Me ON – Email Persists, Password Does Not", pre: "User is on the login page.", steps: "1. Enter valid credentials.\n2. Check 'Remember Me'.\n3. Click Login.\n4. Logout.\n5. Reopen login page.\n6. Observe email and password fields.", expected: "Email field is pre-filled with the previously entered email. Password is not persisted for security reasons.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-009", title: "Remember Me OFF – Both Fields Cleared", pre: "User is on the login page.", steps: "1. Enter valid credentials.\n2. Do NOT check 'Remember Me'.\n3. Click Login.\n4. Logout.\n5. Reopen login page.\n6. Observe email and password fields.", expected: "Both email and password fields are cleared/empty.", priority: "Low", tag: "Will Automate" },
      { id: "TC-LG-010", title: "Forgot Password Button Visibility", pre: "User is on the login page.", steps: "1. Open login page.\n2. Observe the 'Forgot Password' button/link.", expected: "'Forgot Password' link is visible and clickable.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-LG-011", title: "Request a Trial Button", pre: "User is on the login page.", steps: "1. Open login page.\n2. Click 'Request a Trial'.", expected: "User navigates to the trial request page/form.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-LG-012", title: "Logo Visibility (Webcargo by Freightos)", pre: "User is on the login page.", steps: "1. Open login page.\n2. Observe the Webcargo by Freightos logo.", expected: "Webcargo by Freightos logo is displayed correctly on the page.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-LG-013", title: "Forgot Password Navigation Flow", pre: "User is on the login page.", steps: "1. Open login page.\n2. Click 'Forgot Password'.\n3. Observe navigation/redirect.", expected: "User is redirected to the password reset page/form.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-014", title: "Email Format Validation – Multiple Invalid Formats", pre: "User is on the login page.", steps: "1. Enter one of the invalid email formats below.\n2. Enter valid password.\n3. Click Login.\n(Parameterized test case)\n\nTest Data:\n  - assignment@assignment\n  - assignmentassignment.com\n  - assignmentassignment\n  - assignment@.com", expected: "Email format validation error message is displayed and login is not allowed.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-015", title: "Password Field is Masked by Default", pre: "User is on the login page.", steps: "1. Open login page.\n2. Observe the password field.", expected: "Password input is masked (shown as dots/asterisks) by default without any interaction.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-016", title: "Eye Icon Reveals Password", pre: "User is on the login page.", steps: "1. Open login page.\n2. Enter any text in the password field.\n3. Click the eye icon.\n4. Observe the password field.", expected: "Password text becomes visible in plain text.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-LG-017", title: "Eye Icon Hides Password Again on Second Click", pre: "User is on the login page.", steps: "1. Open login page.\n2. Enter text in the password field.\n3. Click eye icon once (password becomes visible).\n4. Click eye icon again.\n5. Observe the password field.", expected: "Password is masked again (dots/asterisks).", priority: "Medium", tag: "Will Automate" },
    ]
  },

  // ── SEARCH FLOW — ORIGIN / DESTINATION ──────
  {
    section: "SEARCH FLOW — ORIGIN / DESTINATION",
    cases: [
      { id: "TC-SR-001", title: "Valid Search with All Required Fields (Happy Path)", pre: "User is logged in and on the search page.", steps: "1. Enter Origin: BCN (Barcelona).\n2. Enter Destination: BKK (Bangkok).\n3. Set Departure date to today.\n4. Select Goods Type: General Cargo.\n5. Select: Calculate by Boxes.\n6. Enter Units: 1.\n7. Enter Dimensions: 10x10x10 CM.\n8. Enter Weight: 100 Kg.\n9. Click Search.", expected: "Results page displays available rates for the BCN-BKK route.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-002", title: "Search with Missing Origin Field", pre: "User is logged in and on the search page.", steps: "1. Leave Origin field empty.\n2. Fill all other required fields with valid data.\n3. Click Search.", expected: "Validation error displayed for Origin field. Search is not submitted.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-003", title: "Search with Missing Destination Field", pre: "User is logged in and on the search page.", steps: "1. Enter Origin: BCN.\n2. Leave Destination field empty.\n3. Fill remaining required fields.\n4. Click Search.", expected: "Validation error displayed for Destination field. Search is not submitted.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-004", title: "Search with Same Origin and Destination", pre: "User is logged in and on the search page.", steps: "1. Set Origin to BCN.\n2. Set Destination to BCN (same as origin).\n3. Fill remaining required fields.\n4. Click Search.", expected: "System allows search execution OR returns valid results/empty results without crash.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-005", title: "Attempt to Select More Than One Origin", pre: "User is logged in and on the search page.", steps: "1. Enter first origin (e.g., BCN).\n2. Attempt to add a second origin value.\n3. Observe system behavior and any error messages.", expected: "System restricts input to one origin. Error message reads: 'You can only enter one origin and one destination.' Note: current UI shows 'one origin and one origin' — this is a known UI bug.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-006", title: "Attempt to Select More Than One Destination", pre: "User is logged in and on the search page.", steps: "1. Enter first destination (e.g., BKK).\n2. Attempt to add a second destination value.\n3. Observe system behavior and any error messages.", expected: "System restricts input to one destination. Error message reads: 'You can only enter one origin and one destination.' Note: current UI shows 'one origin and one origin' — this is a known UI bug.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-007", title: "Origin Field Autocomplete Suggestions", pre: "User is logged in and on the search page.", steps: "1. Click on the Origin field.\n2. Begin typing partial text (e.g., 'Bar').\n3. Observe the dropdown suggestion list.", expected: "Autocomplete dropdown appears with matching airport/city suggestions including Barcelona (BCN).", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-008", title: "Destination Field Autocomplete Suggestions", pre: "User is logged in and on the search page.", steps: "1. Click on the Destination field.\n2. Begin typing partial text (e.g., 'Ban').\n3. Observe the dropdown suggestion list.", expected: "Autocomplete dropdown appears with matching airport/city suggestions including Bangkok (BKK).", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-009", title: "Partial Text Entry in Origin Returns Relevant Results", pre: "User is logged in and on the search page.", steps: "1. Type a partial airport code or city name (e.g., 'LON') in the Origin field.\n2. Observe the suggestion list.\n3. Select the desired result from the dropdown.", expected: "System shows relevant matching airports/cities. Selected value populates the Origin field correctly.", priority: "Low", tag: "Will NOT Automate" },
    ]
  },

  // ── SEARCH FLOW — DEPARTURE DATE ─────────────
  {
    section: "SEARCH FLOW — DEPARTURE DATE",
    cases: [
      { id: "TC-SR-010", title: "Search with Empty Departure Date", pre: "User is logged in and on the search page.", steps: "1. Fill Origin, Destination, Goods Type, and Shipment Details with valid data.\n2. Leave Departure Date field empty.\n3. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-011", title: "Search with Past Departure Date", pre: "User is logged in and on the search page.", steps: "1. Fill all required fields with valid data.\n2. Set Departure date to yesterday's date.\n3. Click Search.", expected: "Past dates are grayed out. User cannot select a past date.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-012", title: "Departure Date Field Defaults to Today", pre: "User is logged in. Navigate to the search page fresh (no previous interaction).", steps: "1. Open the search page.\n2. Observe the Departure Date field before any interaction.", expected: "Departure Date field defaults to today's date.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-013", title: "Departure Date Set Far in the Future (365+ Days)", pre: "User is logged in and on the search page.", steps: "1. Set Departure date to a date more than 365 days in the future.\n2. Fill remaining required fields with valid data.\n3. Click Search.", expected: "System accepts the future date and returns no results.", priority: "Low", tag: "Will NOT Automate" },
    ]
  },

  // ── SEARCH FLOW — GOODS TYPE ─────────────────
  {
    section: "SEARCH FLOW — GOODS TYPE",
    cases: [
      { id: "TC-SR-014", title: "Search with Missing Goods Type", pre: "User is logged in and on the search page.", steps: "1. Fill Origin, Destination, Departure Date, and Shipment Details with valid data.\n2. Do NOT select a Goods Type.\n3. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-015", title: "Select General Cargo as Goods Type", pre: "User is logged in and on the search page.", steps: "1. Click the Goods Type dropdown.\n2. Select 'General Cargo'.\n3. Complete remaining required fields.\n4. Click Search.", expected: "Search completes successfully with General Cargo goods type applied. Results page is displayed.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-016", title: "Goods Type Dropdown Displays Available Options", pre: "User is logged in and on the search page.", steps: "1. Click on the Goods Type dropdown.\n2. Observe all available options listed.", expected: "Dropdown displays the expected goods type options (e.g., General Cargo and any other available types).", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-017", title: "Change Goods Type After Initial Selection", pre: "User is logged in and on the search page. Goods Type has been set to an initial value.", steps: "1. Select Goods Type A (e.g., General Cargo).\n2. Remove 1st selection.\n3. Change Goods Type to a different option.\n4. Observe the form behavior.", expected: "Goods Type updates to the newly selected value without resetting other form fields.", priority: "Low", tag: "Will NOT Automate" },
    ]
  },

  // ── SEARCH FLOW — CALCULATE BY BOXES: VALIDATION ──
  {
    section: "SEARCH FLOW — CALCULATE BY BOXES: VALIDATION",
    cases: [
      { id: "TC-SR-018", title: "Missing Units Field (Calculate by Boxes)", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Leave Units field empty.\n3. Fill all other required fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-019", title: "Missing Length Field (Calculate by Boxes)", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Leave Length field empty.\n3. Fill all other required fields (including Width, Height, Weight, Units).\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-020", title: "Missing Width Field (Calculate by Boxes)", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Leave Width field empty.\n3. Fill all other required fields.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-021", title: "Missing Height Field (Calculate by Boxes)", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Leave Height field empty.\n3. Fill all other required fields.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-022", title: "Missing Weight Field (Calculate by Boxes)", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Leave Weight field empty.\n3. Fill all other required fields.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-023", title: "Zero Value in Units Field", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter 0 in the Units field.\n3. Fill all other fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-024", title: "Zero Value in Weight Field", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter 0 in the Weight field.\n3. Fill all other fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-025", title: "Zero Value in Dimension Fields (L/W/H)", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter 0 in Length, Width, and Height fields.\n3. Fill all other fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-026", title: "Negative Value in Units Field", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter -1 in the Units field.\n3. Fill all other fields with valid data.\n4. Click Search.", expected: "Value will be empty with 0 value.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-027", title: "Negative Value in Weight Field", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter -100 in the Weight field.\n3. Fill all other fields with valid data.\n4. Click Search.", expected: "Value will be empty with 0 value.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-028", title: "Negative Value in Dimension Fields", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter -10 in Length, Width, and Height fields.\n3. Fill all other fields with valid data.\n4. Click Search.", expected: "Value will be empty with 0 value.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-029", title: "Non-Numeric Characters in Units Field", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter 'abc' in the Units field.\n3. Attempt to proceed or click Search.", expected: "Field shows validation error \"The value needs to be a number\" and ignores non-numeric characters.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-030", title: "Non-Numeric Characters in Weight Field", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter 'abc' in the Weight field.\n3. Attempt to proceed or click Search.", expected: "System rejects non-numeric input in the Weight field. Field shows validation error or ignores non-numeric characters.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-031", title: "Non-Numeric Characters in Dimension Fields", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter 'abc' in the Length, Width, and Height fields.\n3. Attempt to proceed or click Search.", expected: "System rejects non-numeric input in dimension fields. Only Length fields show validation error \"The value needs to be a number\".", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-032", title: "Maximum Character Length in Dimension Fields", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter an extremely long numeric string (e.g., 999999999999) in the Length field.\n3. Observe field behavior.", expected: "System enforces a maximum character/value limit on dimension fields by 5 digits, and returns \"Dimensions up to 1000 x 1000 x 1000\" error message.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-033", title: "Maximum Value Exceeded in Weight Field", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter an extremely large value (e.g., 9999999) in the Weight field.\n3. Click Search.", expected: "System enforces a maximum character/value limit on Weight fields by 5 digits, and returns \"Maximum is 30000\".", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-034", title: "Valid Entry with Minimum Acceptable Values (Calculate by Boxes)", pre: "User is logged in, search page open, all required base fields filled.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter Units: 1.\n3. Enter Dimensions: 1x1x1 CM.\n4. Enter Weight: 1 Kg.\n5. Click Search.", expected: "System accepts minimum valid values. Search completes and results page is displayed.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-035", title: "Validation Error Does Not Re-appear After Field is Filled Then Emptied Again", pre: "User is logged in, search page open. All required fields are visible.", steps: "1. Leave a required field empty.\n2. Click Search.\n3. Observe validation error message 'To continue, please complete all the required fields' appears.\n4. Fill the empty field with valid data.\n5. Empty the same field again.\n6. Click Search.\n7. Observe whether the validation error message appears.", expected: "Validation error message 'To continue, please complete all the required fields' should appear again. Known bug: message does not reappear.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-036", title: "Validation Error Does Not Re-appear After Filling Original Field and Emptying a Different Field", pre: "User is logged in, search page open. All required fields are visible.", steps: "1. Leave a required field empty.\n2. Click Search.\n3. Observe validation error message 'To continue, please complete all the required fields' appears.\n4. Fill the originally empty field with valid data.\n5. Empty a different required field.\n6. Click Search.\n7. Observe whether the validation error message appears.", expected: "Validation error message 'To continue, please complete all the required fields' should appear again for the newly empty field. Known bug: message does not reappear.", priority: "Medium", tag: "Will NOT Automate" },
    ]
  },

  // ── SEARCH FLOW — CALCULATE BY BOXES: SHIPMENT CALCULATOR ──
  {
    section: "SEARCH FLOW — CALCULATE BY BOXES: SHIPMENT CALCULATOR",
    cases: [
      { id: "TC-SR-037", title: "Shipment Calculator Auto-Computes CBM, G.W., V.W., C.W.", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Select 'Calculate by Boxes'.\n2. Enter Units: 2.\n3. Enter Dimensions: 50x40x30 CM.\n4. Enter Weight: 100 Kg.\n5. Observe the Shipment Calculator summary fields.", expected: "Calculator auto-computes:\n- CBM = 0.12 (2 boxes x 0.06 m3 each)\n- G.W. = 100 Kg\n- V.W. = ~20.04 Kg (CBM x 167 IATA factor)\n- C.W. = 100 Kg (max of G.W. and V.W.)\nValues update automatically without manual trigger.", priority: "High", tag: "Will Automate" },
    ]
  },

  // ── SEARCH FLOW — CALCULATE BY BOXES: UNIT TOGGLES ──
  {
    section: "SEARCH FLOW — CALCULATE BY BOXES: UNIT TOGGLES",
    cases: [
      { id: "TC-SR-038", title: "Dimension Unit Toggle CM to IN – Values Auto-Convert", pre: "User is logged in, search page open, Calculate by Boxes selected. Dimension unit is set to CM.", steps: "1. Enter Dimensions: 50x40x30 CM.\n2. Click the dimension unit toggle to switch from CM to IN.\n3. Observe the dimension values in the fields.", expected: "Dimension values automatically convert to inches (approx. 19.69 x 15.75 x 11.81 IN). Fields update without requiring re-entry.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-039", title: "Dimension Unit Toggle IN to CM – Values Auto-Convert", pre: "User is logged in, search page open, Calculate by Boxes selected. Dimension unit is set to IN.", steps: "1. Enter Dimensions: 20x16x12 IN.\n2. Click the dimension unit toggle to switch from IN to CM.\n3. Observe the dimension values in the fields.", expected: "Dimension values automatically convert to centimetres (approx. 50.8 x 40.64 x 30.48 CM). Fields update without requiring re-entry.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-040", title: "Weight Unit Toggle Kg to Lb – Values Auto-Convert", pre: "User is logged in, search page open, Calculate by Boxes selected. Weight unit is set to Kg.", steps: "1. Enter Weight: 100 Kg.\n2. Click the weight unit toggle to switch from Kg to Lb.\n3. Observe the weight field value.", expected: "Weight value automatically converts to pounds (approx. 220.46 Lb). Field updates without requiring re-entry.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-041", title: "Weight Unit Toggle Lb to Kg – Values Auto-Convert", pre: "User is logged in, search page open, Calculate by Boxes selected. Weight unit is set to Lb.", steps: "1. Enter Weight: 220 Lb.\n2. Click the weight unit toggle to switch from Lb to Kg.\n3. Observe the weight field value.", expected: "Weight value automatically converts to kilograms (approx. 99.79 Kg). Field updates without requiring re-entry.", priority: "Medium", tag: "Will Automate" },
    ]
  },

  // ── SEARCH FLOW — CALCULATE BY BOXES: ADD UNITS ──
  {
    section: "SEARCH FLOW — CALCULATE BY BOXES: ADD UNITS",
    cases: [
      { id: "TC-SR-042", title: "Add a Second Row of Box Dimensions", pre: "User is logged in, search page open, Calculate by Boxes selected. One dimension row is filled.", steps: "1. Fill first row: Units 1, Dimensions 10x10x10 CM, Weight 50 Kg.\n2. Click the 'Add Row' / '+' button to add another dimension row.\n3. Observe the form.", expected: "A second dimension row appears in the form, allowing entry of a different box size/quantity.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-043", title: "Remove a Previously Added Dimension Row", pre: "User is logged in, search page open, Calculate by Boxes selected. Two dimension rows are present.", steps: "1. Add a second row of dimensions.\n2. Click the 'Remove' / '-' button on the second row.\n3. Observe the form.", expected: "The second row is removed. The form returns to a single row and shipment calculator totals update accordingly.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-044", title: "Shipment Calculator Updates Totals When Multiple Rows Added", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Enter Row 1: Units 1, Dimensions 50x40x30 CM, Weight 50 Kg.\n2. Add a second row: Units 2, Dimensions 30x20x20 CM, Weight 30 Kg.\n3. Observe the Shipment Calculator summary fields.", expected: "Shipment Calculator correctly aggregates totals across both rows:\n- Total CBM reflects combined volume of both rows\n- G.W. = total weight (80 Kg)\n- C.W. = max of total G.W. and total V.W.", priority: "Medium", tag: "Will Automate" },
    ]
  },

  // ── SEARCH FLOW — CALCULATE BY BOXES: CONSTRAINT CHECKBOXES ──
  {
    section: "SEARCH FLOW — CALCULATE BY BOXES: CONSTRAINT CHECKBOXES",
    cases: [
      { id: "TC-SR-045", title: "Default State of Constraint Checkboxes", pre: "User is logged in, search page open, Calculate by Boxes selected.", steps: "1. Open the search page with Calculate by Boxes selected.\n2. Observe the constraint checkboxes without any interaction.", expected: "Constraint checkboxes are checked by default.", priority: "Low", tag: "Will NOT Automate" },
    ]
  },

  // ── SEARCH FLOW — CALCULATE BY TOTAL SHIPMENT ──
  {
    section: "SEARCH FLOW — CALCULATE BY TOTAL SHIPMENT",
    cases: [
      { id: "TC-SR-046", title: "Switch to Calculate by Total Shipment Mode", pre: "User is logged in, search page open. Default calculation mode is selected.", steps: "1. Click on the 'Calculate by Total Shipment' option.\n2. Observe the form fields that appear.", expected: "Form updates to show fields for total shipment dimensions (L, W, H, Weight). Boxes-specific rows are replaced.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-047", title: "Valid Search Using Calculate by Total Shipment", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Enter Origin: BCN, Destination: BKK.\n3. Set Departure date to today.\n4. Select Goods Type: General Cargo.\n5. Enter Length: 100, Width: 80, Height: 60 CM.\n6. Enter Weight: 200 Kg.\n7. Click Search.", expected: "Results page displays available rates for BCN-BKK using Total Shipment calculation.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-048", title: "Missing \"Units\" Field in Total Shipment Mode", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Leave 'Units' field empty.\n3. Fill all other required fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-049", title: "Missing \"Total volume\" Field in Total Shipment Mode", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Leave 'Total volume' field empty.\n3. Fill all other required fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-050", title: "Missing \"Total weight\" Field in Total Shipment Mode", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Leave 'Total weight' field empty.\n3. Fill all other required fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-051", title: "Zero Value in Total Shipment \"Units\" Fields", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Enter 0 in 'Units'.\n3. Fill other fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-052", title: "Zero Value in Total Shipment \"Total volume\" Fields", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Enter 0 in 'Total volume'.\n3. Fill other fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-053", title: "Zero Value in Total Shipment \"Total weight\" Fields", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Enter 0 in 'Total weight'.\n3. Fill other fields with valid data.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-054", title: "Shipment Calculator Correctly Computes Values in Total Shipment Mode (CBM / Kg)", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Enter Units: 5.\n3. Enter Total volume: 2 CBM.\n4. Enter Weight: 200 Kg.\n5. Observe the Shipment Calculator summary fields.", expected: "Calculator auto-computes:\nShipment total:\n5 Units\n2 CBM\nG.W. 200 kg\nV.W. 333.3 kg\nC.W. 333.3 kg\nValues update automatically.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-055", title: "Shipment Calculator Correctly Computes Values in Total Shipment Mode (CFT / LB)", pre: "User is logged in, search page open, Calculate by Total Shipment selected.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Enter Units: 5.\n3. Enter Total volume: 2 CFT.\n4. Enter Weight: 200 LB.\n5. Observe the Shipment Calculator summary fields.", expected: "Calculator auto-computes:\nShipment total:\n5 Units\n2 CFT\nG.W. 200 lb\nV.W. 20.8 lb\nC.W. 200.0 lb\nValues update automatically.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-056", title: "Dimension Unit Toggle (CM to IN) in Total Shipment Mode", pre: "User is logged in, search page open, Calculate by Total Shipment selected. Dimension unit is CM.", steps: "1. Select 'Calculate by Total Shipment'.\n2. Enter Dimensions: 100x80x60 CM.\n3. Toggle dimension unit from CM to IN.\n4. Observe the dimension values.", expected: "Values auto-convert to inches (approx. 39.37 x 31.5 x 23.62 IN) without requiring re-entry.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-057", title: "Unchecking Both Constraint Checkboxes Triggers Warning Modal", pre: "User is logged in, search page open. Both constraint checkboxes are checked (default state).", steps: "1. Uncheck the first constraint checkbox.\n2. Uncheck the second constraint checkbox.\n3. Observe the page.", expected: "A warning modal dialog appears after both checkboxes are unchecked.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-058", title: "Warning Modal Displays Two Action Options", pre: "User is logged in, search page open. Warning modal is currently displayed.", steps: "1. Trigger the warning modal by unchecking both constraint checkboxes.\n2. Read the modal content and observe the available action buttons.", expected: "Modal displays a warning message and presents two distinct action options (e.g., Accept/Confirm and Cancel/Dismiss).", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-059", title: "Accepting Declaration in Warning Modal", pre: "User is logged in, search page open. Warning modal is currently displayed (both checkboxes unchecked).", steps: "1. With the warning modal visible, click the Accept/Confirm option.\n2. Observe the modal and form state.", expected: "Modal closes. Form proceeds with both checkboxes unchecked. User can continue filling the form and searching.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-060", title: "Dismissing the Warning Modal", pre: "User is logged in, search page open. Warning modal is currently displayed.", steps: "1. With the warning modal visible, click the Dismiss/Cancel option.\n2. Observe the modal and form state.", expected: "Modal closes. Checkboxes revert to their checked state (or the action is cancelled). Form state is preserved.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-061", title: "Unchecking One Constraint Checkbox Reveals Dimension Input Fields", pre: "User is logged in, search page open. Both constraint checkboxes are checked.", steps: "1. Uncheck only ONE of the constraint checkboxes.\n2. Observe the form for any newly appeared fields.", expected: "Additional dimension/detail input fields appear for the unchecked constraint. No modal is triggered.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-062", title: "Re-checking Constraint Checkbox Hides Dimension Fields", pre: "User is logged in, search page open. One constraint checkbox is unchecked and dimension fields are visible.", steps: "1. Re-check the previously unchecked constraint checkbox.\n2. Observe the form.", expected: "The additional dimension fields that appeared are hidden again. Form returns to its previous state.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-063", title: "'This Shipment is Screened' Checkbox Has No Visible Effect", pre: "User is logged in, search page open.", steps: "1. Observe the 'This shipment is screened' checkbox.\n2. Check the checkbox.\n3. Uncheck the checkbox.\n4. Observe form for any changes.", expected: "Checking or unchecking 'This shipment is screened' produces no visible change in the form. No modal or additional fields appear.", priority: "Low", tag: "Will NOT Automate" },
    ]
  },

  // ── SEARCH FLOW — ULD ────────────────────────
  {
    section: "SEARCH FLOW — ULD",
    cases: [
      { id: "TC-SR-064", title: "Switch to ULD Calculation Method", pre: "User is logged in, search page open.", steps: "1. Click on the 'ULD' calculation option.\n2. Observe the form fields that appear.", expected: "Form updates to display ULD-specific fields: Units, ULD Type, Height, Weight, Volume. Previous calculation method fields are replaced.", priority: "High", tag: "Will NOT Automate" },
      { id: "TC-SR-065", title: "Valid Search Using ULD Method", pre: "User is logged in, search page open, ULD selected.", steps: "1. Select 'ULD' calculation method.\n2. Enter Origin: BCN, Destination: BKK.\n3. Set Departure date to today.\n4. Select Goods Type: General Cargo.\n5. Enter Units: 1.\n6. Select a ULD Type from the dropdown.\n7. Enter Weight: 500 Kg.\n8. Click Search.", expected: "Results page displays available rates for BCN-BKK using ULD calculation method.", priority: "High", tag: "Will Automate" },
      { id: "TC-SR-066", title: "Missing Units Field in ULD Mode", pre: "User is logged in, search page open, ULD selected.", steps: "1. Select 'ULD' calculation method.\n2. Leave Units field empty.\n3. Fill all other required ULD fields.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-067", title: "Missing ULD Type Selection", pre: "User is logged in, search page open, ULD selected.", steps: "1. Select 'ULD' calculation method.\n2. Do not select a ULD Type from the dropdown.\n3. Fill all other required ULD fields.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-068", title: "Missing Weight Field in ULD Mode", pre: "User is logged in, search page open, ULD selected.", steps: "1. Select 'ULD' calculation method.\n2. Leave Weight field empty.\n3. Fill all other required ULD fields.\n4. Click Search.", expected: "To continue, please complete all the required fields. Search is not submitted.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-069", title: "ULD Type Dropdown Displays Available Options", pre: "User is logged in, search page open, ULD selected.", steps: "1. Select 'ULD' calculation method.\n2. Click on the ULD Type dropdown.\n3. Observe the available options.", expected: "Dropdown displays expected ULD types (standard IATA ULD container types). Options are selectable.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-070", title: "ULD Shipment Summary Calculates Correctly", pre: "User is logged in, search page open, ULD selected.", steps: "1. Select 'ULD' calculation method.\n2. Enter Units: 1.\n3. Enter ULD type: AKH - LD3-45.\n4. Enter Weight: 1 KG.\n5. Enter Volume: 3 CBM.\n6. Observe the Shipment Calculator summary fields.", expected: "Shipment total:\n1 Units\n3 CBM\nG.W. 1 kg\nV.W. 500.0 kg (1:9)\nC.W. 500.0 kg\nValues update automatically.", priority: "High", tag: "Will Automate" },
    ]
  },

  // ── SEARCH FLOW — GENERAL BEHAVIOUR ──────────
  {
    section: "SEARCH FLOW — GENERAL BEHAVIOUR",
    cases: [
      { id: "TC-SR-071", title: "Switch Between Calculation Methods Resets Shipment Fields", pre: "User is logged in, search page open. Calculate by Boxes is selected and fields are filled.", steps: "1. Select 'Calculate by Boxes' and fill in Units, Dimensions, and Weight.\n2. Switch to 'Calculate by Total Shipment'.\n3. Observe the shipment detail fields.", expected: "Shipment-specific fields have the last added values in the same session.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-SR-072", title: "Browser Page Refresh Clears Form State (Confirm Reload)", pre: "User is logged in, search page open. Form has been partially filled.", steps: "1. Fill in several search form fields (e.g., Origin, Destination, Shipment Details).\n2. Refresh the browser page.\n3. A dialog with 'Changes you made may not be saved' message appears with 2 options.\n4. Click 'Reload'.", expected: "Browser refresh clears the form. All fields return to their default/empty state.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-073", title: "Tab Key Navigation Through Form Fields", pre: "User is logged in, search page open.", steps: "1. Click on the first form field (Origin).\n2. Press Tab key repeatedly to navigate through form fields.\n3. Observe focus order and field accessibility.", expected: "Tab key navigates through all form fields in a logical and accessible order. All interactive elements are reachable via keyboard.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-074", title: "Form Submission via Keyboard Enter Key", pre: "User is logged in, search page open. All required fields are filled.", steps: "1. Fill all required search form fields with valid data.\n2. Press the Enter key (without clicking the Search button).\n3. Observe system behavior.", expected: "Form is submitted and search executes. Results page is displayed. Keyboard-only submission works equivalently to clicking Search.", priority: "Low", tag: "Will NOT Automate" },
      { id: "TC-SR-075", title: "Empty Results State for Route with No Available Rates", pre: "User is logged in, search page open. A route with no published rates is used.", steps: "1. Enter a valid Origin and Destination for a route unlikely to have active rates.\n2. Fill remaining fields with valid data.\n3. Click Search.\n4. Observe the results page.", expected: "Page will contain \"No results found\".", priority: "Medium", tag: "Will Automate" },
      { id: "TC-SR-076", title: "Browser Page Refresh Cancelled Preserves Form State", pre: "User is logged in, search page open. Form has been partially filled.", steps: "1. Fill in several search form fields (e.g., Origin, Destination, Shipment Details).\n2. Refresh the browser page.\n3. A dialog with 'Changes you made may not be saved' message appears with 2 options.\n4. Click 'Cancel'.", expected: "Browser does not refresh. All fields retain their entered values.", priority: "Low", tag: "Will NOT Automate" },
    ]
  },

  // ── SELECT RATES FLOW ────────────────────────
  {
    section: "SELECT RATES FLOW",
    cases: [
      { id: "TC-014", title: "View Available Rates After Valid Search", pre: "Valid search completed (BCN-BKK, today, General Cargo, 1 box 10x10x10 CM, 100 Kg). Results page is displayed.", steps: "1. Review the list of rates on the results page.\n2. Verify rate cards/entries are visible.", expected: "One or more rate options are displayed with carrier, price, and transit details.", priority: "High", tag: "Will Automate" },
      { id: "TC-015", title: "Select a Rate from Search Results", pre: "Search results are displayed with at least one available rate.", steps: "1. Identify an available rate card.\n2. Click the Select / Book button on the rate.", expected: "User is navigated to the Review and Book page with the selected rate pre-populated.", priority: "High", tag: "Will Automate" },
      { id: "TC-016", title: "Verify Rate Details are Displayed", pre: "Search results are displayed.", steps: "1. Review each visible rate card.\n2. Check that price, carrier, and transit time are present.", expected: "Each rate card displays price, carrier name, and transit time information.", priority: "Medium", tag: "Will NOT Automate" },
    ]
  },

  // ── REVIEW AND BOOK FLOW ─────────────────────
  {
    section: "REVIEW AND BOOK FLOW",
    cases: [
      { id: "TC-017", title: "Validate Shipment Data Pre-populated on Review and Book Page", pre: "User completed: Login -> Search (BCN-BKK, today, General Cargo, 1 box 10x10x10 CM, 100 Kg) -> Selected a rate.", steps: "1. On Review & Book page, verify Origin = BCN.\n2. Verify Destination = BKK.\n3. Verify Goods Type = General Cargo.\n4. Verify shipment details (1 unit, 10x10x10 CM, 100 Kg).\n5. Verify selected rate price, carrier name, and transit time match the rate chosen on the results page.", expected: "All shipment data entered during search is accurately reflected on the Review and Book page without manual re-entry.", priority: "High", tag: "Will Automate" },
      { id: "TC-018", title: "Full E2E Booking Flow (Login -> Search -> Select Rate -> Review & Book)", pre: "Valid credentials available. Application is accessible.", steps: "1. Navigate to http://alpha.webcargonet.com/.\n2. Login with assignment@assignment.com / Password123*.\n3. Search: BCN->BKK, today, General Cargo, Calculate by Boxes, 1 unit, 10x10x10 CM, 100 Kg.\n4. Click Search.\n5. Select the first available rate.\n6. Verify all shipment data is pre-populated on Review & Book page.", expected: "User successfully navigates the full booking flow. Review and Book page is reached with all shipment data accurately populated from search.", priority: "High", tag: "Will Automate" },
      { id: "TC-019", title: "Verify Required Fields on Review and Book Page", pre: "User is on the Review and Book page after selecting a rate.", steps: "1. Attempt to proceed without filling any required booking fields.\n2. Observe system response.", expected: "Validation errors are shown for all required fields. Booking submission is prevented.", priority: "Medium", tag: "Will NOT Automate" },
      { id: "TC-020", title: "Verify Page Accessibility Without Login (Session Guard)", pre: "User is NOT logged in.", steps: "1. Attempt to navigate directly to the search or booking page URL without logging in.", expected: "User is redirected to the login page and cannot access protected pages without authentication.", priority: "Medium", tag: "Will Automate" },
      { id: "TC-029", title: "Verify Correct Rate Details Are Carried Through to Review and Book Page", pre: "Search results are displayed with multiple rates. User notes price, carrier, and transit time of chosen rate.", steps: "1. On the rates results page, note the price, carrier name, and transit time of a specific rate.\n2. Click Select on that rate.\n3. On the Review & Book page, verify the displayed price matches the noted price.\n4. Verify the carrier name matches.\n5. Verify the transit time matches.", expected: "The rate details shown on the Review and Book page exactly match the rate the user selected on the results page.", priority: "High", tag: "Will Automate" },
      { id: "TC-030", title: "Back Navigation from Review and Book Page Returns to Rates List", pre: "User is on the Review and Book page after selecting a rate.", steps: "1. Click the Back button or browser back on the Review & Book page.\n2. Observe the page navigated to.\n3. Check whether the rate results and prior selection are still visible.", expected: "User is returned to the rate results page. Previously loaded rates are still displayed and the flow is not broken.", priority: "Medium", tag: "Will NOT Automate" },
    ]
  },
];

// ─────────────────────────────────────────────
// OPTIMIZED PLAYWRIGHT TEST SUITE
// ─────────────────────────────────────────────
const optTests = [
  { id: "OPT-SR-001", name: "Full E2E Search Happy Path", covers: "TC-SR-001", type: "Smoke", param: "No", notes: "BCN→BKK, today, General Cargo, Calculate by Boxes. Validates complete search flow end-to-end." },
  { id: "OPT-SR-002", name: "Required Fields Validation – All Methods", covers: "TC-SR-002, 003, 010, 014, 018–022", type: "Smoke", param: "Yes", notes: "Parameterized per field: Origin, Destination, Date, Goods Type, Units, L, W, H, Weight. Each empty field triggers a validation error." },
  { id: "OPT-SR-003", name: "Shipment Calculator Accuracy", covers: "TC-SR-037, 054, 055, 070", type: "Smoke", param: "Yes", notes: "Parameterized per calculation method (Boxes, Total Shipment CBM/Kg, Total Shipment CFT/LB, ULD). Verifies computed values update automatically." },
  { id: "OPT-SR-004", name: "Search Returns Results – All Calc Methods", covers: "TC-SR-001, 047, 065", type: "Smoke", param: "Yes", notes: "Parameterized per method (Boxes, Total Shipment, ULD). Confirms results page reached for each." },
  { id: "OPT-SR-005", name: "Origin/Destination Missing", covers: "TC-SR-002, 003", type: "Regression", param: "Yes", notes: "Missing origin and missing destination. Both scenarios trigger validation errors preventing search submission." },
  { id: "OPT-SR-006", name: "Departure Date Boundary Validation", covers: "TC-SR-010", type: "Regression", param: "No", notes: "Empty date triggers 'To continue, please complete all the required fields' validation error." },
  { id: "OPT-SR-007", name: "Goods Type Validation", covers: "TC-SR-014", type: "Regression", param: "No", notes: "Verifies Goods Type is required. Form cannot be submitted without a selection." },
  { id: "OPT-SR-008", name: "Boxes – Empty Required Fields (Parameterized)", covers: "TC-SR-018–022", type: "Regression", param: "Yes", notes: "5 parameters: Units, Length, Width, Height, Weight. Each triggers an individual validation error." },
  { id: "OPT-SR-010", name: "Boxes – Dimension Unit Toggle (CM ↔ IN)", covers: "TC-SR-038, 039", type: "Regression", param: "Yes", notes: "Parameterized: CM→IN and IN→CM. Verifies auto-conversion in both directions." },
  { id: "OPT-SR-011", name: "Boxes – Weight Unit Toggle (Kg ↔ Lb)", covers: "TC-SR-040, 041", type: "Regression", param: "Yes", notes: "Parameterized: Kg→Lb and Lb→Kg. Verifies auto-conversion in both directions." },
  { id: "OPT-SR-012", name: "Boxes – Multi-Row Entry and Calculator Totals", covers: "TC-SR-044", type: "Regression", param: "No", notes: "Adds a second dimension row, then verifies the shipment calculator aggregates totals correctly." },
  { id: "OPT-SR-013", name: "Constraint Checkboxes – Warning Modal Flow", covers: "TC-SR-057, 059, 060", type: "Regression", param: "No", notes: "Unchecks both checkboxes, verifies modal appears. Tests both Confirm and Dismiss paths." },
  { id: "OPT-SR-014", name: "Constraint Checkboxes – Dimension Fields Toggle", covers: "TC-SR-061", type: "Regression", param: "No", notes: "Unchecks one checkbox only. Verifies additional dimension fields appear without triggering modal." },
  { id: "OPT-SR-015", name: "Total Shipment – Mode Switch and Valid Search", covers: "TC-SR-046, 047", type: "Regression", param: "No", notes: "Switches to Total Shipment mode, fills all fields, verifies search returns results." },
  { id: "OPT-SR-017", name: "Total Shipment – Dimension Unit Toggle", covers: "TC-SR-056", type: "Regression", param: "No", notes: "Confirms CM→IN auto-conversion in Total Shipment mode." },
  { id: "OPT-SR-018", name: "ULD – Valid Search", covers: "TC-SR-065", type: "Regression", param: "No", notes: "Switches to ULD mode, fills all required fields including ULD type AKH-LD3-45, verifies search returns results." },
  { id: "OPT-SR-020", name: "ULD – Shipment Summary Accuracy", covers: "TC-SR-070", type: "Regression", param: "No", notes: "Units: 1, ULD type: AKH-LD3-45, Weight: 1 KG, Volume: 3 CBM. Verifies: G.W. 1 kg, V.W. 500.0 kg (1:9), C.W. 500.0 kg." },
  { id: "OPT-SR-024", name: "Empty Results State Handled Gracefully", covers: "TC-SR-075", type: "Regression", param: "No", notes: "Searches a route with no published rates; verifies page contains 'No results found'." },
];

// ─────────────────────────────────────────────
// BUILD MAIN TABLE
// ─────────────────────────────────────────────
const tableRows = [
  new TableRow({
    tableHeader: true,
    children: [
      headerCell("TC ID"), headerCell("Title"), headerCell("Preconditions"),
      headerCell("Steps"), headerCell("Expected Result"), headerCell("Priority"), headerCell("Automation Tag"),
    ]
  })
];

let rowIndex = 0;
for (const group of testCases) {
  tableRows.push(sectionRow(group.section));
  for (const tc of group.cases) {
    tableRows.push(dataRow(tc.id, tc.title, tc.pre, tc.steps, tc.expected, tc.priority, tc.tag, rowIndex));
    rowIndex++;
  }
}

const mainTable = new Table({
  width: { size: totalWidth, type: WidthType.DXA },
  columnWidths: [WIDTHS.id, WIDTHS.title, WIDTHS.pre, WIDTHS.steps, WIDTHS.expected, WIDTHS.priority, WIDTHS.tag],
  rows: tableRows,
});

// ─────────────────────────────────────────────
// BUILD OPTIMIZED TABLE
// ─────────────────────────────────────────────
const optTableRows = [
  new TableRow({
    tableHeader: true,
    children: [
      headerCell("OPT ID"), headerCell("Test Name"), headerCell("Covers TCs"),
      headerCell("Type"), headerCell("Parameterized"), headerCell("Notes / Description"),
    ]
  })
];

optTests.forEach((t, i) => {
  optTableRows.push(optRow(t.id, t.name, t.covers, t.type, t.param, t.notes, i));
});

const optTable = new Table({
  width: { size: optTotalWidth, type: WidthType.DXA },
  columnWidths: [OPT_WIDTHS.id, OPT_WIDTHS.name, OPT_WIDTHS.covers, OPT_WIDTHS.type, OPT_WIDTHS.param, OPT_WIDTHS.notes],
  rows: optTableRows,
});

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function summaryBullet(label, value) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [
      new TextRun({ text: label + ": ", bold: true, size: 20, font: "Arial" }),
      new TextRun({ text: value, size: 20, font: "Arial" }),
    ]
  });
}

// ─────────────────────────────────────────────
// DOCUMENT
// ─────────────────────────────────────────────
const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 20 } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, font: "Arial", color: "1F4E79" },
        paragraph: { spacing: { before: 300, after: 200 }, outlineLevel: 0 }
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: "2E75B6" },
        paragraph: { spacing: { before: 240, after: 160 }, outlineLevel: 1 }
      },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840, orientation: PageOrientation.LANDSCAPE },
        margin: { top: 1080, right: 900, bottom: 1080, left: 900 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "2E75B6", space: 1 } },
          children: [
            new TextRun({ text: "Test Case Sheet  –  Cargo Booking Platform (WebCargoNet)", bold: true, size: 20, font: "Arial", color: "1F4E79" }),
            new TextRun({ text: "     |     Playwright Automation Assignment", size: 18, font: "Arial", color: "555555" }),
          ]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: "2E75B6", space: 1 } },
          alignment: AlignmentType.RIGHT,
          children: [
            new TextRun({ text: "Page ", size: 18, font: "Arial", color: "555555" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Arial", color: "555555" }),
            new TextRun({ text: " of ", size: 18, font: "Arial", color: "555555" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: "Arial", color: "555555" }),
          ]
        })]
      })
    },
    children: [
      // Title block
      new Paragraph({
        alignment: AlignmentType.CENTER, spacing: { before: 200, after: 80 },
        children: [new TextRun({ text: "Test Case Sheet", bold: true, size: 52, font: "Arial", color: "1F4E79" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER, spacing: { before: 0, after: 80 },
        children: [new TextRun({ text: "Cargo Booking Platform (WebCargoNet)", size: 30, font: "Arial", color: "2E75B6" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER, spacing: { before: 0, after: 60 },
        children: [new TextRun({ text: "Playwright Automation Assignment  |  QA Engineer Submission", size: 22, font: "Arial", color: "555555" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER, spacing: { before: 0, after: 400 },
        children: [new TextRun({ text: "Date: 2026-05-18", size: 20, font: "Arial", color: "777777" })]
      }),

      // Main TC Table
      mainTable,

      new Paragraph({ spacing: { before: 400, after: 200 }, children: [] }),

      // Automation Summary
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "Automation Summary", bold: true, size: 32, font: "Arial", color: "1F4E79" })]
      }),
      summaryBullet("Total Test Cases", "102  (Login: 17 | Search: TC-SR-001–076 = 76 | Rates: 3 | Book: 6)"),
      summaryBullet("Will Automate", "49  (Login: TC-LG-001–009, TC-LG-013–017 | Search: 29 TCs — TC-SR-001–003, 010, 014–015, 018–022, 037–041, 044, 046–047, 054–057, 059–061, 065, 070, 075 | Rates: TC-014–015 | Book: TC-017–018, TC-020, TC-029)"),
      summaryBullet("Will NOT Automate", "53  (Login: TC-LG-010–012 | Search: 47 TCs | Rates: TC-016 | Book: TC-019, TC-030)"),

      new Paragraph({ spacing: { before: 400, after: 200 }, children: [] }),

      // Optimized Playwright Test Suite
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "Optimized Playwright Test Suite", bold: true, size: 32, font: "Arial", color: "1F4E79" })]
      }),
      new Paragraph({
        spacing: { before: 80, after: 160 },
        children: [new TextRun({ text: "The Search Flow test cases above are consolidated into 18 optimized Playwright tests using parameterization to eliminate duplication while maintaining full coverage. 4 tests are tagged Smoke (run on every deployment) and 14 are tagged Regression (run on full release cycles).", size: 20, font: "Arial", color: "333333" })]
      }),

      optTable,

      new Paragraph({ spacing: { before: 400, after: 200 }, children: [] }),

      // Prioritization Rationale
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "Prioritization Rationale", bold: true, size: 32, font: "Arial", color: "1F4E79" })]
      }),
      new Paragraph({
        spacing: { before: 80, after: 80 },
        children: [
          new TextRun({ text: "High Priority: ", bold: true, size: 20, font: "Arial", color: "C0392B" }),
          new TextRun({ text: "Core E2E flow and authentication — business-critical, high impact on all users. Failures here block the entire platform.", size: 20, font: "Arial" }),
        ]
      }),
      new Paragraph({
        spacing: { before: 80, after: 80 },
        children: [
          new TextRun({ text: "Medium Priority: ", bold: true, size: 20, font: "Arial", color: "D68910" }),
          new TextRun({ text: "Input validation and alternative scenarios — important for data integrity and system reliability.", size: 20, font: "Arial" }),
        ]
      }),
      new Paragraph({
        spacing: { before: 80, after: 80 },
        children: [
          new TextRun({ text: "Low Priority: ", bold: true, size: 20, font: "Arial", color: "1F618D" }),
          new TextRun({ text: "Rare edge cases — included only where failure carries meaningful business impact. Not automated due to low ROI.", size: 20, font: "Arial" }),
        ]
      }),
      new Paragraph({
        spacing: { before: 120, after: 80 },
        children: [
          new TextRun({ text: "Automation Decision Criteria: ", bold: true, size: 20, font: "Arial" }),
          new TextRun({ text: "Cases NOT automated are either exploratory in nature, require visual or manual judgment (autocomplete UX, dropdown content), are low-frequency edge cases (negative/non-numeric inputs), test UI bugs better verified manually, or are covered implicitly by the happy-path smoke test.", size: 20, font: "Arial" }),
        ]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("TestCaseSheet.docx", buffer);
  console.log("TestCaseSheet.docx created successfully.");
});
