/* Keep the active section when switching between the two views. */
(() => {
    const about = document.getElementById("aboutme");
    const blog = document.getElementById("blog");
    const aboutLink = document.querySelector('.site-nav a[href="#aboutme"]');
    const researchLink = document.querySelector('.site-nav a[href="#research"]');
    const blogLink = document.querySelector('.site-nav a[href="#blog"]');
    if (!about || !blog || !aboutLink || !researchLink || !blogLink || !("IntersectionObserver" in window)) return;

    const switchView = document.querySelector(".pocket-link");
    const destination = switchView?.getAttribute("href");

    // The short final section can't scroll all the way up to the sticky header.
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
        }
        const current = visible.has(about) ? aboutLink : visible.has(blog) ? blogLink : researchLink;
        if (switchView) switchView.href = destination + (current === aboutLink ? "" : current.hash);
        for (const link of [aboutLink, researchLink, blogLink]) link.removeAttribute("aria-current");
        current.setAttribute("aria-current", "location");
    }, { rootMargin: "-112px 0px -96px" });
    observer.observe(about);
    observer.observe(blog);
})();
