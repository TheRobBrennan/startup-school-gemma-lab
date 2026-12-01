COMPOSE := docker compose -f infra/docker-compose.yml
E2E_COMPOSE := docker compose -p startup-school-gemma-lab-e2e -f infra/docker-compose.yml -f infra/docker-compose.e2e.yml
ORACLE_VM_IP := $(shell grep -m1 '^ORACLE_VM_IP=' .env 2>/dev/null | cut -d= -f2-)

.PHONY: help up down build clean test lint check-web e2e screenshots posthog-token tunnel-token provision deploy
help:  ## List targets
	@grep -E '^[a-z0-9-]+:.*##' $(MAKEFILE_LIST) | sed 's/:.*##/ -/'
up:  ## Run web and api with hot reload
	$(COMPOSE) up --build
down:  ## Stop
	$(COMPOSE) down
build:  ## Rebuild images without cache
	$(COMPOSE) build --no-cache
clean:  ## Remove containers, volumes, and local images
	$(COMPOSE) down -v --rmi local
test:  ## API tests, in the container
	$(COMPOSE) run --rm --build --no-deps api uv run pytest
check-web:  ## Web unit tests and production build, in the container
	$(COMPOSE) run --rm --build --no-deps web sh -c 'pnpm test && pnpm build'
lint:  ## Ruff and ESLint, in containers
	$(COMPOSE) run --rm --build --no-deps api uv run ruff check .
	$(COMPOSE) run --rm --build --no-deps web pnpm lint
e2e:  ## Playwright against a throwaway stack
	$(E2E_COMPOSE) build api web e2e
	$(E2E_COMPOSE) up -d api web
	$(E2E_COMPOSE) run --rm e2e; status=$$?; $(E2E_COMPOSE) down -v -t 1; exit $$status
screenshots:  ## Usage: make screenshots LABEL=before|after
	@test -n "$(LABEL)" || { echo "Usage: make screenshots LABEL=before|after" >&2; exit 1; }
	$(E2E_COMPOSE) build api web e2e
	$(E2E_COMPOSE) up -d api web
	$(E2E_COMPOSE) run --rm -e PR_SHOTS_LABEL=$(LABEL) e2e pnpm exec playwright test e2e/screenshots.spec.ts; status=$$?; $(E2E_COMPOSE) down -v -t 1; exit $$status
posthog-token:  ## Save the PostHog token from the clipboard
	./scripts/deploy/set-posthog-token.sh
tunnel-token:  ## Save the Cloudflare tunnel token from the clipboard
	./scripts/deploy/set-tunnel-token.sh
provision:  ## One time: create this project's own non-sudo VM user
	./scripts/deploy/provision-vm.sh $(ORACLE_VM_IP)
deploy:  ## Ship to the VM
	./scripts/deploy/deploy-to-oracle.sh $(ORACLE_VM_IP)
