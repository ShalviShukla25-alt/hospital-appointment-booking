# CarePoint Hospital — Appointment Booking Landing Page

A responsive hospital appointment booking landing page built with semantic HTML5, CSS Flexbox/Grid, and vanilla JavaScript.

## Features
- Semantic page structure: `header`, `nav`, `main`, `section`, `article`, `form`, and `footer`.
- Responsive navigation menu for mobile screens.
- CSS Grid for the hero, service cards, booking section, and form layout.
- Flexbox for navigation, action rows, information strips, and footer.
- Clear typography hierarchy using Manrope and DM Sans.
- Accessible labels, skip link, descriptive image text, keyboard focus styles, and live form status.
- Appointment form validation for required fields, 10-digit phone numbers, and dates that cannot be in the past.
- Reduced-motion preference support.

## Run locally
No build tools are required.

1. Download or clone this repository.
2. Open `index.html` in a browser.
3. For a local development server, run `python -m http.server 5500` in this folder and visit `http://localhost:5500`.

## Manual test checklist
- [ ] Desktop navigation links scroll to the correct sections.
- [ ] Mobile menu opens, closes, and updates `aria-expanded`.
- [ ] Form rejects empty required fields.
- [ ] Form rejects an invalid phone number.
- [ ] Past dates cannot be selected.
- [ ] A valid submission displays a confirmation message.
- [ ] Layout works at mobile, tablet, and desktop widths.
- [ ] Keyboard users can reach links and form controls.

## Design notes
- Primary palette: deep navy, teal, off-white, and soft mint.
- Layout uses a 2-column hero and booking section on wide screens, then stacks on narrow screens.
- Service cards use CSS Grid; navigation and grouped content use Flexbox.
- The external hero photograph and Google Fonts require an internet connection. Replace the image URL with a locally stored image if offline use is required.

## Time tracking
Record your actual time while completing and testing the task. Do not submit estimated numbers as measured results.

| Activity | Actual time |
|---|---:|
| Planning and semantic HTML | ___ minutes |
| CSS layout and responsive styling | ___ minutes |
| JavaScript form validation | ___ minutes |
| Testing and README | ___ minutes |
| **Total** | **___ minutes** |

## Scope
This is a front-end learning demo. The form does not send data to a hospital, store patient records, or create a real appointment. A production version needs a secure backend, privacy notice, server-side validation, and an appointment confirmation workflow.
