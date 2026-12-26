// Paste your Google Apps Script web app URL between the quotes (it ends with /exec).
// Leave it empty to use the Node server (server.js) instead.
window.HOOK_API='https://script.google.com/macros/s/AKfycbza7-AayzDekdajjXwbPD7V0NafWuBzyuoVsC5OZmapR2z5SoTePyGxxJv8R7fCuvXvpQ/exec';
// Optional: your Google OAuth "Web application" Client ID, to show the "Continue with Google" button.
window.HOOK_GOOGLE_ID='';
// The book service that turns a story order into a PDF (python3 gen.py on your own machine).
// It is left off on the live site on purpose: a visitor's browser cannot reach your machine.
// To try the live preview while you work on your own computer, uncomment the line below.
// window.HOOK_BOOK_API='http://127.0.0.1:5001';
window.HOOK_BOOK_API='';

// The winter layer (snow, the frozen blocks in the sea). 1 = the Christmas build, 0 = the normal one.
window.HOOK_XMAS=1;
