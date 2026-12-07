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

Open `client.html`, or click **Client login** on the admin login page.

| Field | Enter |
|---|---|
| Email | `client@example.com` |
| Password | `Client@123` |

The demo client has 12,500 points. Anyone can browse the rewards, but redeeming needs a login. Redeemed rewards reset when the page is reloaded.

## What to review

**Client page**
- Rewards moving along the infinity path behind the login form
- Catalogue of 14 rewards with category filters
- Redeeming a reward, undoing it, and the message when there are not enough points
- Layout on a computer, tablet and phone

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
- **Logo:** it was redrawn from a screenshot. Please compare it with the official logo, or supply the original SVG to replace `assets/logo.svg` and `assets/emblem.svg`.

## Needed before launch

1. Connect login, mobile codes and password reset to the server (`api` in `script.js` and `client.js`).
2. Remove the demo details from `script.js` and `client.js`, the demo buttons from `index.html` and `client.html`, and the login tables in this file.
3. Have the server check the login on every request, in place of the demo sessions in `session.js` and `client.js`. Points and redemptions must also be checked on the server.
4. Load real figures into the dashboard (`data` in `dashboard.js`) and real rewards into the client page (`products` in `client.js`).
5. Build the remaining menu pages.
