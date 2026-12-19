/* The classic page is the source for papers, links, examples and figure controls.
   Before it loads, each shelf link leads directly to its regular paper entry. */
(async () => {
    "use strict";
    const research = document.querySelector("#research");
    const stage = research.querySelector(".playsets");
    const all = research.querySelector("[data-show-all]");
    const toys = [...research.querySelectorAll("[data-set]")];
    const stories = document.querySelector("#pocket-stories").content;
    const source = document.createElement("template");

    try {
        const response = await fetch("index.html");
        if (!response.ok) return;
        source.innerHTML = await response.text();
    } catch {
        return; // Keep the ordinary links available offline.
    }

    const original = source.content.querySelector("#research");
    if (!original) return;
    const papers = [...original.querySelectorAll("article.paper")];
    const sets = new Map();
    for (const toy of toys) {
        const title = original.querySelector(toy.hash);
        const paper = title?.closest("article");
        if (!paper) continue;

        const key = toy.dataset.set;
        // Keep the original summary available, including the mini-batch math note.
        const story = stories.querySelector('[data-story="' + key + '"]');
        const description = paper.querySelector(".paper-description");
        if (story && description) {
            const notes = paper.querySelector(".paper-details") || document.createElement("details");
            notes.className = "paper-details lab-notes";
            const label = notes.querySelector("summary") || document.createElement("summary");
            label.textContent = "Lab notes";
            description.before(story, notes);
            notes.prepend(label, description);
        }

        const guide = document.createElement("div");
        guide.className = "play-guide";
        guide.dataset.set = key;
        const heading = document.createElement("strong");
        heading.textContent = toy.textContent.trim();
        const tip = document.createElement("span");
        tip.append(heading, document.createTextNode(toy.dataset.hint));
        guide.append(toy.firstElementChild.cloneNode(), tip);

        const link = document.createElement("a");
        link.href = "#research";
        link.textContent = "Playsets ↑";
        guide.append(link);
        paper.prepend(guide);
        toy.setAttribute("aria-controls", "paper-view");
        sets.set(key, paper);
        toy.href = "#set-" + key;
    }
    if (!sets.size) return;

    // Render the two inline expressions in the technical note without loading
    // the full math renderer for a single sentence.
    const note = sets.get("minibatch")?.querySelector(".paper-details p:not(.paper-description)");
    if (note) note.textContent = note.textContent
        .replace("\\( \\mathcal{R}: \\mathbb{R}^d \\to \\mathbb{R} \\)", "ℛ: ℝᵈ → ℝ")
        .replace("\\( \\ell_2 \\)", "ℓ₂");

    stage.append(...papers);
    const dialog = original.querySelector("#research-figure-dialog");
    if (dialog) research.append(dialog);
    research.querySelector(".return-to-shelf").hidden = false;
    all.href = "#set-all";
    document.querySelectorAll("[data-open]").forEach(link => {
        if (!sets.has(link.dataset.open)) return;
        link.href = "#set-" + link.dataset.open;
        link.addEventListener("click", () => link.closest("aside").hidePopover());
    });

    const status = research.querySelector("[role=status]");
    function select(key) {
        const showAll = key === "all";
        const active = sets.get(key) || sets.values().next().value;
        status.textContent = showAll ? "Showing all papers." : "Showing " + active.querySelector("h3").textContent;
        for (const paper of papers) {
            paper.hidden = !showAll && paper !== active;
            if (paper.hidden) paper.querySelector('[data-play-settings][aria-pressed="true"]')?.click();
        }
        for (const link of [...toys, all]) {
            if (showAll ? link === all : sets.get(link.dataset.set) === active) {
                link.setAttribute("aria-current", "true");
            } else link.removeAttribute("aria-current");
        }
    }

    function sync() {
        const hash = location.hash;
        if (hash.startsWith("#set-")) {
            select(hash.slice(5));
            // Entering a set from the house or a shared URL should reveal
            // its shelf too. Keep the row still when browsing nearby toys.
            const top = research.getBoundingClientRect().top;
            if (top > 160 || top < -80) research.scrollIntoView();
        }
    }
    select("linear-rfm");
    // Loading the papers shifts the shelf and the blog below it.
    const initialHash = location.hash;
    document.fonts.ready.then(() => {
        if (location.hash !== initialHash) return;
        if (initialHash === "#research" || initialHash === "#blog") {
            document.querySelector(initialHash).scrollIntoView({ behavior: "instant" });
        } else sync();
    });
    window.addEventListener("hashchange", sync);

    // Use the same interactive figures as the classic view, after mounting them.
    const motion = original.querySelector("[data-research-motion]");
    if (motion) {
        const lab = research.querySelector(".motion-lab");
        lab.append(motion);
        lab.hidden = false;
    }
    // Spectrum and Volterra read the shared clock as soon as their modules load.
    const growth = import("./motion-growth.js?v=motion6");
    await Promise.all([
        import("./research-figures.js?v=figure1"), import("./rfm-figure.js?v=features1"),
        import("./motion-manifold.js?v=night1"), import("./motion-decisions.js?v=night1"),
        growth.then(() => import("./motion-spectrum.js?v=night1")),
        growth.then(() => import("./motion-volterra.js?v=night1"))
    ]);
    if (motion) await import("./research-motion.js?v=night1");
})();
