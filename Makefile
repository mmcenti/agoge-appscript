.PHONY: build push watch clean help

# Default target
help:
	@echo "Available targets:"
	@echo "  make build    - Compile TypeScript and copy appsscript.json to dist/"
	@echo "  make push     - Build and push to Google Apps Script"
	@echo "  make watch    - Watch for changes and rebuild automatically"
	@echo "  make clean    - Remove dist/ directory"
	@echo "  make test     - Run tests"
	@echo "  make help     - Show this help message"

# Build TypeScript and copy appsscript.json
build:
	npm run build

# Build and push to Apps Script
push: build
	npm run push

# Watch for changes
watch:
	npm run watch

# Clean build artifacts
clean:
	rm -rf dist/

# Run tests
test: build
	npm run test