(() => {
  const create = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };

  const safeUrl = (value, image = false) => {
    if (typeof value !== "string" || !value.trim() || value.startsWith("//")) return "";
    try {
      const url = new URL(image && !/^[a-z][a-z\d+.-]*:/i.test(value) ? `/${value}` : value, window.location.href);
      const allowed = image ? ["http:", "https:"] : ["http:", "https:", "mailto:", "tel:"];
      return allowed.includes(url.protocol) ? value : "";
    } catch {
      return "";
    }
  };

  const setLink = (element, value, label) => {
    const url = safeUrl(value);
    if (!url) {
      element.hidden = true;
      element.style.display = "none";
      return;
    }
    element.style.display = "";
    element.href = url;
    element.hidden = false;
    if (label) element.setAttribute("aria-label", label);
    if (/^https?:/i.test(url)) {
      element.target = "_blank";
      element.rel = "noopener noreferrer";
    }
  };

  const icon = (className) => {
    const element = create("i");
    const validClasses = typeof className === "string"
      ? className.split(/\s+/).filter(name => /^[a-zA-Z0-9-]+$/.test(name))
      : [];
    element.classList.add(...validClasses);
    element.setAttribute("aria-hidden", "true");
    return element;
  };

  function projectCard(project) {
    const card = create("article", "project-card");
    if (project.category) card.dataset.category = project.category;
    const imageContainer = create("div", "project-image");
    const image = create("img");
    const imageUrl = safeUrl(project.image, true);
    if (imageUrl) image.src = imageUrl;
    image.alt = project.title;
    imageContainer.append(image);

    const body = create("div", "project-content");
    body.append(create("h3", "", project.title));
    body.append(create("p", "project-description", project.description));
    const technologies = create("div", "project-tech");
    project.tech.forEach(technology => technologies.append(create("span", "tech-tag", technology)));
    body.append(technologies);

    const links = create("div", "project-links");
    const codeLink = create("a", "btn btn-small", "View Code");
    const demoLink = create("a", "btn btn-small btn-outline", "Live Demo");
    setLink(codeLink, project.github);
    setLink(demoLink, project.demo);
    links.append(codeLink, demoLink);
    body.append(links);
    card.append(imageContainer, body);
    return card;
  }

  function certificateCard(certification) {
    const card = create("article", "cert-card");
    const logo = create("div", "cert-logo");
    logo.append(icon(certification.icon));
    card.append(logo, create("h3", "cert-title", certification.title));
    card.append(create("p", "cert-desc", certification.description));

    const metadata = create("div", "cert-meta");
    for (const [label, value] of [
      ["Provider", certification.provider],
      ["Issued", certification.issued],
      ["Credential", certification.credential]
    ]) {
      const line = create("div");
      const strong = create("strong", "", `${label}: `);
      line.append(strong, document.createTextNode(value));
      metadata.append(line);
    }
    card.append(metadata);

    const links = create("div", "cert-buttons");
    const certificateLink = create("a", "btn btn-small btn-primary", "View Certificate");
    const proofLink = create("a", "btn btn-small btn-outline", "Proof Link");
    setLink(certificateLink, certification.certificateUrl);
    setLink(proofLink, certification.proofUrl);
    links.append(certificateLink, proofLink);
    card.append(links);
    return card;
  }

  function render(content) {
    const firstName = content.name.split(/\s+/)[0];
    if (window.location.pathname.endsWith("/certification.html")) {
      document.title = `Certifications | ${content.name}`;
    } else if (window.location.pathname.endsWith("/projects.html")) {
      document.title = `All Projects | ${content.name}`;
    } else {
      document.title = `Portfolio | ${content.name}`;
    }
    const brand = document.querySelector(".navbar-brand h1 a, .navbar-brand h1");
    if (brand) brand.textContent = firstName;
    const footerBrand = document.querySelector(".footer-brand h3");
    if (footerBrand) footerBrand.textContent = `${firstName}'s Portfolio`;
    setText(".hero-greeting", content.greeting);
    setText(".hero-title .highlight", content.name);
    setText(".about-text h3", `I'm ${content.name}`);

    document.querySelectorAll(".hero-left > .hero-subtitle").forEach(element => element.remove());
    let heroTitle = document.querySelector(".hero-title");
    if (heroTitle) {
      content.subheadlines.forEach((line, index) => {
        heroTitle.after(create("p", "hero-subtitle", index === 0 ? content.headline : line));
        heroTitle = heroTitle.nextElementSibling;
      });
    }

    const heroImage = document.querySelector(".profile-photo");
    if (heroImage) {
      heroImage.src = safeUrl(content.heroImage, true);
      heroImage.alt = `${content.name} profile photo`;
    }
    const aboutImage = document.querySelector(".profile-img");
    if (aboutImage) {
      aboutImage.src = safeUrl(content.aboutImage, true);
      aboutImage.alt = `${content.name} profile`;
    }

    const aboutText = document.querySelector(".about-text");
    if (aboutText) {
      aboutText.querySelectorAll("p").forEach(paragraph => paragraph.remove());
      const resumeContainer = aboutText.querySelector(".btn-resume")?.parentElement;
      const paragraphs = content.aboutParagraphs.map(text => create("p", "", text));
      const emailLine = create("p");
      emailLine.append(create("strong", "", "Email: "), document.createTextNode(` ${content.email}`));
      const locationLine = create("p");
      locationLine.append(create("strong", "", "Place: "), document.createTextNode(` ${content.location}`));
      aboutText.querySelector("h3")?.after(...paragraphs, emailLine, locationLine);
      const resume = aboutText.querySelector(".btn-resume");
      if (resume) setLink(resume, content.resumeUrl);
      if (resumeContainer) resumeContainer.style.marginTop = "1.5rem";
    }

    document.querySelectorAll(".social-links-hero a, .social-icons a, .footer-social a").forEach(link => {
      if (link.title === "LinkedIn") setLink(link, content.linkedinUrl, "LinkedIn");
      if (link.title === "GitHub") setLink(link, content.githubUrl, "GitHub");
      if (link.title === "Email") setLink(link, `mailto:${content.email}`, "Email");
      if (link.title === "Twitter") setLink(link, content.twitterUrl, "Twitter");
    });

    const skills = document.querySelector(".skills-grid");
    if (skills) {
      skills.replaceChildren(...content.skills.map(skill => {
        const card = create("div", "skill-card");
        const skillIcon = create("div", "skill-icon");
        const iconUrl = safeUrl(skill.icon, true);
        if (iconUrl) {
          const image = create("img");
          image.src = iconUrl;
          image.alt = "";
          skillIcon.append(image);
        } else {
          skillIcon.append(icon(skill.icon));
        }
        card.append(skillIcon, create("div", "skill-name", skill.name));
        return card;
      }));
    }

    const education = document.querySelector(".education-timeline");
    if (education) {
      education.replaceChildren(...content.education.map(item => {
        const card = create("div", "education-item");
        const body = create("div", "education-content");
        body.append(create("h3", "", item.degree));
        body.append(create("p", "university", item.school));
        body.append(create("p", "graduation", item.period));
        item.details.forEach(detail => body.append(create("p", "details", detail)));
        card.append(create("div", "education-marker"), body);
        return card;
      }));
    }

    document.querySelectorAll(".projects-grid").forEach(grid => {
      grid.replaceChildren(...content.projects.map(projectCard));
    });

    const experience = document.querySelector(".experience-timeline");
    if (experience) {
      experience.replaceChildren(...content.experience.map(item => {
        const card = create("div", "experience-item");
        const body = create("div", "experience-content");
        body.append(create("h3", "", item.title));
        body.append(create("p", "company", item.company));
        body.append(create("p", "duration", item.duration));
        const details = create("ul", "experience-details");
        item.details.forEach(detail => details.append(create("li", "", detail)));
        body.append(details);
        card.append(create("div", "experience-marker"), body);
        return card;
      }));
    }

    document.querySelectorAll(".cert-grid").forEach(grid => {
      const isHomePreview = Boolean(grid.closest("#certifications"));
      const certifications = isHomePreview ? content.certifications.slice(0, 3) : content.certifications;
      grid.replaceChildren(...certifications.map(certificateCard));
    });

    const contactItems = document.querySelectorAll(".contact-item");
    contactItems.forEach(item => {
      const heading = item.querySelector("h3")?.textContent.trim().toLowerCase();
      const link = item.querySelector("a");
      const value = item.querySelector("p");
      if (heading === "email") {
        if (link) setLink(link, `mailto:${content.email}`);
        if (link) link.textContent = content.email;
      } else if (heading === "phone") {
        if (link) setLink(link, `tel:${content.phone.replace(/[^\d+]/g, "")}`);
        if (link) link.textContent = content.phone;
      } else if (heading === "location" && value) {
        value.textContent = content.location;
      }
    });

    document.querySelectorAll(".footer-contact .contact-list li").forEach(item => {
      const link = item.querySelector("a");
      if (link?.href.startsWith("tel:")) {
        setLink(link, `tel:${content.phone.replace(/[^\d+]/g, "")}`);
        link.textContent = content.phone;
      } else if (link?.href.startsWith("mailto:")) {
        setLink(link, `mailto:${content.email}`);
        link.textContent = content.email;
      } else if (!link) {
        const marker = item.querySelector("i");
        item.replaceChildren(...(marker ? [marker, document.createTextNode(` ${content.location}`)] : [document.createTextNode(content.location)]));
      }
    });
  }

  fetch("/api/content", { headers: { Accept: "application/json" } })
    .then(response => {
      if (!response.ok) throw new Error(`Content request failed (${response.status}).`);
      return response.json();
    })
    .then(result => render(result.content))
    .catch(error => console.error("Could not load the latest portfolio content; showing the static page content.", error));
})();
