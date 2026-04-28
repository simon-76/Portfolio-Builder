
# ◈ Smart Portfolio Builder

A modern, full-stack web application that generates beautiful, responsive portfolio websites from a simple form. Built with vanilla HTML/CSS/JS on the frontend and Python Flask on the backend.

---

## ✨ Features

- **3 Portfolio Templates**: Minimal, Bold, Creative (sidebar layout)
- **Light & Dark themes** for both the builder UI and generated portfolios
- **Live Preview** in an iframe before downloading
- **Desktop & Mobile preview** toggle
- **Download as ZIP** — ready to upload to any static host
- Beginner-friendly, well-commented code

---

## 🚀 Quick Start (5 minutes)

### Prerequisites
- Python 3.8 or higher
- `pip` (comes with Python)

### Step 1 — Clone or download
```bash
# If you have git
git clone <your-repo-url>
cd smart-portfolio-builder

# Or just unzip the downloaded folder
```

### Step 2 — Install dependencies
```bash
pip install -r requirements.txt
```

### Step 3 — Run the server
```bash
python app.py
```

### Step 4 — Open the app
Open your browser and go to:
```
http://localhost:5000
```

That's it! 🎉

---

## 📁 Project Structure

```
smart-portfolio-builder/
│
├── app.py                        # Flask backend (API routes)
├── requirements.txt              # Python dependencies
│
├── templates/
│   └── index.html               # Builder UI (the form)
│
├── static/
│   ├── css/
│   │   └── main.css             # Builder UI styles
│   └── js/
│       └── main.js              # Builder UI logic
│
└── portfolio_templates/
    ├── minimal.html             # Clean, typography-focused template
    ├── bold.html                # Hero-driven, editorial template
    └── creative.html            # Sidebar layout, developer-style
```

---

## 🎨 Templates

| Template | Style | Best for |
|----------|-------|----------|
| **Minimal** | Clean lines, generous whitespace | Designers, writers |
| **Bold** | Hero header, serif typography | Creative professionals |
| **Creative** | Sidebar nav, monospace accents | Developers, engineers |

---

## 📦 Deploying Your Generated Portfolio

After downloading the ZIP, you can host your portfolio for free on:

- **GitHub Pages** — Push `index.html` to a `gh-pages` branch
- **Netlify** — Drag-and-drop your ZIP at netlify.com/drop
- **Vercel** — `vercel deploy` in the folder
- **Cloudflare Pages** — Connect your GitHub repo

---

## ☁️ Optional: AWS S3 Deployment

To add S3 upload support:

### 1. Install boto3
```bash
pip install boto3
```

### 2. Set up AWS credentials
```bash
export AWS_ACCESS_KEY_ID=your_key
export AWS_SECRET_ACCESS_KEY=your_secret
export AWS_DEFAULT_REGION=us-east-1
```

### 3. Add this route to app.py
```python
import boto3
from botocore.exceptions import ClientError

@app.route("/api/deploy-s3", methods=["POST"])
def deploy_s3():
    data         = request.json or {}
    template     = data.get("template", "minimal")
    theme        = data.get("theme", "light")
    bucket_name  = data.get("bucket")        # Pass from frontend
    
    portfolio_html = build_portfolio_html(data, template, theme)
    
    s3 = boto3.client("s3")
    try:
        s3.put_object(
            Bucket=bucket_name,
            Key="index.html",
            Body=portfolio_html.encode("utf-8"),
            ContentType="text/html",
            # Make public:
            ACL="public-read",
        )
        url = f"http://{bucket_name}.s3-website-us-east-1.amazonaws.com"
        return jsonify({"url": url})
    except ClientError as e:
        return jsonify({"error": str(e)}), 500
```

---

## 🛠️ Customisation Tips

- **Add a new template**: Create a new `.html` file in `portfolio_templates/` using the same `{{PLACEHOLDER}}` syntax, then add it to the template picker in `templates/index.html`.
- **Change accent color**: Edit the `--accent` CSS variable in any template's `<style>` block.
- **Add more fields**: Add an input in `index.html`, read it in `main.js`'s `collectFormData()`, and add a placeholder in your templates.

---

## 📄 License

MIT — do whatever you like with it.
>>>>>>> 47853ac (Initial commit - Smart Portfolio Builder)
