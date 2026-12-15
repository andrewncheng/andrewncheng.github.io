/* Mark the current section as its heading reaches the sticky header. */
(() => {
    const about = document.getElementById("aboutme");
    const aboutLink = document.querySelector('.site-nav a[href="#aboutme"]');
    const researchLink = document.querySelector('.site-nav a[href="#research"]');
    if (!about || !aboutLink || !researchLink || !("IntersectionObserver" in window)) return;

    const switchView = document.querySelector(".pocket-link");
    const destination = switchView?.getAttribute("href");

    // Switch just before the browser settles at the section's scroll padding.
    const observer = new IntersectionObserver(([entry]) => {
        if (switchView) switchView.href = destination + (entry.isIntersecting ? "" : "#research");
        const current = entry.isIntersecting ? aboutLink : researchLink;
        const other = entry.isIntersecting ? researchLink : aboutLink;
        other.removeAttribute("aria-current");
        current.setAttribute("aria-current", "location");
    }, { rootMargin: "-112px 0px 0px" });
    observer.observe(about);
})();
