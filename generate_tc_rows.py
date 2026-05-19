#!/usr/bin/env python3
"""
Replaces TC-014, TC-015, TC-016 rows in the SELECT RATES FLOW section
of document.xml with the 48 new TC-DR-* rows.
"""

import re

BORDERS = """\
            <w:tcBorders>
              <w:top w:val="single" w:color="AAAAAA" w:sz="1"/>
              <w:left w:val="single" w:color="AAAAAA" w:sz="1"/>
              <w:bottom w:val="single" w:color="AAAAAA" w:sz="1"/>
              <w:right w:val="single" w:color="AAAAAA" w:sz="1"/>
            </w:tcBorders>"""

def cell_pr(jc="left", vAlign="top"):
    return f"""\
          <w:tcPr>
{BORDERS}
            <w:shd w:fill="FFFFFF" w:val="clear"/>
            <w:tcMar>
              <w:top w:type="dxa" w:w="80"/>
              <w:left w:type="dxa" w:w="120"/>
              <w:bottom w:type="dxa" w:w="80"/>
              <w:right w:type="dxa" w:w="120"/>
            </w:tcMar>
            <w:vAlign w:val="{vAlign}"/>
          </w:tcPr>"""

def rpr_normal(bold=False, color="000000", size=16):
    b = "            <w:b/>\n            <w:bCs/>" if bold else "            <w:b w:val=\"false\"/>\n            <w:bCs w:val=\"false\"/>"
    return f"""\
              <w:rPr>
                <w:rFonts w:ascii="Arial" w:cs="Arial" w:eastAsia="Arial" w:hAnsi="Arial"/>
{b}
                <w:color w:val="{color}"/>
                <w:sz w:val="{size}"/>
                <w:szCs w:val="{size}"/>
              </w:rPr>"""

def priority_cell_pr(bg="FFFFFF"):
    return f"""\
          <w:tcPr>
{BORDERS}
            <w:shd w:fill="{bg}" w:val="clear"/>
            <w:tcMar>
              <w:top w:type="dxa" w:w="80"/>
              <w:left w:type="dxa" w:w="120"/>
              <w:bottom w:type="dxa" w:w="80"/>
              <w:right w:type="dxa" w:w="120"/>
            </w:tcMar>
            <w:vAlign w:val="center"/>
          </w:tcPr>"""

def tag_cell_pr(bg):
    return f"""\
          <w:tcPr>
{BORDERS}
            <w:shd w:fill="{bg}" w:val="clear"/>
            <w:tcMar>
              <w:top w:type="dxa" w:w="80"/>
              <w:left w:type="dxa" w:w="120"/>
              <w:bottom w:type="dxa" w:w="80"/>
              <w:right w:type="dxa" w:w="120"/>
            </w:tcMar>
            <w:vAlign w:val="center"/>
          </w:tcPr>"""

def simple_cell(text, jc="left", bold=False, color="000000", size=16):
    rpr = rpr_normal(bold=bold, color=color, size=size)
    escaped = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    preserve = ' xml:space="preserve"' if text != text.strip() or '  ' in text else ''
    return f"""\
        <w:tc>
{cell_pr(jc=jc)}
          <w:p>
            <w:pPr>
              <w:jc w:val="{jc}"/>
            </w:pPr>
            <w:r>
{rpr}
              <w:t{preserve}>{escaped}</w:t>
            </w:r>
          </w:p>
        </w:tc>"""

def multiline_cell(lines, jc="left", bold=False, color="000000", size=16):
    """Cell with multiple paragraphs (one per line)."""
    rpr = rpr_normal(bold=bold, color=color, size=size)
    paras = []
    for line in lines:
        escaped = line.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        preserve = ' xml:space="preserve"' if escaped != escaped.strip() else ''
        paras.append(f"""\
          <w:p>
            <w:pPr>
              <w:jc w:val="{jc}"/>
            </w:pPr>
            <w:r>
{rpr}
              <w:t{preserve}>{escaped}</w:t>
            </w:r>
          </w:p>""")
    paras_xml = "\n".join(paras)
    return f"""\
        <w:tc>
{cell_pr(jc=jc)}
{paras_xml}
        </w:tc>"""

PRIORITY_COLORS = {
    "High":   ("C0392B", "FFFFFF"),
    "Medium": ("D68910", "FFFFFF"),
    "Low":    ("1F618D", "FFFFFF"),
}

def priority_cell(priority):
    color, _ = PRIORITY_COLORS[priority]
    rpr = f"""\
              <w:rPr>
                <w:rFonts w:ascii="Arial" w:cs="Arial" w:eastAsia="Arial" w:hAnsi="Arial"/>
                <w:b/>
                <w:bCs/>
                <w:color w:val="{color}"/>
                <w:sz w:val="16"/>
                <w:szCs w:val="16"/>
              </w:rPr>"""
    return f"""\
        <w:tc>
{priority_cell_pr()}
          <w:p>
            <w:pPr>
              <w:jc w:val="center"/>
            </w:pPr>
            <w:r>
{rpr}
              <w:t>{priority}</w:t>
            </w:r>
          </w:p>
        </w:tc>"""

TAG_STYLES = {
    "Will Automate":     ("D4EDDA", "1A5C2A"),
    "Will NOT Automate": ("FDEBD0", "7B2D00"),
}

def tag_cell(tag):
    bg, color = TAG_STYLES[tag]
    rpr = f"""\
              <w:rPr>
                <w:rFonts w:ascii="Arial" w:cs="Arial" w:eastAsia="Arial" w:hAnsi="Arial"/>
                <w:b/>
                <w:bCs/>
                <w:color w:val="{color}"/>
                <w:sz w:val="15"/>
                <w:szCs w:val="15"/>
              </w:rPr>"""
    return f"""\
        <w:tc>
{tag_cell_pr(bg)}
          <w:p>
            <w:pPr>
              <w:jc w:val="center"/>
            </w:pPr>
            <w:r>
{rpr}
              <w:t>{tag}</w:t>
            </w:r>
          </w:p>
        </w:tc>"""

def make_row(tc_id, title, preconditions, steps, expected, priority, automation):
    id_cell = simple_cell(tc_id, jc="center", bold=True)
    title_cell = simple_cell(title)
    pre_cell = multiline_cell(preconditions) if isinstance(preconditions, list) else simple_cell(preconditions)
    steps_cell = multiline_cell(steps) if isinstance(steps, list) else simple_cell(steps)
    exp_cell = multiline_cell(expected) if isinstance(expected, list) else simple_cell(expected)
    pri_cell = priority_cell(priority)
    tag = tag_cell(automation)
    return f"""      <w:tr>
{id_cell}
{title_cell}
{pre_cell}
{steps_cell}
{exp_cell}
{pri_cell}
{tag}
      </w:tr>"""


# ─── TC DATA ──────────────────────────────────────────────────────────────────

TCS = [
  {
    "id": "TC-DR-001",
    "title": "Dynamic Results Page Loads After Valid Search",
    "pre": ["User is logged in", "Valid search performed from the Search page (origin, destination, date, goods type, dimensions, weight)"],
    "steps": ["Complete a valid search on the Search page", "Click the Search button", "Wait for navigation"],
    "expected": ["The Dynamic Results page loads", "The URL contains '#ebookings/dynamic-results'", "Rate results are visible on the page"],
    "priority": "High",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-002",
    "title": "At Least One Rate Card is Displayed",
    "pre": ["User is logged in", "Valid search performed (BCN to BKK)"],
    "steps": ["Perform a valid search", "Observe the results page"],
    "expected": ["At least one rate card is displayed in the results list", "Each card shows airline name, price, and transit time"],
    "priority": "High",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-003",
    "title": "Search Summary Displayed on Results Page",
    "pre": ["User is logged in", "Valid search performed"],
    "steps": ["Perform a valid search", "Observe the top section of the results page"],
    "expected": ["A search summary banner/section is visible", "It displays origin, destination, and departure date", "Shipment details (weight, dimensions or chargeable weight) are shown"],
    "priority": "Medium",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-004",
    "title": "Edit Search from Results Page",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Locate the search summary section", "Click the Edit Search button or pencil icon", "Modify the origin to a different airport code", "Click Search"],
    "expected": ["The search form becomes editable", "After resubmitting, the results page reloads with updated results reflecting the new search parameters"],
    "priority": "High",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-005",
    "title": "Add Search to Saved Searches",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Locate the Save Search icon (bookmark/star) in the search summary area", "Click the Save Search icon"],
    "expected": ["An 'Add to your Saved Searches' popup/modal appears", "The popup allows the user to name and save the search"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-006",
    "title": "Full List View Displays Rate Cards",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Ensure Full List view is selected (default)", "Observe the results layout"],
    "expected": ["Rate cards are displayed in a vertical list", "Each card shows airline, price, transit time, and an expandable section"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-007",
    "title": "Matrix View Displays Results in Grid Format",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Click the Matrix view toggle button", "Observe the layout change"],
    "expected": ["Results switch to a grid/matrix layout", "Airlines appear as columns and dates as rows (or vice versa)", "Prices are displayed in cells"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-008",
    "title": "Switch from Matrix View Back to Full List View",
    "pre": ["User is logged in", "Matrix view is currently active"],
    "steps": ["Click the Full List view toggle button"],
    "expected": ["Results switch back to the vertical list layout", "Rate cards are displayed as before"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-009",
    "title": "Sort Results by Cheapest Price",
    "pre": ["User is logged in", "Dynamic Results page is open with multiple results"],
    "steps": ["Click the $ (cheapest) sort icon", "Observe the order of rate cards"],
    "expected": ["Results are re-ordered with lowest price first", "Sort icon is visually highlighted as active"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-010",
    "title": "Sort Results by Best Combination (Trophy Icon)",
    "pre": ["User is logged in", "Dynamic Results page is open with multiple results"],
    "steps": ["Click the trophy (best) sort icon", "Observe the order of rate cards"],
    "expected": ["Results are re-ordered by best overall value combination", "Trophy icon is visually highlighted as active"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-011",
    "title": "Sort Results by Fastest Transit Time",
    "pre": ["User is logged in", "Dynamic Results page is open with multiple results"],
    "steps": ["Click the clock (fastest) sort icon", "Observe the order of rate cards"],
    "expected": ["Results are re-ordered with shortest transit time first", "Clock icon is visually highlighted as active"],
    "priority": "Medium",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-012",
    "title": "Sort Results by Most Eco-Friendly (Leaf Icon)",
    "pre": ["User is logged in", "Dynamic Results page is open with multiple results"],
    "steps": ["Click the leaf (eco) sort icon", "Observe the order of rate cards"],
    "expected": ["Results are re-ordered by lowest CO2 emissions", "Leaf icon is visually highlighted as active"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-013",
    "title": "Navigate to Next Available Date",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Click the right arrow (next date) button in the date navigation area", "Observe the results"],
    "expected": ["Results reload for the next available departure date", "The displayed date updates to the new date"],
    "priority": "High",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-014",
    "title": "Navigate to Previous Available Date",
    "pre": ["User is logged in", "Dynamic Results page is open with a future date selected"],
    "steps": ["Click the left arrow (previous date) button in the date navigation area", "Observe the results"],
    "expected": ["Results reload for the previous available departure date", "The displayed date updates accordingly"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-015",
    "title": "Previous Date Arrow Disabled for Today's Date",
    "pre": ["User is logged in", "Dynamic Results page is open with today's date selected"],
    "steps": ["Observe the left arrow (previous date) button"],
    "expected": ["The previous date arrow is disabled or not clickable when the earliest available date is selected"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-016",
    "title": "Change Currency of Displayed Rates",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Locate the currency selector on the results page", "Change the currency from the default to another (e.g., USD to EUR)", "Observe the rate card prices"],
    "expected": ["Rate prices update to reflect the selected currency", "Currency symbol changes accordingly on all rate cards"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-017",
    "title": "Open View Preferences Panel",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Click the View Preferences button/icon", "Observe the panel that appears"],
    "expected": ["A preferences panel opens", "It contains options to customize the results display (e.g., show/hide columns, toggle surcharges)"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-018",
    "title": "Toggle Surcharges Visibility in View Preferences",
    "pre": ["User is logged in", "View Preferences panel is open"],
    "steps": ["Toggle the surcharges on/off option within View Preferences", "Close the panel and observe rate cards"],
    "expected": ["Surcharge details are shown or hidden on rate cards based on the toggle state"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-019",
    "title": "Expand Rate Card to View Surcharges and Details",
    "pre": ["User is logged in", "Dynamic Results page is open with at least one rate card"],
    "steps": ["Click on a rate card or its expand arrow to view full details", "Observe the expanded content"],
    "expected": ["The rate card expands to show surcharge breakdown", "Details include fuel surcharge, security charge, and other fees", "Total price is consistent with the collapsed view"],
    "priority": "High",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-020",
    "title": "Open Filters Panel",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Click the Filters button on the results page", "Observe the filter panel"],
    "expected": ["A filter panel opens with filter options (e.g., airline, transit time, price range, stops)"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-021",
    "title": "Filter Results by Airline",
    "pre": ["User is logged in", "Dynamic Results page is open", "Multiple airlines are available in results"],
    "steps": ["Open the Filters panel", "Select a specific airline filter", "Apply the filter"],
    "expected": ["Only rate cards from the selected airline are displayed", "Other airlines' cards are hidden or removed"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-022",
    "title": "Filter Results by Number of Stops",
    "pre": ["User is logged in", "Dynamic Results page is open", "Results include both direct and connecting flights"],
    "steps": ["Open Filters panel", "Select 'Direct only' or a specific number of stops", "Apply filter"],
    "expected": ["Only results matching the stop count filter are shown"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-023",
    "title": "Filter Results by Transit Time Range",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Open Filters panel", "Set a transit time range (e.g., max 3 days)", "Apply filter"],
    "expected": ["Only results within the specified transit time range are displayed"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-024",
    "title": "Clear All Filters",
    "pre": ["User is logged in", "Filters are applied on the Dynamic Results page"],
    "steps": ["Click the 'Clear All' or 'Reset Filters' button", "Observe the results"],
    "expected": ["All filters are removed", "Full unfiltered results are restored"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-025",
    "title": "Filter Results by Price Range",
    "pre": ["User is logged in", "Dynamic Results page is open with multiple results at various prices"],
    "steps": ["Open Filters panel", "Set a max price limit using the price slider or input", "Apply filter"],
    "expected": ["Only results within the specified price range are displayed", "Results exceeding the max price are hidden"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-027",
    "title": "No Results Message When No Rates Available",
    "pre": ["User is logged in"],
    "steps": ["Perform a search for a route/date combination with no available rates", "Observe the results page"],
    "expected": ["A 'No results found' or similar message is displayed", "The page does not show empty rate card placeholders"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-029",
    "title": "Loading Indicator Shown While Results Are Fetching",
    "pre": ["User is logged in"],
    "steps": ["Perform a valid search", "Observe the page immediately after clicking Search"],
    "expected": ["A loading spinner or skeleton screen is displayed while results are being fetched", "Loading state disappears once results are loaded"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-030",
    "title": "Request Rate Button for Routes Without Instant Rates",
    "pre": ["User is logged in", "Dynamic Results page is open for a route where no instant rates are available"],
    "steps": ["Observe the results page when no instant rates exist"],
    "expected": ["A 'Request a Rate' button or similar CTA is displayed", "Clicking it opens a rate request form/popup with a confirmation message such as 'Your rate request has been sent'"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-031",
    "title": "Rate Card Displays Airline Name",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Observe rate cards in the results list"],
    "expected": ["Each rate card clearly displays the airline or carrier name"],
    "priority": "High",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-032",
    "title": "Rate Card Displays Total Price",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Observe rate cards in the results list"],
    "expected": ["Each rate card displays a total price", "Price is shown in the selected currency"],
    "priority": "High",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-033",
    "title": "Rate Card Displays Transit Time",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Observe rate cards in the results list"],
    "expected": ["Each rate card displays estimated transit time (e.g., '2 days', '3-5 days')"],
    "priority": "High",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-034",
    "title": "Rate Card Displays Flight Route (via Cities)",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Observe rate cards in the results list"],
    "expected": ["Each rate card shows origin and destination airports", "Connecting airports (if any) are shown"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-035",
    "title": "Rate Card Displays Number of Stops",
    "pre": ["User is logged in", "Dynamic Results page is open with results including connecting flights"],
    "steps": ["Observe rate cards for routes with stops"],
    "expected": ["The number of stops is displayed on each applicable rate card (e.g., '1 stop', 'Direct')"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-036",
    "title": "Rate Validity Dates Shown on Rate Card",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Expand a rate card or observe the card content"],
    "expected": ["Rate validity start and end dates are visible on the card or in its expanded details"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-037",
    "title": "Chargeable Weight Displayed on Rate Card",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Observe the rate cards"],
    "expected": ["Each rate card shows chargeable weight (volumetric or actual, whichever is greater)"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-038",
    "title": "CO2 Emissions Displayed on Rate Card",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Observe rate cards in the results list"],
    "expected": ["CO2 emission estimate is displayed on each rate card (e.g., in kg CO2)"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-039",
    "title": "Hover Over Rate Card Shows Additional Info Tooltip",
    "pre": ["User is logged in", "Dynamic Results page is open with results"],
    "steps": ["Hover the mouse over a specific element of a rate card (e.g., price, transit time)"],
    "expected": ["A tooltip appears with additional information about that field"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-040",
    "title": "Special Rate Badge Visible on Promoted Rates",
    "pre": ["User is logged in", "Dynamic Results page is open with results that include promoted/special rates"],
    "steps": ["Observe rate cards"],
    "expected": ["Rate cards with special promotions display a badge or label (e.g., 'Special Rate', 'Best Price')"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-041",
    "title": "Select a Rate and Navigate to Review and Book Page",
    "pre": ["User is logged in", "Dynamic Results page is open with at least one rate card"],
    "steps": ["Click the 'Select' or 'Book' button on the first available rate card"],
    "expected": ["The page navigates to the Review and Book page", "The URL changes to contain 'review-and-book'", "The selected rate details are pre-populated on the review page"],
    "priority": "High",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-042",
    "title": "Selected Rate Details Match Rate Card on Results Page",
    "pre": ["User is logged in", "User has selected a specific rate from the results page"],
    "steps": ["Note the airline, price, and transit time of the rate being selected", "Click Select on that rate", "On the Review and Book page, compare the displayed details"],
    "expected": ["The airline, price, and transit time on the Review and Book page match the selected rate card"],
    "priority": "High",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-043",
    "title": "Back Navigation Returns to Results Page",
    "pre": ["User is on the Review and Book page after selecting a rate"],
    "steps": ["Click the browser Back button or a 'Back to Results' link if present"],
    "expected": ["User is returned to the Dynamic Results page", "Previous search results are still displayed"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-044",
    "title": "Results Page Pagination or Infinite Scroll Loads More Rates",
    "pre": ["User is logged in", "Dynamic Results page is open with more rates than visible in the initial view"],
    "steps": ["Scroll to the bottom of the results list or click a 'Load More' button", "Observe whether additional rate cards appear"],
    "expected": ["Additional rate cards load either via infinite scroll or pagination", "No duplicate cards appear"],
    "priority": "Medium",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-045",
    "title": "Matrix View Cell Click Navigates to Full Rate Detail",
    "pre": ["User is logged in", "Matrix view is active on Dynamic Results page"],
    "steps": ["Click on a price cell in the matrix grid"],
    "expected": ["The corresponding rate detail or rate card is highlighted, expanded, or the user is taken to the booking page for that rate"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-046",
    "title": "Select First Rate Card and Confirm Booking Page",
    "pre": ["User is logged in", "Dynamic Results page is open with at least one rate"],
    "steps": ["Click the Select/Book button on the first rate card", "Wait for navigation to complete"],
    "expected": ["The page navigates to the Review and Book page", "URL contains 'review-and-book'"],
    "priority": "High",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-047",
    "title": "Select Second Rate Card and Confirm Booking Page",
    "pre": ["User is logged in", "Dynamic Results page is open with at least two rates"],
    "steps": ["Click the Select/Book button on the second rate card", "Wait for navigation to complete"],
    "expected": ["The page navigates to the Review and Book page", "URL contains 'review-and-book'"],
    "priority": "Medium",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-048",
    "title": "Results Page URL Contains Expected Fragment After Search",
    "pre": ["User is logged in", "Valid search has been performed"],
    "steps": ["Perform a valid search", "Observe the URL of the results page"],
    "expected": ["The URL contains '#ebookings/dynamic-results'"],
    "priority": "High",
    "tag": "Will Automate",
  },
  {
    "id": "TC-DR-049",
    "title": "Page Title or Header Indicates Dynamic Results",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Observe the page header or browser tab title"],
    "expected": ["The page displays a recognizable header or title confirming it is the search results page"],
    "priority": "Low",
    "tag": "Will NOT Automate",
  },
  {
    "id": "TC-DR-050",
    "title": "Results Refresh After Re-Submitting Edited Search",
    "pre": ["User is logged in", "Dynamic Results page is open"],
    "steps": ["Click Edit Search", "Change the destination to a different airport", "Click Search again"],
    "expected": ["The Dynamic Results page reloads", "New results are displayed matching the updated search parameters", "Old results are replaced"],
    "priority": "High",
    "tag": "Will Automate",
  },
]


def build_all_rows():
    rows = []
    for tc in TCS:
        pre = tc["pre"] if isinstance(tc["pre"], list) else [tc["pre"]]
        steps = tc["steps"] if isinstance(tc["steps"], list) else [tc["steps"]]
        expected = tc["expected"] if isinstance(tc["expected"], list) else [tc["expected"]]
        rows.append(make_row(
            tc_id=tc["id"],
            title=tc["title"],
            preconditions=pre,
            steps=steps,
            expected=expected,
            priority=tc["priority"],
            automation=tc["tag"],
        ))
    return "\n".join(rows)


if __name__ == "__main__":
    doc_path = r"C:\Users\fts\QA-FreightosTask\unpacked_edit\word\document.xml"
    with open(doc_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Find TC-014 row start
    tc014_pos = content.index("TC-014")
    tr_start = content.rindex("<w:tr>", 0, tc014_pos)

    # Find TC-016 row end
    tc016_pos = content.index("TC-016")
    tr_end = content.index("</w:tr>", tc016_pos) + len("</w:tr>")

    print(f"Replacing characters {tr_start} to {tr_end}")
    print(f"Old block length: {tr_end - tr_start}")

    new_rows = build_all_rows()
    new_content = content[:tr_start] + new_rows + "\n" + content[tr_end:]

    with open(doc_path, "w", encoding="utf-8") as f:
        f.write(new_content)

    print(f"Done. New document.xml written ({len(new_content)} chars).")
    print(f"TC rows inserted: {len(TCS)}")
