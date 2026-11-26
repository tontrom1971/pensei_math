"""
Extract non-logo diagram images and page crops from a PDF exam file into
public/assets/exam_packs/<set_id>/ for Spare Image storage in MySQL.

Usage:
  python server/scripts/extract_pdf_diagrams.py <pdf_path> <set_id> [start_page] [end_page]
"""
import sys
import os
import json
import hashlib
import fitz  # PyMuPDF

# Known recurring header/watermark logo dimensions to skip
SKIP_DIMENSIONS = {(665, 649)}

def main():
    if len(sys.argv) < 3:
        print("Usage: python extract_pdf_diagrams.py <pdf_path> <set_id> [start_page] [end_page]")
        sys.exit(1)

    pdf_path = sys.argv[1]
    set_id = sys.argv[2]
    start_page = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    end_page = int(sys.argv[4]) if len(sys.argv) > 4 else None

    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    out_dir = os.path.join(repo_root, "public", "assets", "exam_packs", set_id)
    os.makedirs(out_dir, exist_ok=True)

    doc = fitz.open(pdf_path)
    total_pages = len(doc)
    end_page = min(end_page or total_pages, total_pages)

    manifest = []
    for pno in range(start_page - 1, end_page):
        page = doc[pno]
        imgs = page.get_images(full=True)
        for img_idx, im in enumerate(imgs):
            xref, w, h = im[0], im[2], im[3]
            if (w, h) in SKIP_DIMENSIONS:
                continue
            pix = fitz.Pixmap(doc, xref)
            if pix.n - pix.alpha > 3:
                pix = fitz.Pixmap(fitz.csRGB, pix)
            fname = f"page{pno+1:03d}_img{img_idx+1}.png"
            fpath = os.path.join(out_dir, fname)
            pix.save(fpath)
            sha = hashlib.sha256(open(fpath, "rb").read()).hexdigest()
            manifest.append({
                "page": pno + 1,
                "filePath": f"/assets/exam_packs/{set_id}/{fname}",
                "width": w,
                "height": h,
                "sha256": sha,
            })

    manifest_path = os.path.join(out_dir, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as mf:
        json.dump(manifest, mf, ensure_ascii=False, indent=2)

    print(json.dumps({"setId": set_id, "extractedCount": len(manifest), "manifestPath": manifest_path}, ensure_ascii=False))

if __name__ == "__main__":
    main()
