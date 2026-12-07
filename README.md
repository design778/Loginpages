# Infiniti Rewardz: admin and client login demo

This is a working design demo of the admin login and dashboard, and the client login with its rewards catalogue, for team review and approval. It runs in the browser with sample data and is not connected to a server.

## Admin demo login

Keep all the files in one folder and open `index.html` in a browser. There is nothing to install.

| Login method | Enter |
|---|---|
| Email | `demo@example.com` |
| Password | `Demo@123` |
| Mobile number | `9876543210` (any number with 10 to 15 digits works) |
| 6-digit code | `123456` |

You can also click **Use demo account** on the login page to fill in the email and password, then click **Log In**.

To log out, open the **Master** menu at the top right of the dashboard and choose **Log out**.

## Client demo login

There are two client login designs. **Please choose one.** Open either file and use the switch at the top of the page to change between them:

| Design | File | What it looks like |
|---|---|---|
| 1. Infinity ribbon | `client.html` | Rewards move along a gold ribbon around the login, with the full catalogue below |
| 2. Product showcase | `client-showcase.html` | One reward at a time in sharp focus, with the others blurred, beside a simple login |

**Client login** on the admin login page opens design 1. Both designs use the same demo login. After login, design 2 opens the rewards catalogue in `client.html`, so keep that file even if design 2 is chosen.

| Field | Enter |
|---|---|
| Email | `client@example.com` |
| Password | `Client@123` |

The demo client has 12,500 points. Anyone can browse the rewards, but redeeming needs a login. Redeemed rewards reset when the page is reloaded.

## What to review

**Client login, design 2 (`client-showcase.html`)**
- Rewards coming into focus one after another, with the backdrop colour changing to suit each one
- Rewards change automatically. Swiping, or clicking a blurred reward, also brings it forward
- Login, Forgot Password and the welcome screen with the points balance

**Client page, design 1 (`client.html`)**
- **Colour theme, please choose one:** black and gold (recommended, matches the admin pages), royal navy, burgundy or emerald. Use the circles at the bottom of the first screen.
- Rewards moving along the gold infinity ribbon, which can be dragged to spin it
- Catalogue of 14 rewards with category filters, sorting and saved rewards (the heart button)
- Quick view, opened by clicking a picture
- Redeeming a reward, undoing it, and the message when there are not enough points
- Layout on a computer, tablet and phone

**Admin day and night themes**
- The **Night mode** / **Day mode** button at the top right of the login page, and the moon or sun button at the top of the dashboard
- The choice is remembered and used on both pages. Day is the starting theme. The client pages are not affected.

**Login page**
- Logo, gold background and glass-effect form
- Email login, including the error messages for empty or wrong details
- Login with a mobile number and code
- Forgot Password screen
- Layout on a computer, tablet and phone

**Dashboard**
- Sidebar menu, including the collapsed view and the slide-in menu on phones
- Totals for products, vendors, orders and users
- Order Status and Top Stores, with their filters
- Average Revenue chart, with its table view and CSV download

## What is not real yet

- **Login:** the demo details are checked in the browser and are visible in the code. They do not protect anything.
- **Messages:** no text messages or password reset emails are sent.
- **Numbers:** the totals, all-time order status and store figures match the current dashboard screenshot. The other filter periods use sample or repeated figures. The revenue chart is estimated from the screenshot.
- **Rewards:** the products, pictures and point prices on the client page are samples.
- **Menu pages:** only Dashboard is built. The other menu items open a placeholder page, and the submenu names are suggestions.
- **Logo:** it was redrawn from a screenshot. Please compare it with the official logo, or supply the original SVG to replace `assets/logo.svg`, `assets/logo-night.svg` (the same logo with light lettering), `assets/emblem.svg` and `assets/emblem-flow.svg`. The flowing light is built into `logo.svg` and `emblem-flow.svg`, so it would need to be added to the new files.

## Needed before launch

1. Choose the client login design, then delete the `switch` nav from `client.html` and `client-showcase.html` (and set `--bar` to `0px` in `client-showcase.html`). If it is design 2, point the **Client login** link in `index.html` to `client-showcase.html`, and apply steps 3 to 6 below to that file too.
2. Choose the client page theme. Set its name in `data-theme` and in the small theme script at the top of `client.html`, then delete the `themes` fieldset.
3. Connect login, mobile codes and password reset to the server (`api` in `script.js` and `client.js`).
4. Remove the demo details from `script.js` and `client.js`, the demo buttons from `index.html` and `client.html`, and the login tables in this file.
5. Have the server check the login on every request, in place of the demo sessions in `session.js` and `client.js`. Points and redemptions must also be checked on the server.
6. Load real figures into the dashboard (`data` in `dashboard.js`) and real rewards into the client page (`products` in `client.js`).
7. Build the remaining menu pages.
