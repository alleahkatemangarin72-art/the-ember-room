THE EMBER ROOM — IT 111 FINAL PROJECT

PROJECT PAGES
- index.html: Home
- about.html: About
- menu.html: Menu
- reservations.html: Reservations
- gallery.html: Gallery
- events.html: Events
- contact.html: Contact
- reviews.html: Guest Reviews

SHARED FILES
- style.css: External stylesheet used by all eight webpages.
- script.js: JavaScript for interactive features.
- images/: Folder for locally stored image files if needed.

RUNNING THE WEBSITE LOCALLY
1. Open this folder in Visual Studio Code.
2. Open the VS Code terminal (Terminal > New Terminal).
3. Run: python -m http.server 8000
4. Open http://localhost:8000 in your browser.
5. Stop the local server with Ctrl+C in the terminal.

A local development server serves the static HTML, CSS, JavaScript, and image files over HTTP. The project is still a static website, which is suitable for GitHub Pages as described in the IT 111 guidelines.

IMPORTANT FUNCTIONALITY NOTES
- Reservations and guest reviews are stored in the visitor's own browser using localStorage. They are not sent to a shared database and are not visible on other devices. The confirmation message explains how to contact the restaurant team directly.
- The contact form opens the visitor's email application; it does not send an email automatically.
- A real shared booking system would require a backend service and database. GitHub Pages alone does not provide that backend. A backend is not required by the supplied IT 111 project guidelines.
- Confirm that the business information, menu, prices, operating hours, images, and contact details are authorized and accurate before publishing.
- Replace or supplement remote images with properly attributed images in the images folder when required.
- Disclose AI assistance in the project submission as required by the guidelines, and make sure every group member understands the code.
