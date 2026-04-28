"""
Smart Portfolio Builder - Flask Backend
=======================================
A web app that generates beautiful portfolio websites from user input.

Setup Instructions:
1. Install Python 3.8+
2. Run: pip install flask
3. Run: python app.py
4. Open: http://localhost:5000
"""

import os
import io
import json
import zipfile
from flask import Flask, request, jsonify, render_template, send_file

# ─── App Setup ────────────────────────────────────────────────────────────────
app = Flask(__name__)
app.secret_key = "portfolio-builder-secret-2024"


# ─── Helper: Load a Portfolio Template ────────────────────────────────────────
def load_template(template_name: str) -> str:
    """Read the HTML template file and return its contents as a string."""
    path = os.path.join("portfolio_templates", f"{template_name}.html")
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


# ─── Helper: Fill Template Placeholders ───────────────────────────────────────
def build_portfolio_html(data: dict, template_name: str, theme: str) -> str:
    """
    Takes user form data and injects it into the chosen HTML template.
    Returns the complete portfolio HTML as a string.
    """
    html = load_template(template_name)

    # Build skills badges HTML
    skills_html = ""
    for skill in data.get("skills", []):
        skill = skill.strip()
        if skill:
            skills_html += f'<span class="skill-badge">{skill}</span>\n'

    # Build projects cards HTML
    projects_html = ""
    for project in data.get("projects", []):
        title = project.get("title", "").strip()
        desc  = project.get("description", "").strip()
        link  = project.get("link", "").strip()
        if title:
            link_html = f'<a href="{link}" target="_blank" class="project-link">View Project →</a>' if link else ""
            projects_html += f"""
            <div class="project-card">
                <h3>{title}</h3>
                <p>{desc}</p>
                {link_html}
            </div>"""

    # Build contact HTML (only show items that have values)
    contact_items = []
    if data.get("email"):
        contact_items.append(f'<a href="mailto:{data["email"]}" class="contact-item"><span class="contact-icon">✉</span>{data["email"]}</a>')
    if data.get("phone"):
        contact_items.append(f'<a href="tel:{data["phone"]}" class="contact-item"><span class="contact-icon">☎</span>{data["phone"]}</a>')
    if data.get("github"):
        contact_items.append(f'<a href="{data["github"]}" target="_blank" class="contact-item"><span class="contact-icon">⌥</span>GitHub</a>')
    if data.get("linkedin"):
        contact_items.append(f'<a href="{data["linkedin"]}" target="_blank" class="contact-item"><span class="contact-icon">in</span>LinkedIn</a>')
    if data.get("website"):
        contact_items.append(f'<a href="{data["website"]}" target="_blank" class="contact-item"><span class="contact-icon">◉</span>Website</a>')
    contact_html = "\n".join(contact_items)

    # Build sidebar contact links (for creative template)
    sidebar_contacts = []
    if data.get("email"):
        sidebar_contacts.append(f'<a href="mailto:{data["email"]}" class="contact-link"><span class="c-icon">✉</span>{data["email"]}</a>')
    if data.get("github"):
        sidebar_contacts.append(f'<a href="{data["github"]}" target="_blank" class="contact-link"><span class="c-icon">⌥</span>GitHub</a>')
    if data.get("linkedin"):
        sidebar_contacts.append(f'<a href="{data["linkedin"]}" target="_blank" class="contact-link"><span class="c-icon">in</span>LinkedIn</a>')
    if data.get("website"):
        sidebar_contacts.append(f'<a href="{data["website"]}" target="_blank" class="contact-link"><span class="c-icon">◉</span>Website</a>')
    if data.get("phone"):
        sidebar_contacts.append(f'<a href="tel:{data["phone"]}" class="contact-link"><span class="c-icon">☎</span>{data["phone"]}</a>')
    sidebar_contact_html = "\n".join(sidebar_contacts)

    # Replace all placeholders in the template
    replacements = {
        "{{NAME}}":        data.get("name", "Your Name"),
        "{{BIO}}":         data.get("bio",  "Welcome to my portfolio."),
        "{{EMAIL}}":       data.get("email", ""),
        "{{PHONE}}":       data.get("phone", ""),
        "{{GITHUB}}":      data.get("github", ""),
        "{{LINKEDIN}}":    data.get("linkedin", ""),
        "{{WEBSITE}}":     data.get("website", ""),
        "{{SKILLS_HTML}}": skills_html,
        "{{PROJECTS_HTML}}": projects_html,
        "{{CONTACT_HTML}}": contact_html,
        "{{SIDEBAR_CONTACT_HTML}}": sidebar_contact_html,
        "{{THEME}}":       theme,
        "{{YEAR}}":        "2025",
    }

    for placeholder, value in replacements.items():
        html = html.replace(placeholder, value)

    return html


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route("/")
def index():
    """Serve the main builder UI."""
    return render_template("index.html")


@app.route("/api/preview", methods=["POST"])
def preview():
    """
    Receives JSON form data, returns the generated portfolio HTML.
    The frontend displays this in an iframe for preview.
    """
    data         = request.json or {}
    template     = data.get("template", "minimal")
    theme        = data.get("theme", "light")

    portfolio_html = build_portfolio_html(data, template, theme)
    return jsonify({"html": portfolio_html})


@app.route("/api/download", methods=["POST"])
def download():
    """
    Receives JSON form data, generates portfolio HTML,
    packages it as a ZIP file, and streams it to the browser.
    """
    data         = request.json or {}
    template     = data.get("template", "minimal")
    theme        = data.get("theme", "light")
    name         = data.get("name", "portfolio").replace(" ", "_").lower()

    portfolio_html = build_portfolio_html(data, template, theme)

    # Create ZIP in memory (no temp files needed)
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("index.html", portfolio_html)
        # Add a simple README
        readme = f"""# {data.get('name', 'My')} Portfolio

Generated by Smart Portfolio Builder.

## How to use
1. Open `index.html` in any browser.
2. Or upload to any static hosting: GitHub Pages, Netlify, Vercel, S3, etc.
"""
        zf.writestr("README.md", readme)

    zip_buffer.seek(0)
    return send_file(
        zip_buffer,
        mimetype="application/zip",
        as_attachment=True,
        download_name=f"{name}_portfolio.zip"
    )


# ─── Run ──────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("\n🚀  Smart Portfolio Builder running at http://localhost:5000\n")
    app.run(debug=True, port=5000)
