# Fonderie product contract: `just ci` runs every check of this product, locally and in CI.
set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

# The skills CLI and OpenSpec collect anonymous usage data unless told not to.
export DO_NOT_TRACK := "1"

# Every check of the product.
ci:
    pnpm install --frozen-lockfile
    pnpm exec prettier --check .
    pnpm exec eslint .
    pnpm exec tsc
    pnpm exec vitest run
    pnpm exec stryker run

# Mutation testing alone; the HTML report is written to reports/mutation/.
mutation:
    pnpm exec stryker run

# Format the files Prettier owns.
fmt:
    pnpm exec prettier --write .

# Run the tests in watch mode.
test:
    pnpm exec vitest

# fonderie:begin (managed by Fonderie, do not edit inside this block)

# Update Fonderie's and OpenSpec's skills, then ask your agent to run the adopt-fonderie skill.
update-fonderie:
    npx --yes skills@1 update
    npx --yes @fission-ai/openspec@2 update
    @echo "Now ask your agent to run the adopt-fonderie skill to refresh Fonderie's managed files."

# fonderie:end
