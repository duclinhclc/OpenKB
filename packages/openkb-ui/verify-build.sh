#!/bin/bash
# Verification script for @openkb/ui package

echo "========================================="
echo "OpenKB UI Package Verification"
echo "========================================="
echo ""

# Check if dist directory exists
if [ -d "dist" ]; then
  echo "✅ Build directory exists"
else
  echo "❌ Build directory missing"
  exit 1
fi

# Check page count
PAGE_COUNT=$(find dist -name "index.html" | wc -l)
echo "✅ Generated $PAGE_COUNT pages"

# Check for main pages
PAGES=(
  "dist/index.html"
  "dist/sections/index.html"
  "dist/sections/company_overview/index.html"
  "dist/sections/products/index.html"
  "dist/sections/projects/index.html"
  "dist/sections/technology/index.html"
  "dist/sections/operations/index.html"
  "dist/sections/sales_marketing/index.html"
  "dist/sections/decisions/index.html"
  "dist/sections/ai_notes/index.html"
  "dist/changes/index.html"
  "dist/sources/index.html"
)

MISSING=0
for page in "${PAGES[@]}"; do
  if [ -f "$page" ]; then
    echo "✅ $(basename $(dirname $page))/$(basename $page)"
  else
    echo "❌ Missing: $page"
    MISSING=$((MISSING + 1))
  fi
done

# Check assets
if [ -f "dist/favicon.svg" ]; then
  echo "✅ Favicon exists"
else
  echo "❌ Favicon missing"
  MISSING=$((MISSING + 1))
fi

# Check JavaScript bundles
JS_COUNT=$(find dist/_astro -name "*.js" 2>/dev/null | wc -l)
if [ $JS_COUNT -gt 0 ]; then
  echo "✅ JavaScript bundles: $JS_COUNT files"
else
  echo "❌ No JavaScript bundles found"
  MISSING=$((MISSING + 1))
fi

echo ""
if [ $MISSING -eq 0 ]; then
  echo "========================================="
  echo "✅ All verification checks passed!"
  echo "========================================="
  exit 0
else
  echo "========================================="
  echo "❌ $MISSING checks failed"
  echo "========================================="
  exit 1
fi
