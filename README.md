<p align="center">
  <a href="https://imamwahyudiz.github.io/ImamWahyudiz/">
    <img src="./public/constellation.svg" width="860" alt="Imam Wahyudi: a night sky of five constellations for contributions, Hack Week, projects, skills and contact" />
  </a>
</p>

Informatics student in Yogyakarta, Indonesia. I build developer tools and fix them upstream: merged pull requests to openSUSE, Kubernetes and OpenTelemetry, plus local-first tools of my own.

**Profile page:** [imamwahyudiz.github.io/ImamWahyudiz](https://imamwahyudiz.github.io/ImamWahyudiz/)

## Upstream contributions

<!-- CONTRIB:START -->
9 merged and 2 open pull requests across 4 organizations. Counts are refreshed daily from the GitHub API.

| Organization | Pull request | Repo | Status |
| --- | --- | --- | --- |
| **openSUSE** | [feat(llms): allow adjusting Markdown output directories via paths.llms_result_dir_dyn](https://github.com/openSUSE/docbuild/pull/833) | `docbuild#833` | Merged |
|  | [fix: set new flag parameter when updating flag by name](https://github.com/openSUSE/mcp-bugzilla/pull/165) | `mcp-bugzilla#165` | Merged |
|  | [feat(cli): group check files deliverables by repository and branch](https://github.com/openSUSE/docbuild/pull/741) | `docbuild#741` | Merged |
|  | [fix(metadata): re-rank categories in steps of 10](https://github.com/openSUSE/docbuild/pull/739) | `docbuild#739` | Merged |
|  | [git-obs: Improve manpage and help with examples and workflows](https://github.com/openSUSE/osc/pull/2253) | `osc#2253` | Open |
| **OpenTelemetry** | [fix(metrics): add explicit bucket boundaries advisory to duration histograms](https://github.com/open-telemetry/opentelemetry-python/pull/5895) | `opentelemetry-python#5895` | Merged |
|  | [fix(metrics): assign start_time_unix_nano for Gauge metrics in SDK and encoders (#5849)](https://github.com/open-telemetry/opentelemetry-python/pull/5852) | `opentelemetry-python#5852` | Merged |
|  | [fix(sdk): use unit {log_record} for otel.sdk.processor.log.queue.size](https://github.com/open-telemetry/opentelemetry-python/pull/5893) | `opentelemetry-python#5893` | Merged |
| **Kubernetes SIGs** | [fix(sparkapplication): watch executor pods when ElasticJobsViaWorkloadSlices enabled](https://github.com/kubernetes-sigs/kueue/pull/18449) | `kueue#18449` | Merged |
| **uyuni-project** | [Fix db-admin-credentials username in Kubernetes deployment guide](https://github.com/uyuni-project/uyuni-docs/pull/5506) | `uyuni-docs#5506` | Merged |
|  | [kubectl-mlm_supportconfig: use POSIX command -v instead of which](https://github.com/uyuni-project/uyuni/pull/13233) | `uyuni#13233` | Open |

<sub>Collaborations (contributions to a peer's project, not counted above)</sub>

| Organization | Pull request | Repo | Status |
| --- | --- | --- | --- |
| **IndahCodee** | [mobile adjustment](https://github.com/IndahCodee/Bank-statement-converter/pull/3) | `Bank-statement-converter#3` | Merged |
|  | [fix bug](https://github.com/IndahCodee/Bank-statement-converter/pull/2) | `Bank-statement-converter#2` | Merged |
|  | [adding BCA, BSI, and BRI](https://github.com/IndahCodee/Bank-statement-converter/pull/1) | `Bank-statement-converter#1` | Merged |
|  | [optimize seo](https://github.com/IndahCodee/Bank-statement-converter/pull/4) | `Bank-statement-converter#4` | Open |
<!-- CONTRIB:END -->

## Hack Week: AI readiness eval and MCP testbed for docbuild llms.txt

[Hack Week project page](https://hackweek.opensuse.org/26/projects/ai-readiness-eval-and-mcp-testbed-for-docbuild-llms-dot-txt) | [Repository](https://github.com/ImamWahyudiz/docbuild-llms-eval)

Checks whether the Markdown and llms.txt that docbuild generates from SUSE documentation are ready for AI agents, and ships an MCP server to test it. Scoped through discussion with a docbuild maintainer.

- **llms.txt and silent-loss auditor:** checks llms.txt structure, links, token savings and content lost in HTML-to-Markdown conversion.
- **FastMCP server:** `docbuild-llms-mcp`, a read-only MCP server over the generated llms.txt and Markdown files.
- **Navigation benchmark:** tests whether an agent finds the right page in two hops or fewer, and renders an HTML scorecard.

<!-- HACKWEEK:START -->
13 PRs merged in the project repo | 44 tests | SLES 16.1 report. Builds on epic [openSUSE/docbuild#800](https://github.com/openSUSE/docbuild/issues/800) (LLMS Markdown Requirements) and led to upstream PR [openSUSE/docbuild#833](https://github.com/openSUSE/docbuild/pull/833).
<!-- HACKWEEK:END -->

## Featured projects

<!-- PROJECTS:START -->
| Project | What it is |
| --- | --- |
| [Cherdocky](https://github.com/ImamWahyudiz/Cherdocky) ([demo](https://imamwahyudiz.github.io/Cherdocky/)) | Client-side PDF and image redaction. OCR runs in the browser, so documents never leave the device. |
| [ZISWAFier Lite](https://github.com/ImamWahyudiz/ziswafierlite) ([demo](https://ziswafierlite.vercel.app)) | Client-side ZISWAF bank-statement classifier and reconciliation demo. Runs a 5-layer hybrid classification pipeline in the browser and exports SIAK-ready Excel/CSV journals with zero backend. |
| [INFONIC 2026](https://github.com/ImamWahyudiz/INFONIC_2026) ([demo](https://imamwahyudiz.github.io/INFONIC_2026/)) | Orientation web page, learning modules, and hands-on Git & GitHub workflow repository for incoming Informatics freshmen at UIN Sunan Kalijaga, practicing real Fork and Pull Request reviews. |
| [Pixy](https://github.com/ImamWahyudiz/pixy) | Agent-native, offline-first local developer CLI and progressive MCP server with 38 built-in tools for images, SVG, diagrams, documents, and data. |
| [pnetlab-mcp-server](https://github.com/ImamWahyudiz/pnetlab-mcp-server) (fork) | Fork of an MCP server that lets AI agents work with PNETLab network labs through its API. |
| HMPS Platform (private repo) | Backend for a student organization platform at UIN Sunan Kalijaga. NestJS modular monolith on PostgreSQL with an outbox pattern. |
| [Bank Statement Converter](https://github.com/IndahCodee/Bank-statement-converter) (contributor) | Browser-based parser that turns Indonesian bank statements into Odoo bank statement format and an Excel audit sheet. I contributed the BCA, BSI and BRI parsers to the IndahCodee project. |
<!-- PROJECTS:END -->

## Skills

Python, TypeScript, JavaScript, Go, C/C++, SQL | Vue 3, Vite, NestJS, PostgreSQL, WebAssembly | Linux, Git, MCP, FastMCP, LLM evaluation | Docker, Kubernetes, GitHub Actions, OpenTelemetry | Wireshark, PNETLab

## Contact

[GitHub](https://github.com/ImamWahyudiz) | [LinkedIn](https://www.linkedin.com/in/imam-wahyudi-981b50300/) | [Email](mailto:wahyupasangkayu178@gmail.com)
