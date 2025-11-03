#!/bin/bash

# AnimeHubInsider - Hostinger Deployment Script
# This script builds the project and prepares it for Hostinger deployment

echo "🚀 Starting AnimeHubInsider deployment preparation..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the project root directory."
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_warning "node_modules not found. Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        print_error "Failed to install dependencies."
        exit 1
    fi
fi

# Clean previous build
print_status "Cleaning previous build..."
if [ -d "dist" ]; then
    rm -rf dist
    print_success "Previous build cleaned."
fi

# Build the project
print_status "Building the project..."
npm run build

if [ $? -ne 0 ]; then
    print_error "Build failed. Please check the errors above."
    exit 1
fi

print_success "Build completed successfully!"

# Check if .htaccess exists in dist
if [ ! -f "dist/.htaccess" ]; then
    print_warning ".htaccess not found in dist folder. Creating it..."
    
    # Create .htaccess file
    cat > dist/.htaccess << 'EOF'
# React Router - Handle client-side routing
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</IfModule>

# Security Headers
<IfModule mod_headers.c>
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-XSS-Protection "1; mode=block"
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>

# Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE image/svg+xml
</IfModule>

# Browser Caching
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType image/jpg "access plus 1 month"
    ExpiresByType image/jpeg "access plus 1 month"
    ExpiresByType image/gif "access plus 1 month"
    ExpiresByType image/png "access plus 1 month"
    ExpiresByType image/svg+xml "access plus 1 month"
    ExpiresByType image/webp "access plus 1 month"
    ExpiresByType image/x-icon "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType text/javascript "access plus 1 month"
    ExpiresByType text/html "access plus 1 day"
</IfModule>
EOF
    
    print_success ".htaccess created successfully!"
fi

# Create deployment package
print_status "Creating deployment package..."

# Create a deployment folder
DEPLOY_DIR="hostinger-deployment-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DEPLOY_DIR"

# Copy all dist files to deployment folder
cp -r dist/* "$DEPLOY_DIR/"

# Create deployment info file
cat > "$DEPLOY_DIR/DEPLOYMENT_INFO.txt" << EOF
AnimeHubInsider - Hostinger Deployment Package
Generated: $(date)
Build Size: $(du -sh dist | cut -f1)

Files included:
$(ls -la "$DEPLOY_DIR/")

Instructions:
1. Upload all files to your Hostinger public_html directory
2. Ensure .htaccess is uploaded (may be hidden)
3. Set file permissions: 644 for files, 755 for directories
4. Test your site at your domain

For detailed instructions, see HOSTINGER_FRONTEND_DEPLOYMENT.md
EOF

# Create a zip file for easy upload
if command -v zip &> /dev/null; then
    print_status "Creating zip file for easy upload..."
    cd "$DEPLOY_DIR"
    zip -r "../${DEPLOY_DIR}.zip" .
    cd ..
    print_success "Zip file created: ${DEPLOY_DIR}.zip"
else
    print_warning "zip command not found. You'll need to manually compress the deployment folder."
fi

# Display summary
echo ""
echo "📦 Deployment package ready!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📁 Deployment folder: $DEPLOY_DIR"
if [ -f "${DEPLOY_DIR}.zip" ]; then
    echo "📦 Zip file: ${DEPLOY_DIR}.zip"
fi
echo "📊 Build size: $(du -sh dist | cut -f1)"
echo "📄 Files: $(find dist -type f | wc -l | tr -d ' ') files"
echo ""
echo "🚀 Next steps:"
echo "1. Upload contents to Hostinger public_html"
echo "2. Ensure .htaccess is uploaded"
echo "3. Set proper file permissions"
echo "4. Test your site"
echo ""
echo "📖 For detailed instructions, see:"
echo "   HOSTINGER_FRONTEND_DEPLOYMENT.md"
echo ""
print_success "Deployment preparation completed!"

# Optional: Open deployment guide
if command -v open &> /dev/null && [ -f "HOSTINGER_FRONTEND_DEPLOYMENT.md" ]; then
    read -p "Open deployment guide? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        open "HOSTINGER_FRONTEND_DEPLOYMENT.md"
    fi
fi